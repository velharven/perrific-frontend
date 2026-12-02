# Team Encrypted Invite Link & Removal of Code-Based Join Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove all manual plain-code team joining and plaintext `KODE TIM` displays across backend and frontend, and require encrypted `LINK INVITE` URLs (`inviteToken` AES-256-GCM) everywhere teams invite members (`TeamPage`, `TeamSettingsPage`, `ProjectPage`, `ProjectSettingsPage`, `JoinPage`, and `CreateTeamModal`).

**Architecture:** Harden `inviteCode.ts` with a strict `decryptEncryptedInviteCode` decoder that rejects unencrypted strings, strip plaintext `inviteCode` from `teamController.ts` JSON responses (`inviteCode: null`, keeping `inviteToken`), simplify `AppLayout` `+ Tim baru` to open `CreateTeamModal` directly without `"Masuk tim dengan kode"`, and extract a shared `TeamInviteLinkControls` component used across `TeamPage`, `TeamSettingsPage`, `ProjectPage`, and `ProjectSettingsPage` so encrypted invite links work consistently without duplicated JSX.

**Tech Stack:** Node crypto (AES-256-GCM), Express, Zod, TypeScript, React 18, Tailwind CSS, Node `node:test` (`tsx --test`), Vitest + React Testing Library.

**Spec:** Settled interactively via `/grill-me` in this session (no separate spec doc; all design constraints captured in Global Constraints below).

## Global Constraints
- **Do NOT run `git commit` or `git push`** during execution unless the user explicitly asks for it.
- **Reject plaintext codes everywhere:** `POST /teams/join` must only accept valid encrypted `inviteToken` strings (`v1:...` encrypted payload wrapped in base64url). Plain 8/12-character invite codes submitted directly must return `400`.
- **Never leak plaintext `inviteCode` in API responses:** `listMyTeams`, `createTeam`, `getTeam`, and `updateInvite` in `teamController.ts` must return `inviteCode: null` and expose only `inviteToken`, `inviteExpiresAt`, and `canManageInvite` (for admins / `invite.manage`).
- **Keep admin approval flow on join:** Opening `/join/:token` (`JoinPage.tsx`) -> `POST /teams/join` still creates a `PENDING` `TeamJoinRequest` for admin/approver approval in `Persetujuan`.
- **Sidebar `+` button:** Clicking `+` on `TIM SAYA` in `AppLayout.tsx` directly opens `CreateTeamModal`; `"Masuk tim dengan kode"` and the 8-character code input modal are completely removed.
- **Encrypted link UI everywhere:** Replace all `KODE TIM` blocks in `TeamPage.tsx` (tab `Team`), `ProjectPage.tsx` (tab `Anggota tim`), `TeamSettingsPage.tsx`, and `ProjectSettingsPage.tsx` with `LINK INVITE` (`buildJoinLink(team.inviteToken)` + `Salin link` + expiry status; Settings pages also keep expiry presets, `Nonaktifkan`, and `Buat link baru`).
- **Verification commands:** From `perrific-backend`, run `npx tsx --test src/lib/*.test.ts` and `npx eslint` on changed files; from `perrific-frontend`, run `npm test`, `npm run typecheck`, and `npm run build`.

## Review Focus
1. **Plain code rejection on `POST /teams/join`:** Submitting a raw `team.inviteCode` or arbitrary base64url string to `joinTeam` must fail with `400` and never create a `TeamJoinRequest`.
2. **Zero plaintext code leakage in `teamController.ts`:** `listMyTeams`, `createTeam`, `getTeam`, and `updateInvite` must return `inviteCode: null` even for `ADMIN` users, while returning a non-empty `inviteToken`.
3. **Graceful handling when `inviteToken` is disabled/missing in UI:** If `team.inviteToken` is null/missing or expired, `TeamInviteLinkControls` disables/hides the link copy cleanly and displays the expiry/inactive notice without constructing `/join/undefined` or falling back to `inviteCode`.
4. **Sidebar `+` button & empty-state `+ Buat tim` consistency:** Clicking `+` in `TIM SAYA` header and clicking `+ Buat tim` in the empty state both open `CreateTeamModal` directly with no `'pilih'` / `'kode'` modal remnants.
5. **Existing `invite.test.ts` & `TeamPage.test.tsx` alignment:** Update tests that previously assumed plain `inviteCode` fallback or `KODE TIM` copy so every test reflects encrypted-token-only behavior.

---

### Task 1: Enforce Encrypted-Only Tokens in Backend (`inviteCode.ts`, `teamController.ts`)

**Files:**
- Modify: `perrific-backend/src/lib/inviteCode.ts`
- Modify: `perrific-backend/src/controllers/teamController.ts:50-146,189-285`
- Modify: `perrific-backend/src/lib/inviteCode.test.ts`

