# Organization Settings Modal, Custom Roles, and Member Role Dropdown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the organization Settings button from the `OrganizationPage` header into the bottom-center pill navigator, replace `EditOrganizationModal` with a tabbed `OrganizationSettingsModal` (`General` for photo/name/description/permanent delete + `Role` for custom role permissions CRUD), enforce `OrganizationRole` RBAC across backend and UI (`Admin`, `Asisten`, `Member`, and custom roles), and add an inline role dropdown in the `Anggota` tab.

**Architecture:** Mirror the repo's existing `ProjectRole` / `RoleTab` pattern on the backend (`organization_roles` table + nullable `roleId` on `organization_members` with SQL backfill and lazy `ensureOrgMemberRole` fallback so existing raw Prisma test fixtures continue compiling) and on the frontend (`OrganizationSettingsModal` wrapping `General` + `OrganizationRoleTab` inside `ModalShell`). Keep `OrganizationMember.role` (`ADMIN | MEMBER`) synchronized whenever `roleId` targets the `ADMIN` system role vs any other role, while authorizing actions through `canOrg(userId, orgId, permission)`.

**Tech Stack:** Prisma, PostgreSQL, Express, Zod, TypeScript, React 18, Tailwind CSS, Lucide React, Node `node:test` (`tsx --test`), Vitest + React Testing Library.

**Spec:** Settled interactively via `/grill-me` in this session (no separate spec doc; all design constraints captured in Global Constraints below).

## Global Constraints
- **Do NOT run `git commit` or `git push`** during execution unless the user explicitly asks for it.
- **Settings button placement & access:** Remove the `"Pengaturan"` button from the `OrganizationPage` header card and place `"Pengaturan"` inside the bottom-center pill navigator (`Navigasi organisasi`). Render it as a `<button type="button">` (not `role="tab"` so the 4 page tabs stay `4`), visible only when the user has `org.manage` or `role.manage` (or is creator/`ADMIN`). Clicking opens `OrganizationSettingsModal` without changing `activeTab`.
- **Settings popup tabs & `General` tab behavior:** Top tab navigator inside `OrganizationSettingsModal` has `General` (left, requires `org.manage` or Admin) and `Role` (right, requires `role.manage` or Admin). In `General`: photo (`Tambah foto` / `Ubah foto` / `Hapus`, max 5 MB, `fileToAvatarDataUrl`), name (`maxLength={60}`), and description (`maxLength={500}`) are saved together via a single `Simpan` button (`PATCH /organizations/:id`, calling `notifyOrganizationsChanged()`); `"Hapus organisasi"` in `Zona berbahaya` opens `ConfirmModal`, deletes permanently via `DELETE /organizations/:id` (creator/`ADMIN` only), cleans up local sidebar trash/hidden state, emits `notifyOrganizationsChanged()`, and navigates to `/notes`.
- **Default roles & RBAC:** Every organization gets 3 seeded default roles:
  1. `Admin` (`system: 'ADMIN'`, all 6 permissions, locked: cannot edit permissions, rename, or delete)
  2. `Asisten` (`system: null`, permissions `['proposal.create', 'task.send', 'team.manage', 'member.manage']` — editable, renamable, deletable)
  3. `Member` (`system: null`, permissions `[]` view-only — editable, renamable, deletable)
  - Six permission keys (`ORG_PERMISSIONS`): `'proposal.create' | 'task.send' | 'team.manage' | 'member.manage' | 'org.manage' | 'role.manage'`.
  - Deleting `Asisten`, `Member`, or any custom role that has assigned members must require selecting a `targetRoleId` replacement role and migrate members in a transaction.
- **Member role dropdown (`Anggota` tab):** Users with `role.manage` (or Admin) see an enabled `<select>` role dropdown for every member row EXCEPT `org.createdById` and `user.id` (self); locked rows and users without `role.manage` see a static role badge instead. Changing the dropdown immediately calls `PATCH /organizations/:id/members/:userId` and updates state + sidebar/page sync.
- **Verification commands:** From `perrific-backend`, run `npx tsx --test src/lib/*.test.ts` and `npx eslint` on changed files; from `perrific-frontend`, run `npm test`, `npm run typecheck`, and `npm run build`.

