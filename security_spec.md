# Security Specification — AI Super Master Prompt Free

## 1. Data Invariants
1. Only verified administrators (`email_verified == true` and matching the authorized owner emails or `/admins/{uid}`) can create, edit, or delete prompt documents in `/prompts/{promptId}`.
2. All `promptId` document IDs must match `^[a-zA-Z0-9_-]+$` and be `<= 128` characters.
3. Every `Prompt` document created or updated must pass `isValidPrompt(...)` with strict `.size()` bounds on all strings (`title <= 160`, `promptText <= 8000`, `imageUrl <= 350000`) and non-negative integers for `likes` and `views`.
4. `authorUid` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time` on admin writes.
5. Public visitors (including unauthenticated users) can read `/prompts/{promptId}` and perform ONLY two tightly bounded atomic engagement updates: incrementing `views` by `+1`, or changing `likes` by `+1` or `-1` (`>= 0`). No other fields may be modified by non-admins.
6. `/admins/{uid}` and `/config/{docId}` are never writable by unauthenticated or non-admin users.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Create**: Visitor calls `setDoc(doc(db, 'prompts', 'hack1'), ...)` without auth.
2. **Non-Admin Authenticated Create**: Signed-in user with `random@example.com` tries to create a prompt.
3. **Unverified Admin Email Spoof**: User with `fernandosanjeewa442@gmail.com` and `email_verified: false` tries to create/delete a prompt.
4. **Shadow Field Injection on Create**: Admin payload includes `{ isFeaturedAdmin: true }` not in allowlist.
5. **Shadow Field Injection on Public Update**: Visitor tries `updateDoc(doc(db, 'prompts', 'p1'), { likes: 10, promptText: 'spam' })`.
6. **Public View Inflation Tampering**: Visitor tries `updateDoc(doc(db, 'prompts', 'p1'), { views: 999999 })` (jump > 1).
7. **Negative Likes Attack**: Visitor tries `updateDoc(doc(db, 'prompts', 'p1'), { likes: -5 })`.
8. **Type Poisoning**: Visitor tries `updateDoc(doc(db, 'prompts', 'p1'), { likes: "100" })`.
9. **ID Poisoning**: Admin/user writes to `/prompts/bad..id$with!chars` or 300-char ID.
10. **Oversized String DoS**: Admin tries writing a 50,000-char `promptText` (> 8000 limit).
11. **Immutable Field Overwrite**: Admin update tries changing `authorUid` or `createdAt`.
12. **Self-Assigned Admin Escalation**: Non-admin authenticated user tries `setDoc(doc(db, 'admins', uid), { role: 'admin' })`.