**Interfaces:**
- Produces in `perrific-backend/src/lib/inviteCode.ts`:
  - `export function decryptEncryptedInviteCode(token: string): string | null` (returns decrypted code only when `Buffer.from(token, 'base64url').toString('utf8')` passes `isEncryptedToken` and `decryptToken` succeeds; otherwise returns `null`).
- Updates `teamController.ts`:
  - `listMyTeams`, `createTeam`, `getTeam`, `updateInvite` always serialize `inviteCode: null` (returning `inviteToken` for authorized users).
  - `joinTeam` decodes via `decryptEncryptedInviteCode(rawCode)` and returns `400` (`'Link undangan tidak valid atau bukan link terenkripsi.'`) when `null`.

- [ ] **Step 1: Update `perrific-backend/src/lib/inviteCode.test.ts` with failing tests for strict encrypted token enforcement and non-leakage**

Update tests:
- Replace `decryptInviteCode transparently returns plain unencrypted invite codes` with `decryptEncryptedInviteCode rejects plain unencrypted codes and malformed tokens by returning null`.
- Add test: `joinTeam rejects plain unencrypted inviteCode with 400 and does not create TeamJoinRequest`.
- Add test: `getTeam, listMyTeams, createTeam, and updateInvite return inviteCode: null and valid inviteToken for admin`.

- [ ] **Step 2: Run test to verify it fails**

Run from `perrific-backend`:
```powershell
npx tsx --test src/lib/inviteCode.test.ts
```
Expected: FAIL because `decryptEncryptedInviteCode` does not exist and `joinTeam` still accepts plain codes.

- [ ] **Step 3: Implement `decryptEncryptedInviteCode` in `inviteCode.ts` and update `teamController.ts`**

- Add `decryptEncryptedInviteCode(token: string): string | null` in `inviteCode.ts` (keep `randomInviteCode`, `encryptInviteCode`; remove plain-code fallback from `joinTeam`).
- In `teamController.ts`, add a small helper `serializeTeamInvite(team, canManageInvite)` that sets `inviteCode: null`, `inviteToken: canManageInvite && team.inviteCode ? encryptInviteCode(team.inviteCode) : null`, `inviteExpiresAt: canManageInvite ? team.inviteExpiresAt : null`, `canManageInvite` — eliminating the repeated 4-way response mapping across `listMyTeams`, `createTeam`, `getTeam`, and `updateInvite`.
- In `joinTeam`, resolve `const code = decryptEncryptedInviteCode(rawCode); if (!code) return sendError(res, 400, 'Link undangan tidak valid atau bukan link terenkripsi.');`.

- [ ] **Step 4: Run backend tests and lint**

Run from `perrific-backend`:
```powershell
npx tsx --test src/lib/inviteCode.test.ts
npx eslint src/lib/inviteCode.ts src/controllers/teamController.ts src/lib/inviteCode.test.ts
```
Expected: All tests PASS and ESLint exits 0.

---

### Task 2: Remove "Masuk tim dengan kode" from Sidebar (`AppLayout.tsx`) & Update `CreateTeamModal.tsx`

**Files:**
- Modify: `perrific-frontend/src/components/layout/AppLayout.tsx`
- Modify: `perrific-frontend/src/components/team/CreateTeamModal.tsx:331`
- Test: `perrific-frontend/src/components/layout/AppLayoutCtxMenu.test.tsx`

**Interfaces:**
- Removes `teamDialog` `'pilih'` and `'kode'` states, `joinCode`, `joinError`, `joining`, and `handleJoinTeam` from `AppLayout.tsx`.
- Clicking `+` (`aria-label="Tim baru"`) directly opens `CreateTeamModal` (`teamDialog === 'buat'`).

- [ ] **Step 1: Write failing test in `perrific-frontend/src/components/layout/AppLayoutCtxMenu.test.tsx`**

Test:
- Clicking `button[aria-label="Tim baru"]` opens `CreateTeamModal` directly (asserting dialog `"Buat tim baru"` appears and `"Masuk tim dengan kode"` / `aria-label="Kode tim"` do not exist).

- [ ] **Step 2: Run test to verify it fails**

Run from `perrific-frontend`:
```powershell
npx vitest run src/components/layout/AppLayoutCtxMenu.test.tsx
```
Expected: FAIL because clicking `"Tim baru"` currently opens `"Pilih cara membuat atau gabung tim"` with `"Masuk tim dengan kode"`.

- [ ] **Step 3: Remove join-by-code dialog from `AppLayout.tsx` and update `CreateTeamModal.tsx` copy**