## Review Focus
1. **Deleting `Member` or `Asisten` before inviting new members:** `addMember` must resolve the default role gracefully (`'Member'` -> lowest-permission non-ADMIN role -> `'Admin'`) so inviting new members never fails after an admin renames or deletes `Member`.
2. **Last-admin / creator lockout protection:** `setOrgMemberRole` and `removeMember` must reject mutating `org.createdById` and `setOrgMemberRole` must reject changing `req.userId` (self), preventing accidental self-lockout.
3. **Legacy organizations and raw test fixtures without `roleId`:** `OrganizationMember.roleId` must be nullable in Prisma with lazy backfill in `ensureOrgMemberRole` so existing organizations created before migration or in tests via raw `prisma.organization.create` get default roles and permissions automatically.
4. **Sidebar & page sync after General or Role updates:** Updating name/photo/description from `OrganizationSettingsModal`, deleting an organization from `General`, or updating a member's role must call `notifyOrganizationsChanged()` so `AppLayout` sidebar reflects changes immediately without reload.
5. **Non-admin / view-only `Member` UI & API parity:** A default `Member` (`permissions: []`) must not see `"Usulkan Project"`, `"Kirim Task"`, `"+ Hubungkan Tim"`, `"Tambah Anggota"`, `"Pengaturan"`, or role dropdowns in UI AND must receive `403` if calling those backend endpoints directly.

---

### Task 1: Prisma Schema & Migration for `OrganizationRole` and `OrganizationMember.roleId`

**Files:**
- Modify: `perrific-backend/prisma/schema.prisma:617-648`
- Create: `perrific-backend/prisma/migrations/20261202190000_organization_roles/migration.sql`

**Interfaces:**
- Produces Prisma models `OrganizationRole` (`id`, `organizationId`, `name`, `system`, `permissions`, `createdAt`) and `OrganizationMember.roleId` (`String?`) + `OrganizationMember.orgRole` (`OrganizationRole?`).

- [ ] **Step 1: Add `OrganizationRole` model and `OrganizationMember.roleId` in `perrific-backend/prisma/schema.prisma`**

Update `Organization` to include `roles OrganizationRole[]`, add `roleId String?` and `orgRole OrganizationRole? @relation(fields: [roleId], references: [id], onDelete: SetNull)` + `@@index([organizationId])` on `OrganizationMember`, and add `model OrganizationRole`:

```prisma
model Organization {
  // existing fields...
  roles            OrganizationRole[]
  // existing relations...
}

model OrganizationRole {
  id             String   @id @default(uuid())
  organizationId String
  name           String
  system         String?  // 'ADMIN' | null (Asisten, Member, and custom roles use null so they are editable/deletable)
  permissions    String[] @default([])
  createdAt      DateTime @default(now())

  organization Organization         @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  members      OrganizationMember[]

  @@unique([organizationId, name])
  @@map("organization_roles")
}
```

- [ ] **Step 2: Write SQL migration in `perrific-backend/prisma/migrations/20261202190000_organization_roles/migration.sql`**

Create `organization_roles`, add `"roleId" TEXT` + FK (`ON DELETE SET NULL`) + index on `"organization_members"`, backfill `Admin`, `Asisten`, and `Member` rows for every existing organization, and backfill `"roleId"` on existing `"organization_members"` (`ADMIN` -> `Admin`, `MEMBER` -> `Member`).

- [ ] **Step 3: Apply migration and regenerate Prisma client**

Run from `perrific-backend`:
```powershell
npx prisma migrate deploy; npx prisma generate
```
Expected: Migration applies cleanly and Prisma Client generates with `OrganizationRole` and `OrganizationMember.roleId`.

---

### Task 2: Organization Permissions Helper (`orgPermissions.ts`) & RBAC + Role Endpoints

**Files:**
- Create: `perrific-backend/src/lib/orgPermissions.ts`
- Modify: `perrific-backend/src/controllers/organizationController.ts`
- Modify: `perrific-backend/src/routes/organization.routes.ts`
- Test: `perrific-backend/src/lib/organizationRoles.test.ts`

