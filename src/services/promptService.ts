import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { STARTER_PROMPTS } from '../data/initialPrompts';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { PromptCategory, PromptItem, PromptType } from '../types/prompt';

const PROMPTS_COLLECTION = 'prompts';
const CONFIG_COLLECTION = 'config';

export interface PromptWriteInput {
  title: string;
  category: PromptCategory;
  type: PromptType;
  promptText: string;
  imageUrl?: string;
  aspectRatio?: '4:3' | '16:9';
  modelHint?: string;
}

function sanitizePromptInput(input: PromptWriteInput): PromptWriteInput {
  const title = input.title.trim().slice(0, 160);
  const promptText = input.promptText.trim().slice(0, 8000);
  const modelHint = input.modelHint?.trim().slice(0, 100);
  const imageUrl = input.imageUrl?.trim().slice(0, 350000);

  if (title.length < 2) {
    throw new Error('Title must be at least 2 characters long.');
  }
  if (promptText.length < 5) {
    throw new Error('Prompt text must be at least 5 characters long.');
  }

  return {
    title,
    category: input.category,
    type: input.type,
    promptText,
    imageUrl: imageUrl || undefined,
    aspectRatio: input.aspectRatio || (input.type === 'video' ? '16:9' : '4:3'),
    modelHint: modelHint || undefined,
  };
}

export function subscribeToPrompts(
  onPrompts: (prompts: PromptItem[]) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(
    collection(db, PROMPTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100),
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: PromptItem[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: String(data.title || ''),
          category: data.category as PromptCategory,
          type: (data.type as PromptType) || 'text',
          promptText: String(data.promptText || ''),
          imageUrl: typeof data.imageUrl === 'string' && data.imageUrl ? data.imageUrl : undefined,
          aspectRatio: data.aspectRatio === '16:9' ? '16:9' : '4:3',
          modelHint: typeof data.modelHint === 'string' && data.modelHint ? data.modelHint : undefined,
          likes: typeof data.likes === 'number' ? data.likes : 0,
          views: typeof data.views === 'number' ? data.views : 0,
          authorUid: typeof data.authorUid === 'string' ? data.authorUid : undefined,
          createdDate: typeof data.createdDate === 'string' ? data.createdDate : '',
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
          isLocalStarter: false,
        };
      });
      onPrompts(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PROMPTS_COLLECTION);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    },
  );
}

export async function createPromptInFirestore(
  rawInput: PromptWriteInput,
  user: User,
): Promise<string> {
  const clean = sanitizePromptInput(rawInput);
  const promptId = `prompt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const today = new Date().toISOString().split('T')[0];

  const payload: Record<string, unknown> = {
    title: clean.title,
    category: clean.category,
    type: clean.type,
    promptText: clean.promptText,
    likes: 0,
    views: 0,
    authorUid: user.uid,
    createdDate: today,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (clean.imageUrl) payload.imageUrl = clean.imageUrl;
  if (clean.aspectRatio) payload.aspectRatio = clean.aspectRatio;
  if (clean.modelHint) payload.modelHint = clean.modelHint;

  try {
    await setDoc(doc(db, PROMPTS_COLLECTION, promptId), payload);
    return promptId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${PROMPTS_COLLECTION}/${promptId}`);
  }
}

export async function updatePromptInFirestore(
  promptId: string,
  rawInput: PromptWriteInput,
): Promise<void> {
  const clean = sanitizePromptInput(rawInput);
  const payload: Record<string, unknown> = {
    title: clean.title,
    category: clean.category,
    type: clean.type,
    promptText: clean.promptText,
    imageUrl: clean.imageUrl || '',
    aspectRatio: clean.aspectRatio || '4:3',
    modelHint: clean.modelHint || '',
    updatedAt: serverTimestamp(),
  };

  try {
    await updateDoc(doc(db, PROMPTS_COLLECTION, promptId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${PROMPTS_COLLECTION}/${promptId}`);
  }
}

export async function deletePromptInFirestore(promptId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, PROMPTS_COLLECTION, promptId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${PROMPTS_COLLECTION}/${promptId}`);
  }
}

export async function incrementPromptViews(prompt: PromptItem): Promise<void> {
  if (prompt.isLocalStarter) return;
  try {
    await updateDoc(doc(db, PROMPTS_COLLECTION, prompt.id), {
      views: Math.max(0, prompt.views) + 1,
    });
  } catch {
    // Non-critical public engagement metric; silently ignore transient errors
  }
}

export async function togglePromptLikeInFirestore(
  prompt: PromptItem,
  currentlyLiked: boolean,
): Promise<void> {
  if (prompt.isLocalStarter) return;
  const nextLikes = Math.max(0, prompt.likes + (currentlyLiked ? -1 : 1));
  try {
    await updateDoc(doc(db, PROMPTS_COLLECTION, prompt.id), {
      likes: nextLikes,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${PROMPTS_COLLECTION}/${prompt.id}`);
  }
}

export async function seedStarterPromptsToFirestore(user: User): Promise<number> {
  const seedDocRef = doc(db, CONFIG_COLLECTION, 'seedState');
  try {
    const existingSeed = await getDoc(seedDocRef);
    if (existingSeed.exists() && existingSeed.data()?.seeded === true) {
      return 0;
    }

    const batch = writeBatch(db);
    const itemsToSeed = STARTER_PROMPTS.slice(0, 10);

    itemsToSeed.forEach((starter, idx) => {
      const id = starter.id.replace(/[^a-zA-Z0-9_-]/g, '_');
      const ref = doc(db, PROMPTS_COLLECTION, id);
      const docPayload: Record<string, unknown> = {
        title: starter.title,
        category: starter.category,
        type: starter.type,
        promptText: starter.promptText,
        likes: starter.likes,
        views: starter.views,
        authorUid: user.uid,
        createdDate: starter.createdDate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (starter.imageUrl) docPayload.imageUrl = starter.imageUrl;
      if (starter.aspectRatio) docPayload.aspectRatio = starter.aspectRatio;
      if (starter.modelHint) docPayload.modelHint = starter.modelHint || `Prompt #${idx + 1}`;
      batch.set(ref, docPayload);
    });

    batch.set(seedDocRef, {
      seeded: true,
      seededBy: user.uid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return itemsToSeed.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${CONFIG_COLLECTION}/seedState`);
  }
}