- Simplify `teamDialog` in `AppLayout.tsx` to `boolean` (`createTeamOpen`), remove `joinCode`/`joinError`/`joining`/`handleJoinTeam` and unused `KeyRound` icon import, and update `+` button to set `createTeamOpen(true)` directly.
- Update `CreateTeamModal.tsx:331` text to `"Kamu bisa mengundang anggota lewat link undangan terenkripsi atau email setelah tim dibuat."`.

- [ ] **Step 4: Run test to verify it passes**

Run from `perrific-frontend`:
```powershell
npx vitest run src/components/layout/AppLayoutCtxMenu.test.tsx
```
Expected: PASS.

---

### Task 3: Replace Plain `KODE TIM` with Shared Encrypted `TeamInviteLinkControls` Across Team, Project, and Join Flows

**Files:**
- Create: `perrific-frontend/src/components/team/TeamInviteLinkControls.tsx`
- Modify: `perrific-frontend/src/pages/TeamPage.tsx`
- Modify: `perrific-frontend/src/pages/TeamSettingsPage.tsx`
- Modify: `perrific-frontend/src/pages/ProjectPage.tsx`
- Modify: `perrific-frontend/src/pages/ProjectSettingsPage.tsx`
- Modify: `perrific-frontend/src/pages/JoinPage.tsx`
- Modify: `perrific-frontend/src/api/teams.ts`
- Modify: `perrific-frontend/src/lib/invite.ts`
- Modify: `perrific-frontend/src/lib/invite.test.ts`
- Modify: `perrific-frontend/src/pages/TeamPage.test.tsx`
- Test: `perrific-frontend/src/components/team/TeamInviteLinkControls.test.tsx`

**Interfaces:**
- Produces `TeamInviteLinkControls({ team, showManageControls, onTeamUpdated }: { team: Team; showManageControls?: boolean; onTeamUpdated?: (updated: Team) => void })` in `perrific-frontend/src/components/team/TeamInviteLinkControls.tsx`.
- Updates `teamApi.joinTeam(token: string)` in `perrific-frontend/src/api/teams.ts` (`{ code: token }`).

- [ ] **Step 1: Write failing tests in `TeamInviteLinkControls.test.tsx`, `TeamPage.test.tsx`, and `invite.test.ts`**

Test:
- `TeamInviteLinkControls`: renders `LINK INVITE` read-only input with `buildJoinLink(team.inviteToken)` when `team.inviteToken` is present, never renders `KODE TIM` or `team.inviteCode`, copies encrypted link on `"Salin link"`, handles missing/expired `inviteToken` gracefully without `/join/undefined`, and when `showManageControls` is true allows updating expiry presets, deactivating (`expiresInHours: 0`), and regenerating (`"Buat link baru"` -> `ConfirmModal` -> `teamApi.updateInvite(team.id, { expiresInHours, regenerate: true })`).
- `TeamPage.test.tsx`: in `Team` tab, verifies `LINK INVITE` encrypted URL is displayed and copyable (`navigator.clipboard.writeText`), and `"KODE TIM"` / plain `CODE123` is absent.

- [ ] **Step 2: Run tests to verify they fail**

Run from `perrific-frontend`:
```powershell
npx vitest run src/components/team/TeamInviteLinkControls.test.tsx src/pages/TeamPage.test.tsx src/lib/invite.test.ts
```
Expected: FAIL because `TeamInviteLinkControls` does not exist and `TeamPage` still renders `KODE TIM`.

- [ ] **Step 3: Implement `TeamInviteLinkControls.tsx` and wire across `TeamPage`, `TeamSettingsPage`, `ProjectPage`, `ProjectSettingsPage`, and `JoinPage`**

- Implement `TeamInviteLinkControls.tsx` using `team.inviteToken` only (never falling back to `team.inviteCode`), with `Salin link`, `formatExpiryText(team.inviteExpiresAt)`, and optional `showManageControls` (`INVITE_PRESETS`, `Nonaktifkan`, `"Buat link baru"` + `ConfirmModal`).
- Replace duplicated `KODE TIM` / `LINK INVITE` / expiry / regenerate blocks in `TeamPage.tsx` (`showManageControls={false}`), `ProjectPage.tsx` (`showManageControls={false}`), `TeamSettingsPage.tsx` (`showManageControls`), and `ProjectSettingsPage.tsx` (`showManageControls`) with `<TeamInviteLinkControls ... />`, and update section subtitle copy to `"Link invite terenkripsi atau email langsung"`.
- Update `JoinPage.tsx` error message from `'Kode invite tidak valid.'` to `'Link undangan tidak valid.'`.

- [ ] **Step 4: Run all frontend & backend tests, typecheck, and build**

Run from `perrific-backend`:
```powershell
npx tsx --test src/lib/*.test.ts
```
Run from `perrific-frontend`:
```powershell
npm run typecheck; npm test; npm run build
```
Expected: All backend tests pass, frontend `typecheck`, `vitest run`, and `build` pass with 0 failures.
