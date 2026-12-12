import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Film, Image as ImageIcon, Layers, Megaphone, Sparkles } from 'lucide-react';
import { AdSenseSlot } from './components/AdSenseSlot';
import { AdminDashboard } from './components/AdminDashboard';
import { AdvertisePage } from './components/AdvertisePage';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import {
  AboutUsPage,
  ContactUsPage,
  DisclaimerPage,
  PrivacyPolicyPage,
  TermsConditionsPage,
} from './components/LegalAndInfoPages';
import { LightboxModal } from './components/LightboxModal';
import { Navbar } from './components/Navbar';
import { PromptCard } from './components/PromptCard';
import { STARTER_PROMPTS } from './data/initialPrompts';
import { auth, isAuthorizedAdmin, testConnection } from './firebase';
import {
  incrementPromptViews,
  subscribeToPrompts,
  togglePromptLikeInFirestore,
} from './services/promptService';
import { ALL_CATEGORIES, PageTab, PromptCategory, PromptItem } from './types/prompt';
import {
  CookieConsentStatus,
  loadCookieConsent,
  loadLikedIds,
  saveCookieConsent,
  saveLikedIds,
} from './utils/storage';

const PAGE_TITLES: Record<PageTab, string> = {
  home: 'AI Super Master Prompt Free – Curated ChatGPT, Photo & Video Prompts',
  prompts: 'All AI Prompt Categories – AI Super Master Prompt Free',
  'photo-prompts': 'AI Photo Prompts Gallery – AI Super Master Prompt Free',
  'video-prompts': 'AI Video Prompts Gallery – AI Super Master Prompt Free',
  advertise: 'Advertise On This Website – AI Super Master Prompt Free',
  about: 'About Us – AI Super Master Prompt Free',
  contact: 'Contact Us – AI Super Master Prompt Free',
  privacy: 'Privacy Policy – AI Super Master Prompt Free',
  terms: 'Terms & Conditions – AI Super Master Prompt Free',
  disclaimer: 'Disclaimer – AI Super Master Prompt Free',
  admin: 'Admin Studio – AI Super Master Prompt Free',
};

function resolveInitialTab(): PageTab {
  if (typeof window !== 'undefined' && window.location.hash === '#admin') {
    return 'admin';
  }
  return 'home';
}