**Interfaces:**
- Produces in `perrific-backend/src/lib/orgPermissions.ts`:
  - `ORG_PERMISSIONS = ['proposal.create', 'task.send', 'team.manage', 'member.manage', 'org.manage', 'role.manage'] as const`
  - `export type OrgPermissionKey = (typeof ORG_PERMISSIONS)[number]`
  - `export async function createDefaultOrgRoles(organizationId: string, db?: Prisma.TransactionClient | typeof prisma): Promise<void>`
  - `export async function resolveDefaultMemberRoleId(organizationId: string, db?: Prisma.TransactionClient | typeof prisma): Promise<string | null>`
  - `export async function ensureOrgMemberRole(organizationId: string, userId: string): Promise<OrganizationMemberWithRole | null>`
  - `export async function canOrg(userId: string | undefined, orgId: string, perm: OrgPermissionKey): Promise<boolean>`
- Produces routes in `perrific-backend/src/routes/organization.routes.ts`:
  - `GET /:id/roles`, `POST /:id/roles`, `PATCH /:id/roles/:roleId`, `DELETE /:id/roles/:roleId`, `PATCH /:id/members/:userId`
- Produces controller handlers in `perrific-backend/src/controllers/organizationController.ts`:
  - `listOrgRoles`, `createOrgRole`, `updateOrgRole`, `deleteOrgRole`, `setOrgMemberRole`

- [ ] **Step 1: Write failing tests in `perrific-backend/src/lib/organizationRoles.test.ts`**

Cover all 5 Review Focus behaviors + CRUD endpoints:
```ts
test('createOrganization seeds Admin, Asisten, and Member roles and assigns creator to Admin', async () => {
  // verify roles: Admin (6 perms, system='ADMIN'), Asisten (4 perms, system=null), Member (0 perms, system=null)
  // verify creator member has roleId pointing to Admin
});

test('permissions enforce view-only Member (403 on propose/sendTask/connectTeam/addMember/update/roles) and Asisten (allowed except org.manage & role.manage)', async () => {
  // Member gets 403 on proposeProject, sendTaskToProject, connectTeam, addMember, updateOrganization, createOrgRole
  // Asisten succeeds on connectTeam, proposeProject, addMember, and gets 403 on updateOrganization, createOrgRole, deleteOrganization
  // Custom role with org.manage succeeds on updateOrganization; custom role with role.manage succeeds on setOrgMemberRole
});

test('Admin can edit permissions/rename/delete Asisten and Member (with targetRoleId migration) while Admin role stays locked', async () => {
  // PATCH updateOrgRole on Admin -> 422
  // DELETE deleteOrgRole on Admin -> 422
  // PATCH updateOrgRole on Member -> toggles proposal.create on
  // DELETE deleteOrgRole on Asisten with assigned member without targetRoleId -> 422; with targetRoleId -> 200 movedCount=1
  // addMember after Member role is deleted falls back to lowest-permission non-ADMIN role
});

test('setOrgMemberRole updates roleId and syncs TeamRole, while protecting creator and self', async () => {
  // PATCH setOrgMemberRole on creator -> 400
  // PATCH setOrgMemberRole on self -> 400
  // PATCH setOrgMemberRole to Admin -> sets role='ADMIN', to custom/Asisten/Member -> sets role='MEMBER'
});
```

- [ ] **Step 2: Run test to verify it fails**

Run from `perrific-backend`:
```powershell
npx tsx --test src/lib/organizationRoles.test.ts
```
Expected: FAIL because `orgPermissions.ts` and new controller functions do not exist yet.

- [ ] **Step 3: Implement `perrific-backend/src/lib/orgPermissions.ts`**

Implement `ORG_PERMISSIONS`, `createDefaultOrgRoles` (seeding `Admin`, `Asisten`, `Member`), `resolveDefaultMemberRoleId` (looks for `'Member'` -> creates defaults if zero roles exist -> lowest-permission non-ADMIN role -> `'ADMIN'` role), `ensureOrgMemberRole` (lazy backfill for existing memberships/orgs), and `canOrg` (true for `org.createdById === userId`, `membership.role === 'ADMIN'`, `orgRole?.system === 'ADMIN'`, or `orgRole?.permissions.includes(perm)`).

