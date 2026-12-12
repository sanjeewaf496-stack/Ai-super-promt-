/**
 * Security rules specification test cases for AI Super Master Prompt Free.
 * Validates Dirty Dozen adversarial cases against firestore.rules logic.
 */

export const DIRTY_DOZEN_EXPECTATIONS = [
  { id: 1, name: 'Unauthenticated Create on /prompts', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Non-admin authenticated Create on /prompts', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Unverified admin email spoof (email_verified: false)', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Shadow field injection on create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Public visitor modifying promptText alongside likes', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Public visitor jumping views by > 1', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Public visitor setting negative likes', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Public visitor sending string likes', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Invalid promptId path poisoning', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Oversized promptText (> 8000 chars)', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Mutating immutable authorUid or createdAt', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Non-admin writing to /admins/{uid}', expected: 'PERMISSION_DENIED' },
] as const;
