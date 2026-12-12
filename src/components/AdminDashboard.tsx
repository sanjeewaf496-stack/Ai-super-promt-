import React, { useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  CheckCircle2,
  CloudUpload,
  Database,
  Edit3,
  Film,
  FileText,
  Image as ImageIcon,
  Lock,
  LogOut,
  MailCheck,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  auth,
  googleProvider,
  isAuthorizedAdmin,
  PRIMARY_ADMIN_EMAIL,
} from '../firebase';
import {
  createPromptInFirestore,
  deletePromptInFirestore,
  seedStarterPromptsToFirestore,
  updatePromptInFirestore,
} from '../services/promptService';
import { ALL_CATEGORIES, PageTab, PromptCategory, PromptItem, PromptType } from '../types/prompt';
import { compressImageFile, formatBytes } from '../utils/imageCompress';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  prompts: PromptItem[];
  hasCloudPrompts: boolean;
  onNavigate: (tab: PageTab) => void;
}

const SAMPLE_STUDIO_IMAGES = [
  {
    label: 'Villa',
    url: '/src/assets/images/photo_architectural_villa_1797043004844.jpg',
  },
  {
    label: 'Watch',
    url: '/src/assets/images/photo_luxury_watch_1797043004128.jpg',
  },
  {
    label: 'Orchids',
    url: '/src/assets/images/photo_cyber_botanical_1797043005237.jpg',
  },
  {
    label: 'Portrait',
    url: '/src/assets/images/photo_editorial_portrait_1797043003548.jpg',
  },
  {
    label: 'Mountains',
    url: '/src/assets/images/video_mountain_drone_1797043004305.jpg',
  },
  {
    label: 'City Rain',
    url: '/src/assets/images/video_tokyo_rain_1797043003949.jpg',
  },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  authReady,
  prompts,
  hasCloudPrompts,
  onNavigate,
}) => {
  // Auth state
  const [loginEmail, setLoginEmail] = useState(PRIMARY_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  // Prompt Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [type, setType] = useState<PromptType>('text');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PromptCategory>('ChatGPT');
  const [imageUrl, setImageUrl] = useState('');
  const [modelHint, setModelHint] = useState('');
  const [promptText, setPromptText] = useState('');
  const [compressInfo, setCompressInfo] = useState('');
  const [compressing, setCompressing] = useState(false);

  // Admin Operations state
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Management Search & Category Filter
  const [adminSearch, setAdminSearch] = useState('');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState<PromptCategory | 'All'>('All');

  const isAdminUser = isAuthorizedAdmin(user);
  const isVerifiedAdmin = Boolean(user && isAdminUser && user.emailVerified);

  const cloudPrompts = useMemo(
    () => prompts.filter((p) => !p.isLocalStarter),
    [prompts],
  );

  const filteredAdminPrompts = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    return cloudPrompts.filter((item) => {
      if (adminCategoryFilter !== 'All' && item.category !== adminCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.promptText.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [cloudPrompts, adminSearch, adminCategoryFilter]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    if (!loginEmail.trim() || !loginPassword) {
      setAuthError('Please enter your admin email and password.');
      return;
    }
    setAuthBusy(true);
    try {
      if (isRegisterMode) {
        const cred = await createUserWithEmailAndPassword(
          auth,
          loginEmail.trim(),
          loginPassword,
        );
        await sendEmailVerification(cred.user);
        setAuthNotice(
          'Admin account created. Please check your inbox and click the verification link to unlock cloud editing.',
        );
      } else {
        await signInWithEmailAndPassword(auth, loginEmail.trim(), loginPassword);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Email/Password sign-in is not enabled in Firebase Console yet. Enable it under Authentication -> Sign-in method -> Email/Password, or use "Sign in with Google" below.',
        );
      } else if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
        setAuthError(
          'Invalid email or password. If this is your first time, switch to "Set Initial Password" below or sign in with Google.',
        );
      } else if (code === 'auth/weak-password') {
        setAuthError('Password must be at least 6 characters long.');
      } else if (code === 'auth/email-already-in-use') {
        setAuthError('This email already has a password. Switch to Sign In mode.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordReset = async () => {
    setAuthError('');
    setAuthNotice('');
    if (!loginEmail.trim()) {
      setAuthError('Enter your email address first to reset your password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, loginEmail.trim());
      setAuthNotice(`Password reset email sent to ${loginEmail.trim()}.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to send reset email.');
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setAuthError('');
    try {
      await sendEmailVerification(user);
      setAuthNotice(`Verification email sent to ${user.email}. Click the link and then click Reload Status.`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not send verification email.');
    }
  };

  const handleReloadUser = async () => {
    if (!user) return;
    await user.reload();
    window.location.reload();
  };

  const handleSignOut = async () => {
    await signOut(auth);
    resetEditor();
  };

  const resetEditor = () => {
    setEditingId(null);
    setType('text');
    setTitle('');
    setCategory('ChatGPT');
    setImageUrl('');
    setModelHint('');
    setPromptText('');
    setCompressInfo('');
    setFormError('');
  };

  const handleTypeSelect = (nextType: PromptType) => {
    setType(nextType);
    if (!editingId) {
      if (nextType === 'photo' && category === 'ChatGPT') {
        setCategory('Photo Prompts');
      } else if (nextType === 'video' && category === 'ChatGPT') {
        setCategory('Video Prompts');
      }
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    setCompressing(true);
    try {
      const result = await compressImageFile(file);
      setImageUrl(result.dataUrl);
      setCompressInfo(
        `Auto-compressed from ${formatBytes(result.originalBytes)} to ${formatBytes(
          result.compressedBytes,
        )} (${result.width}×${result.height})`,
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to process selected image.');
    } finally {
      setCompressing(false);
    }
  };

  const startEditing = (item: PromptItem) => {
    setEditingId(item.id);
    setType(item.type);
    setTitle(item.title);
    setCategory(item.category);
    setImageUrl(item.imageUrl || '');
    setModelHint(item.modelHint || '');
    setPromptText(item.promptText);
    setCompressInfo('');
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSavePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isVerifiedAdmin) return;

    setFormError('');
    setSuccessMsg('');
    setSaving(true);
    try {
      if (editingId) {
        await updatePromptInFirestore(editingId, {
          title,
          category,
          type,
          promptText,
          imageUrl: imageUrl || undefined,
          aspectRatio: type === 'video' ? '16:9' : '4:3',
          modelHint: modelHint || undefined,
        });
        setSuccessMsg(`Updated "${title}" in Firebase Firestore for all visitors.`);
        resetEditor();
      } else {
        await createPromptInFirestore(
          {
            title,
            category,
            type,
            promptText,
            imageUrl: imageUrl || undefined,
            aspectRatio: type === 'video' ? '16:9' : '4:3',
            modelHint: modelHint || undefined,
          },
          user,
        );
        setSuccessMsg(`Published "${title}" live to Firebase Firestore for all visitors worldwide.`);
        resetEditor();
      }
      window.setTimeout(() => setSuccessMsg(''), 4500);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save prompt to Firebase Firestore.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePromptInFirestore(id);
      setConfirmDeleteId(null);
      if (editingId === id) resetEditor();
      setSuccessMsg('Prompt deleted from Firebase Firestore.');
      window.setTimeout(() => setSuccessMsg(''), 3500);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleSeedStarters = async () => {
    if (!user || !isVerifiedAdmin) return;
    setSeeding(true);
    setFormError('');
    try {
      const count = await seedStarterPromptsToFirestore(user);
      if (count > 0) {
        setSuccessMsg(`Imported ${count} starter prompts to Firebase Firestore.`);
      } else {
        setSuccessMsg('Starter prompts were already imported previously.');
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not import starter prompts.');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <p className="text-sm text-zinc-400">Checking admin session...</p>
      </div>
    );
  }

  // Gate 1: Not signed in
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-zinc-800 bg-[#0E0E14] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-violet-400">
            <Lock className="h-5 w-5" />
            <p className="text-xs font-semibold uppercase tracking-widest">Protected Area</p>
          </div>

          <h1 className="mt-2 text-2xl font-extrabold text-white">Admin Studio Login</h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Sign in as <span className="font-medium text-zinc-200">{PRIMARY_ADMIN_EMAIL}</span> to
            publish, edit, or delete prompts worldwide.
          </p>

          {authError && (
            <div className="mt-4 rounded-lg border border-red-700/60 bg-red-950/40 px-4 py-3 text-xs leading-relaxed text-red-200">
              {authError}
            </div>
          )}

          {authNotice && (
            <div className="mt-4 rounded-lg border border-emerald-700/60 bg-emerald-950/40 px-4 py-3 text-xs leading-relaxed text-emerald-200">
              {authNotice}
            </div>
          )}

          <form onSubmit={handleEmailAuth} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-login-email" className="block text-xs font-semibold text-zinc-300">
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-login-password" className="block text-xs font-semibold text-zinc-300">
                Password
              </label>
              <input
                id="admin-login-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your admin password"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="min-h-[44px] w-full cursor-pointer rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
            >
              {authBusy
                ? 'Authenticating...'
                : isRegisterMode
                ? 'Create Admin Password Account'
                : 'Sign In to Admin Studio'}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setIsRegisterMode((prev) => !prev);
                setAuthError('');
              }}
              className="cursor-pointer font-medium text-violet-400 hover:text-violet-300"
            >
              {isRegisterMode ? 'Back to Sign In' : 'First time? Set Initial Password'}
            </button>
            <button
              type="button"
              onClick={handlePasswordReset}
              className="cursor-pointer text-zinc-400 hover:text-zinc-200"
            >
              Forgot Password?
            </button>
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-[11px] uppercase tracking-wider text-zinc-500">Or</span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          <button
            type="button"
            disabled={authBusy}
            onClick={handleGoogleSignIn}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-violet-500 hover:bg-zinc-800 disabled:opacity-60"
          >
            <span>Continue with Google ({PRIMARY_ADMIN_EMAIL})</span>
          </button>
        </div>
      </div>
    );
  }

  // Gate 2: Signed in, but NOT authorized admin email
  if (!isAdminUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="rounded-2xl border border-red-800/60 bg-[#0E0E14] p-7">
          <h1 className="text-xl font-bold text-white">Unauthorized Account</h1>
          <p className="mt-2 text-sm text-zinc-300">
            Signed in as <span className="font-semibold text-white">{user.email}</span>. Only{' '}
            <span className="font-semibold text-violet-300">{PRIMARY_ADMIN_EMAIL}</span> is
            authorized to manage prompts.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[44px] cursor-pointer rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Sign Out & Switch Account
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="min-h-[44px] cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Gate 3: Authorized email via Email/Password, awaiting email verification
  if (!isVerifiedAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="rounded-2xl border border-violet-700/60 bg-[#0E0E14] p-7">
          <div className="flex items-center gap-2 text-violet-400">
            <MailCheck className="h-5 w-5" />
            <h1 className="text-xl font-bold text-white">Verify Your Admin Email</h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">
            You are signed in as <strong>{user.email}</strong>. Firestore security rules require
            your email to be verified before writing to the live database.
          </p>

          {authNotice && (
            <div className="mt-4 rounded-lg border border-emerald-700/60 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
              {authNotice}
            </div>
          )}
          {authError && (
            <div className="mt-4 rounded-lg border border-red-700/60 bg-red-950/40 px-4 py-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleResendVerification}
              className="min-h-[44px] cursor-pointer rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Send Verification Email
            </button>
            <button
              type="button"
              onClick={handleReloadUser}
              className="min-h-[44px] cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:border-violet-500"
            >
              I Verified — Reload Status
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[44px] cursor-pointer px-3 text-sm text-zinc-400 hover:text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Verified Admin Dashboard
  const textCount = cloudPrompts.filter((p) => p.type === 'text').length;
  const photoCount = cloudPrompts.filter((p) => p.type === 'photo').length;
  const videoCount = cloudPrompts.filter((p) => p.type === 'video').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
            Firebase Cloud Database · Live Global Sync
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white">
            Admin Studio
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Signed in as <span className="font-medium text-zinc-200">{user.email}</span>. Every
            prompt you add, edit, or delete updates immediately for all visitors worldwide.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!hasCloudPrompts && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedStarters}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-violet-500/60 bg-violet-600/20 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-600 hover:text-white disabled:opacity-60"
            >
              <Database className="h-3.5 w-3.5" />
              <span>{seeding ? 'Importing...' : 'Import 10 Starter Prompts to Cloud'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[40px] cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-violet-500 hover:text-white"
          >
            View Live Homepage
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#101015] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-red-700/60 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Cloud Stats Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-4">
          <p className="text-xs text-zinc-500">Cloud Prompts</p>
          <p className="mt-1 text-2xl font-bold text-white tabular-nums">{cloudPrompts.length}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-4">
          <p className="text-xs text-zinc-500">Text Prompts</p>
          <p className="mt-1 text-2xl font-bold text-white tabular-nums">{textCount}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-4">
          <p className="text-xs text-zinc-500">Photo Prompts</p>
          <p className="mt-1 text-2xl font-bold text-white tabular-nums">{photoCount}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-4">
          <p className="text-xs text-zinc-500">Video Prompts</p>
          <p className="mt-1 text-2xl font-bold text-white tabular-nums">{videoCount}</p>
        </div>
      </div>

      {/* Editor + Management Split */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Add / Edit Form */}
        <section className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              {editingId ? 'Edit Prompt' : 'Add New Prompt'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetEditor}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel Edit</span>
              </button>
            )}
          </div>

          {formError && (
            <div className="mt-4 rounded-lg border border-red-700/60 bg-red-950/40 px-4 py-3 text-xs text-red-200">
              {formError}
            </div>
          )}

          {successMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-700/60 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSavePrompt} className="mt-5 space-y-4">
            {/* Prompt Type Selector */}
            <div>
              <span className="block text-xs font-semibold text-zinc-300">Prompt Format</span>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleTypeSelect('text')}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    type === 'text'
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Text</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeSelect('photo')}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    type === 'photo'
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeSelect('video')}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    type === 'video'
                      ? 'border-violet-500 bg-violet-600 text-white'
                      : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>Video</span>
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="admin-title" className="block text-xs font-semibold text-zinc-300">
                Title *
              </label>
              <input
                id="admin-title"
                type="text"
                required
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cinematic Tea Plantation Sunrise Drone Shot"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="admin-category" className="block text-xs font-semibold text-zinc-300">
                  Category *
                </label>
                <select
                  id="admin-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PromptCategory)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                >
                  {ALL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="admin-model" className="block text-xs font-semibold text-zinc-300">
                  AI Model Tag (Optional)
                </label>
                <input
                  id="admin-model"
                  type="text"
                  maxLength={100}
                  value={modelHint}
                  onChange={(e) => setModelHint(e.target.value)}
                  placeholder="e.g. ChatGPT · Midjourney v6"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Phone Gallery Photo Upload (Auto-Compressed) + Image URL */}
            <div className="rounded-lg border border-zinc-800 bg-[#09090D] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-200">
                  Photo Upload or Image URL
                </span>
                <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-violet-600/20 border border-violet-500/40 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-600 hover:text-white transition-colors">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{compressing ? 'Compressing...' : 'Upload from Phone Gallery'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleGalleryUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <input
                id="admin-image"
                type="text"
                value={imageUrl}
                onChange={(e) => {
                  setImageUrl(e.target.value);
                  setCompressInfo('');
                }}
                placeholder="Or paste https://... Image URL"
                className="min-h-[42px] w-full rounded-lg border border-zinc-800 bg-[#07070A] px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
              />

              {compressInfo && (
                <p className="text-[11px] font-medium text-emerald-400">{compressInfo}</p>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                {SAMPLE_STUDIO_IMAGES.map((sample) => (
                  <button
                    key={sample.url}
                    type="button"
                    onClick={() => {
                      setImageUrl(sample.url);
                      setCompressInfo('');
                    }}
                    className="cursor-pointer rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-400 hover:border-violet-500 hover:text-violet-200"
                  >
                    {sample.label}
                  </button>
                ))}
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl('');
                      setCompressInfo('');
                    }}
                    className="cursor-pointer rounded border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] text-red-300 hover:border-red-600"
                  >
                    Remove Image
                  </button>
                )}
              </div>

              {imageUrl && (
                <div className="overflow-hidden rounded-lg border border-zinc-800 bg-black">
                  <img
                    src={imageUrl}
                    alt="Uploaded preview"
                    referrerPolicy="no-referrer"
                    className="h-40 w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="admin-prompt" className="block text-xs font-semibold text-zinc-300">
                Full Prompt Text *
              </label>
              <textarea
                id="admin-prompt"
                rows={5}
                required
                maxLength={8000}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="Paste your complete master prompt here..."
                className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving || compressing}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-60"
            >
              {editingId ? <CloudUpload className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              <span>
                {saving
                  ? 'Saving to Cloud...'
                  : editingId
                  ? 'Save Changes to Firebase'
                  : 'Publish Live to All Visitors'}
              </span>
            </button>
          </form>
        </section>

        {/* Manage Cloud Prompts (Search + Filter + Edit + Delete) */}
        <section className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Manage Cloud Prompts</h2>
            <span className="text-xs text-zinc-400 tabular-nums">
              {filteredAdminPrompts.length} of {cloudPrompts.length}
            </span>
          </div>

          {/* Search & Category Filter */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search cloud prompts..."
                className="min-h-[40px] w-full rounded-lg border border-zinc-800 bg-[#08080C] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter admin prompts by category"
              value={adminCategoryFilter}
              onChange={(e) =>
                setAdminCategoryFilter(e.target.value as PromptCategory | 'All')
              }
              className="min-h-[40px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 max-h-[620px] space-y-2.5 overflow-y-auto pr-1">
            {filteredAdminPrompts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-400">
                {cloudPrompts.length === 0
                  ? 'No prompts in Firebase Firestore yet. Add your first prompt on the left or click "Import 10 Starter Prompts to Cloud" above.'
                  : 'No cloud prompts matched your search or category filter.'}
              </div>
            ) : (
              filteredAdminPrompts.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-zinc-800/80 bg-[#09090D] p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-violet-600/20 px-2 py-0.5 text-[11px] font-semibold text-violet-300">
                        {item.category}
                      </span>
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        {item.createdDate} · {item.views} views · {item.likes} likes
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-sm font-semibold text-zinc-100">
                      {item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 font-mono text-[11px] text-zinc-400">
                      {item.promptText}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditing(item)}
                      aria-label={`Edit ${item.title}`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 transition-colors hover:border-violet-500 hover:text-violet-200"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    {confirmDeleteId === item.id ? (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="h-9 cursor-pointer rounded-lg bg-red-600 px-2.5 text-[11px] font-semibold text-white hover:bg-red-500"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:border-red-700/60 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