- [ ] **Step 4: Update `perrific-backend/src/controllers/organizationController.ts` and `perrific-backend/src/routes/organization.routes.ts`**

- Update `createOrganization` to seed default roles and link creator's `OrganizationMember.roleId` to `Admin` inside `prisma.$transaction`.
- Update `listMyOrganizations` and `getOrganization` to call `ensureOrgMemberRole` (or backfill org roles), include `orgRole` (`{ id, name, system, permissions }`) on `members`, and return `roles` (`_count.members` + `orderBy: { createdAt: 'asc' }`) in `getOrganization`.
- Update `addMember` to assign `roleId: await resolveDefaultMemberRoleId(id)` and require `canOrg(req.userId, id, 'member.manage')`.
- Update `removeMember` to allow `canOrg(req.userId, id, 'member.manage')` or self-leave (`req.userId === userId`) while protecting `org.createdById`.
- Update `updateOrganization` (`org.manage`), `connectTeam` (`team.manage`), `disconnectTeam` (`team.manage`), `proposeProject` (`proposal.create`), and `sendTaskToProject` (`task.send`) to enforce `canOrg(...)`. Keep `deleteOrganization` restricted to `org.createdById === req.userId || membership.role === 'ADMIN' || membership.orgRole?.system === 'ADMIN'`.
- Implement `listOrgRoles`, `createOrgRole`, `updateOrgRole`, `deleteOrgRole`, and `setOrgMemberRole` and wire them in `organization.routes.ts`.

- [ ] **Step 5: Run backend tests and lint**

Run from `perrific-backend`:
```powershell
npx tsx --test src/lib/organizationRoles.test.ts src/lib/organizationAddMember.test.ts src/lib/organizationSendTask.test.ts src/lib/organizationUpdate.test.ts src/lib/organizationWorkflow.test.ts
npx eslint src/lib/orgPermissions.ts src/controllers/organizationController.ts src/routes/organization.routes.ts src/lib/organizationRoles.test.ts
```
Expected: All tests PASS and ESLint exits 0.

---

### Task 3: Frontend Types & Organization API (`types/index.ts`, `api/organizations.ts`)

**Files:**
- Modify: `perrific-frontend/src/types/index.ts:355-416`
- Modify: `perrific-frontend/src/api/organizations.ts`

**Interfaces:**
- Produces in `perrific-frontend/src/types/index.ts`:
  - `export type OrganizationPermissionKey = 'proposal.create' | 'task.send' | 'team.manage' | 'member.manage' | 'org.manage' | 'role.manage'`
  - `export const ORG_PERMISSION_META: { key: OrganizationPermissionKey; label: string; desc: string }[]`
  - `export interface OrganizationRole { id: string; organizationId: string; name: string; system: string | null; permissions: OrganizationPermissionKey[]; createdAt: string; _count?: { members: number }; }`
  - `OrganizationMember` gains `roleId?: string | null; orgRole?: Pick<OrganizationRole, 'id' | 'name' | 'system' | 'permissions'> | null;`
  - `Organization` gains `roles?: OrganizationRole[];`
- Produces in `perrific-frontend/src/api/organizations.ts`:
  - `listRoles(id: string): Promise<OrganizationRole[]>`
  - `createRole(id: string, body: { name: string; permissions?: string[] }): Promise<OrganizationRole>`
  - `updateRole(id: string, roleId: string, body: { name?: string; permissions?: string[] }): Promise<OrganizationRole>`
  - `deleteRole(id: string, roleId: string, targetRoleId?: string): Promise<{ id: string; movedCount: number }>`
  - `setMemberRole(id: string, userId: string, roleId: string): Promise<OrganizationMember>`

- [ ] **Step 1: Add `OrganizationRole`, `OrganizationPermissionKey`, and `ORG_PERMISSION_META` to `perrific-frontend/src/types/index.ts`**
- [ ] **Step 2: Add role CRUD and `setMemberRole` methods to `perrific-frontend/src/api/organizations.ts`**
- [ ] **Step 3: Run frontend typecheck**

Run from `perrific-frontend`:
```powershell
npm run typecheck
```
Expected: `tsc --noEmit` exits 0.

---

### Task 4: `OrganizationSettingsModal` (`General` + `Role` Tabs) & `OrganizationRoleTab`

