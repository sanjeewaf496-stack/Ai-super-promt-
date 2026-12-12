const LIKES_STORAGE_KEY = 'aisupermaster_liked_ids_v2';
const COOKIE_STORAGE_KEY = 'aisupermaster_cookie_consent_v2';

export function loadLikedIds(): string[] {
  try {
    const raw = localStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLikedIds(ids: string[]): void {
  try {
    localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage failures
  }
}

export type CookieConsentStatus = 'accepted' | 'declined' | null;

export function loadCookieConsent(): CookieConsentStatus {
  try {
    const value = localStorage.getItem(COOKIE_STORAGE_KEY);
    if (value === 'accepted' || value === 'declined') {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(status: 'accepted' | 'declined'): void {
  try {
    localStorage.setItem(COOKIE_STORAGE_KEY, status);
  } catch {
    // Ignore storage failures
  }
}