function AppContent() {
  const [activeTab, setActiveTab] = useState<PageTab>(() => resolveInitialTab());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [cloudPrompts, setCloudPrompts] = useState<PromptItem[]>([]);
  const [promptsLoaded, setPromptsLoaded] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  const [likedIds, setLikedIds] = useState<string[]>(() => loadLikedIds());
  const [cookieStatus, setCookieStatus] = useState<CookieConsentStatus>(() =>
    loadCookieConsent(),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory | 'All'>('All');
  const [inspectPrompt, setInspectPrompt] = useState<PromptItem | null>(null);

  useEffect(() => {
    document.title = PAGE_TITLES[activeTab];
  }, [activeTab]);

  // Listen to hash changes (#admin)
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setActiveTab('admin');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Boot Firestore connection check & Auth gate
  useEffect(() => {
    testConnection();
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  // Real-time Firestore listener for all visitors worldwide
  useEffect(() => {
    const unsubPrompts = subscribeToPrompts(
      (items) => {
        setCloudPrompts(items);
        setPromptsLoaded(true);
        setDbError(null);
      },
      (err) => {
        setPromptsLoaded(true);
        setDbError(err.message);
      },
    );
    return () => unsubPrompts();
  }, []);

  const hasCloudPrompts = cloudPrompts.length > 0;
  const activePrompts = hasCloudPrompts ? cloudPrompts : STARTER_PROMPTS;
  const isAdminLoggedIn = Boolean(user && isAuthorizedAdmin(user) && user.emailVerified);

  const handleOpenPrompt = (prompt: PromptItem) => {
    setInspectPrompt({
      ...prompt,
      views: prompt.views + 1,
    });
    incrementPromptViews(prompt);
  };

  const handleToggleLike = async (prompt: PromptItem) => {
    const alreadyLiked = likedIds.includes(prompt.id);
    const nextLikedIds = alreadyLiked
      ? likedIds.filter((item) => item !== prompt.id)
      : [...likedIds, prompt.id];

    setLikedIds(nextLikedIds);
    saveLikedIds(nextLikedIds);

    if (inspectPrompt && inspectPrompt.id === prompt.id) {
      setInspectPrompt({
        ...inspectPrompt,
        likes: Math.max(0, inspectPrompt.likes + (alreadyLiked ? -1 : 1)),
      });
    }

    if (!prompt.isLocalStarter) {
      try {
        await togglePromptLikeInFirestore(prompt, alreadyLiked);
      } catch {
        // Revert optimistic like state if Firestore rejects
        setLikedIds(likedIds);
        saveLikedIds(likedIds);
      }
    }
  };

  const handleCookieChoice = (choice: 'accepted' | 'declined') => {
    setCookieStatus(choice);
    saveCookieConsent(choice);
  };

  const filteredPrompts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activePrompts.filter((item) => {
      if (activeTab === 'photo-prompts') {
        const isPhoto = item.type === 'photo' || item.category === 'Photo Prompts';
        if (!isPhoto) return false;
      }
      if (activeTab === 'video-prompts') {
        const isVideo = item.type === 'video' || item.category === 'Video Prompts';
        if (!isVideo) return false;
      }

      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.promptText.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.modelHint && item.modelHint.toLowerCase().includes(q))
      );
    });
  }, [activePrompts, activeTab, selectedCategory, searchQuery]);

  const handleCategoryPick = (cat: PromptCategory | 'All') => {
    setSelectedCategory(cat);
    if (activeTab !== 'home' && activeTab !== 'prompts') {
      setActiveTab('prompts');
    }
  };

  const renderPromptFeedWithSidebar = (
    heading: string,
    subheading: string,
    items: PromptItem[],
    emptyHint: string,
  ) => {
    const firstRow = items.slice(0, 2);
    const remainingRows = items.slice(2);

    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header Google AdSense Leaderboard */}
        <div className="mb-8">
          <AdSenseSlot placement="header" onAdvertiseClick={setActiveTab} />
        </div>

        {dbError && (
          <div className="mb-6 rounded-xl border border-amber-700/50 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
            Showing starter prompts while connecting to Firebase Cloud.
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Prompt Grid Column */}
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {heading}
                </h2>
                <p className="mt-1 text-sm text-zinc-400">{subheading}</p>
              </div>

              {(searchQuery || selectedCategory !== 'All') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="cursor-pointer text-xs font-semibold text-violet-400 hover:text-violet-300"
                >
                  Clear active filters
                </button>
              )}
            </div>

            {!promptsLoaded && items.length === 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-64 animate-pulse rounded-xl border border-zinc-800 bg-[#0E0E14]"
                  />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-10 text-center">
                <p className="text-base font-semibold text-zinc-200">No matching prompts found</p>
                <p className="mt-1 text-sm text-zinc-400">{emptyHint}</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="mt-4 min-h-[40px] cursor-pointer rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  Show All Prompts
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* First Row */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {firstRow.map((prompt) => (
                    <PromptCard
                      key={prompt.id}
                      prompt={prompt}
                      isLiked={likedIds.includes(prompt.id)}
                      onToggleLike={handleToggleLike}
                      onOpenPrompt={handleOpenPrompt}
                    />
                  ))}
                </div>

                {/* Between Posts AdSense Unit */}
                {items.length > 2 && (
                  <AdSenseSlot placement="between-posts" onAdvertiseClick={setActiveTab} />
                )}

                {/* Remaining Prompts */}
                {remainingRows.length > 0 && (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    {remainingRows.map((prompt) => (
                      <PromptCard
                        key={prompt.id}
                        prompt={prompt}
                        isLiked={likedIds.includes(prompt.id)}
                        onToggleLike={handleToggleLike}
                        onOpenPrompt={handleOpenPrompt}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Sidebar Column */}
          <aside className="space-y-6 lg:col-span-4 xl:col-span-3">
            <div className="lg:sticky lg:top-24 space-y-6">
              {/* Sidebar AdSense Slot */}
              <AdSenseSlot placement="sidebar" onAdvertiseClick={setActiveTab} />

              {/* Quick Format Switcher */}
              <div className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-5">
                <h3 className="text-sm font-bold text-white">Browse Galleries</h3>
                <div className="mt-3 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setActiveTab('prompts');
                    }}
                    className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-lg border border-zinc-800/80 bg-[#09090D] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-violet-500/60 hover:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="h-3.5 w-3.5 text-violet-400" />
                      All 9 Categories
                    </span>
                    <span className="text-zinc-500 tabular-nums">{activePrompts.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setActiveTab('photo-prompts');
                    }}
                    className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-lg border border-zinc-800/80 bg-[#09090D] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-violet-500/60 hover:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <ImageIcon className="h-3.5 w-3.5 text-violet-400" />
                      Photo Prompts Gallery
                    </span>
                    <span className="text-zinc-500 tabular-nums">
                      {
                        activePrompts.filter(
                          (p) => p.type === 'photo' || p.category === 'Photo Prompts',
                        ).length
                      }
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setActiveTab('video-prompts');
                    }}
                    className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-lg border border-zinc-800/80 bg-[#09090D] px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-violet-500/60 hover:text-white"
                  >
                    <span className="flex items-center gap-2">
                      <Film className="h-3.5 w-3.5 text-violet-400" />
                      Video Prompts Gallery
                    </span>
                    <span className="text-zinc-500 tabular-nums">
                      {
                        activePrompts.filter(
                          (p) => p.type === 'video' || p.category === 'Video Prompts',
                        ).length
                      }
                    </span>
                  </button>
                </div>
              </div>

              {/* Direct Advertising Card */}
              <div className="rounded-xl border border-violet-800/40 bg-[#120F1C] p-5">
                <div className="flex items-center gap-2 text-violet-300">
                  <Megaphone className="h-4 w-4" />
                  <h3 className="text-sm font-bold text-white">Promote Your Brand</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                  Banner spots starting at Rs. 1000/month and Sponsored Posts at Rs. 1500.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('advertise')}
                  className="mt-4 min-h-[40px] w-full cursor-pointer rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
                >
                  Advertise With Us
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  };

  const renderCategoriesDirectory = () => (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-zinc-800 bg-[#0D0D13] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-400" />
            <h2 className="text-sm font-bold text-white">Prompt Categories</h2>
          </div>
          <span className="text-xs text-zinc-400">Select a category to filter</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {ALL_CATEGORIES.map((cat) => {
            const count = activePrompts.filter((p) => p.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(active ? 'All' : cat)}
                className={`flex min-h-[48px] cursor-pointer flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors ${
                  active
                    ? 'border-violet-500 bg-violet-600/20 text-white'
                    : 'border-zinc-800 bg-[#09090D] text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                <span className="w-full truncate text-xs font-semibold">{cat}</span>
                <span className="mt-0.5 text-[11px] text-zinc-500 tabular-nums">
                  {count} prompts
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const isGalleryOrBrowse =
    activeTab === 'home' ||
    activeTab === 'prompts' ||
    activeTab === 'photo-prompts' ||
    activeTab === 'video-prompts';

  return (
    <div className="flex min-h-screen flex-col bg-[#07070A] text-zinc-100">
      <Navbar
        activeTab={activeTab}
        isAdminLoggedIn={isAdminLoggedIn}
        onNavigate={setActiveTab}
      />

      <main className="flex-1">
        {isGalleryOrBrowse && (
          <HeroSection
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryPick}
            totalCount={filteredPrompts.length}
          />
        )}

        {activeTab === 'home' &&
          renderPromptFeedWithSidebar(
            'Latest Master Prompts',
            'Real-time curated prompts synced globally via Firebase Firestore.',
            filteredPrompts,
            'Try clearing your search or picking a different category.',
          )}

        {activeTab === 'prompts' && (
          <>
            {renderCategoriesDirectory()}
            {renderPromptFeedWithSidebar(
              selectedCategory === 'All' ? 'All Prompts Directory' : `${selectedCategory} Prompts`,
              'Browse tested master prompts across ChatGPT, Image / Midjourney, Video, Business, YouTube, Facebook, Study, Photo Prompts, and Video Prompts.',
              filteredPrompts,
              'No prompts matched this category and search combination.',
            )}
          </>
        )}

        {activeTab === 'photo-prompts' &&
          renderPromptFeedWithSidebar(
            'Photo Prompts Gallery',
            'Visual photography and Midjourney / Flux image generation prompts with reference previews.',
            filteredPrompts,
            'No photo prompts matched your filter.',
          )}

        {activeTab === 'video-prompts' &&
          renderPromptFeedWithSidebar(
            'Video Prompts Gallery',
            'Cinematic AI video generation prompts crafted for Sora, Veo, Runway Gen-3, and Kling.',
            filteredPrompts,
            'No video prompts matched your filter.',
          )}

        {activeTab === 'advertise' && <AdvertisePage />}
        {activeTab === 'about' && <AboutUsPage onNavigate={setActiveTab} />}
        {activeTab === 'contact' && <ContactUsPage />}
        {activeTab === 'privacy' && <PrivacyPolicyPage />}
        {activeTab === 'terms' && <TermsConditionsPage />}
        {activeTab === 'disclaimer' && <DisclaimerPage />}
        {activeTab === 'admin' && (
          <AdminDashboard
            user={user}
            authReady={authReady}
            prompts={activePrompts}
            hasCloudPrompts={hasCloudPrompts}
            onNavigate={setActiveTab}
          />
        )}

        {/* Footer Google AdSense Slot */}
        <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
          <AdSenseSlot placement="footer" onAdvertiseClick={setActiveTab} />
        </div>
      </main>

      <Footer onNavigate={setActiveTab} />

      <LightboxModal
        prompt={inspectPrompt}
        isLiked={inspectPrompt ? likedIds.includes(inspectPrompt.id) : false}
        onToggleLike={handleToggleLike}
        onClose={() => setInspectPrompt(null)}
        onAdvertiseClick={setActiveTab}
      />

      <CookieConsentBanner
        visible={cookieStatus === null}
        onAccept={() => handleCookieChoice('accepted')}
        onDecline={() => handleCookieChoice('declined')}
        onOpenPrivacy={setActiveTab}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
