export type PromptCategory =
  | 'ChatGPT'
  | 'Image / Midjourney'
  | 'Video'
  | 'Business'
  | 'YouTube'
  | 'Facebook'
  | 'Study'
  | 'Photo Prompts'
  | 'Video Prompts';

export type PromptType = 'text' | 'photo' | 'video';

export type PageTab =
  | 'home'
  | 'prompts'
  | 'photo-prompts'
  | 'video-prompts'
  | 'advertise'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'admin';

export interface PromptItem {
  id: string;
  title: string;
  category: PromptCategory;
  type: PromptType;
  promptText: string;
  imageUrl?: string;
  aspectRatio?: '4:3' | '16:9';
  modelHint?: string;
  likes: number;
  views: number;
  authorUid?: string;
  createdDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isLocalStarter?: boolean;
}

export const ALL_CATEGORIES: PromptCategory[] = [
  'ChatGPT',
  'Image / Midjourney',
  'Video',
  'Business',
  'YouTube',
  'Facebook',
  'Study',
  'Photo Prompts',
  'Video Prompts',
];

export const OWNER_DETAILS = {
  name: 'Sanjeewa Fernando',
  phone: '0775646882',
  whatsappUrl: 'https://wa.me/94775646882',
  email: 'fernandosanjeewa442@gmail.com',
  facebookName: 'Sanjeewa Fernando',
  facebookSearchUrl: 'https://www.facebook.com/search/top?q=Sanjeewa%20Fernando',
};