**Files:**
- Create: `perrific-frontend/src/components/organization/OrganizationSettingsModal.tsx`
- Create: `perrific-frontend/src/components/organization/OrganizationRoleTab.tsx`
- Delete: `perrific-frontend/src/components/organization/EditOrganizationModal.tsx`
- Test: `perrific-frontend/src/components/organization/OrganizationSettingsModal.test.tsx`

**Interfaces:**
- Produces `OrganizationRoleTab({ organizationId, onRolesChanged }: { organizationId: string; onRolesChanged?: () => void })`
- Produces `OrganizationSettingsModal({ org, canManageOrg, canManageRole, canDeleteOrg, onClose, onUpdated, onDeleted }: { org: Organization; canManageOrg: boolean; canManageRole: boolean; canDeleteOrg: boolean; onClose: () => void; onUpdated: (org: Organization) => void; onDeleted: (orgId: string) => void; })`

- [ ] **Step 1: Write failing tests in `perrific-frontend/src/components/organization/OrganizationSettingsModal.test.tsx`**

Test:
- Renders top segmented tabs `General` (left) and `Role` (right), defaulting to `General` (or `Role` when `canManageOrg === false && canManageRole === true`).
- `General` tab updates photo (`fileToAvatarDataUrl` or `Hapus` -> `null`), name, and description (`null` when cleared) together via `Simpan` -> `organizationApi.update(...)`.
- `Zona berbahaya` -> `Hapus organisasi` opens `ConfirmModal` and calls `organizationApi.remove(org.id)` -> `onDeleted(org.id)` (hidden if `!canDeleteOrg`).
- Switching to `Role` tab loads `organizationApi.listRoles` and `org` roles, keeps `Admin` locked (`disabled` checkboxes, no rename/delete), allows toggling permission checkboxes and renaming `Asisten`/`Member`/custom roles via `organizationApi.updateRole`, creates new roles via `organizationApi.createRole`, and deletes roles (`ConfirmModal` when unused, replacement-role picker modal when assigned members > 0 calling `organizationApi.deleteRole(orgId, roleId, targetRoleId)`).

- [ ] **Step 2: Run test to verify it fails**

Run from `perrific-frontend`:
```powershell
npx vitest run src/components/organization/OrganizationSettingsModal.test.tsx
```
Expected: FAIL because components do not exist yet.

- [ ] **Step 3: Implement `OrganizationRoleTab.tsx` and `OrganizationSettingsModal.tsx`, and remove `EditOrganizationModal.tsx`**

Keep components modular:
- `OrganizationRoleTab.tsx` mirrors `RoleTab.tsx` UX (`ChevronDown` collapsible permission cards, `BAWAAN` badge on `system === 'ADMIN'`, inline rename on non-ADMIN roles, `ORG_PERMISSION_META` checkboxes, add role form, `ConfirmModal` + replacement-role modal on delete) without the inline member list (since member role assignment lives in the `Anggota` page tab).
- `OrganizationSettingsModal.tsx` uses `ModalShell` (`maxWidthClass="max-w-2xl"`), top tab navigator (`General` & `Role`), `General` form (`SettingsBlock` for photo, name, description, `Simpan`, and `Zona berbahaya` + `ConfirmModal` for delete), and mounts `OrganizationRoleTab` when `tab === 'role'`.

- [ ] **Step 4: Run tests to verify they pass**

Run from `perrific-frontend`:
```powershell
npx vitest run src/components/organization/OrganizationSettingsModal.test.tsx
```
Expected: PASS.

---

### Task 5: `OrganizationPage.tsx` Pill Navigator Settings, Permission Gating, Member Role Dropdown & `AppLayout.tsx` Sync

**Files:**
- Modify: `perrific-frontend/src/pages/OrganizationPage.tsx`
- Modify: `perrific-frontend/src/components/layout/AppLayout.tsx`
- Modify: `perrific-frontend/src/pages/OrganizationPage.test.tsx`
- Modify: `perrific-frontend/src/components/layout/AppLayoutCtxMenu.test.tsx`

**Interfaces:**
- `OrganizationPage` consumes `OrganizationSettingsModal` and `organizationApi.setMemberRole`.
- `AppLayout.tsx` updates `canManageOrgInfo` to check `org.createdById === user?.id || m.role === 'ADMIN' || m.orgRole?.system === 'ADMIN' || m.orgRole?.permissions.includes('org.manage')` for sidebar rename/edit description/avatar, keeping `Hapus organisasi` restricted to creator/Admin (`system === 'ADMIN' || role === 'ADMIN'`).

- [ ] **Step 1: Update & add failing tests in `perrific-frontend/src/pages/OrganizationPage.test.tsx` and `AppLayoutCtxMenu.test.tsx`**

In `OrganizationPage.test.tsx`:
- Update the existing profile-edit test (`allows editing organization profile...`) to open `Pengaturan` from the **bottom pill navigator** (`within(tablist).getByRole('button', { name: /Pengaturan/i })`), assert `"Pengaturan"` is NOT in the header card, and test `OrganizationSettingsModal` `General` + `Role` navigation + permanent delete redirect.
- Add test: in `Anggota` tab, admin/role-manager sees `<select aria-label="Role Member Purrific">` dropdown, changing it calls `organizationApi.setMemberRole('org-1', 'u2', targetRoleId)`, while `createdById` and `user.id` remain static badges.
- Add test: default view-only `Member` (with `orgRole.permissions = []`) does NOT see `"Usulkan Project"`, `"Kirim Task"`, `"+ Hubungkan Tim"`, `"Tambah Anggota"`, `"Pengaturan"`, or role dropdowns, whereas `Asisten` sees `"Usulkan Project"`, `"Kirim Task"`, `"+ Hubungkan Tim"`, `"Tambah Anggota"` but NOT `"Pengaturan"` or role dropdowns.
- In `AppLayoutCtxMenu.test.tsx`: add test confirming a custom role with `org.manage` sees `Ubah nama` / `Edit deskripsi` / `Ganti gambar` in the sidebar context menu while `Hapus organisasi` stays hidden unless Admin/creator.

- [ ] **Step 2: Run tests to verify they fail**

Run from `perrific-frontend`:
```powershell
npx vitest run src/pages/OrganizationPage.test.tsx src/components/layout/AppLayoutCtxMenu.test.tsx
```
Expected: FAIL on moved `Pengaturan` button, dropdown, and role-permission gating.

- [ ] **Step 3: Implement changes in `OrganizationPage.tsx` and `AppLayout.tsx`**

In `OrganizationPage.tsx`:
- Compute permission helper `hasPerm(perm)` from current user's membership (`org.createdById === user?.id || myMember?.role === 'ADMIN' || myMember?.orgRole?.system === 'ADMIN' || myMember?.orgRole?.permissions.includes(perm)`).
- Move `"Pengaturan"` button from header card into the bottom-center pill navigator (`role="button"`, gated by `canManageOrg || canManageRole`), keeping the 4 `role="tab"` items intact.
- Replace `EditOrganizationModal` with `OrganizationSettingsModal`; on delete, clean up local trash (`restoreTrash('org', orgId)`), hidden org (`showOrg(orgId)` if used), call `notifyOrganizationsChanged()`, and `navigate('/notes')`.
- Gate `Usulkan Project` (`proposal.create`), `Kirim Task` (`task.send`), `+ Hubungkan Tim` / disconnect (`team.manage`), `+ Tambah Anggota` / remove (`member.manage`).
- In `Anggota` tab, render `<select>` dropdown for members when `hasPerm('role.manage') && m.userId !== org.createdById && m.userId !== user?.id`, calling `organizationApi.setMemberRole`, and include `m.orgRole?.name` in `memberSearch`.
- Update `AppLayout.tsx` `canManageOrgInfo` to check `org.manage` permission while keeping `isOrgAdmin` for `Hapus organisasi`.

- [ ] **Step 4: Run full frontend and backend test suites + typecheck/build**

Run from `perrific-backend`:
```powershell
npx tsx --test src/lib/*.test.ts
```
Run from `perrific-frontend`:
```powershell
npm run typecheck; npm test; npm run build
```
Expected: All backend tests pass, frontend `typecheck`, `vitest run`, and `build` pass with 0 failures.
