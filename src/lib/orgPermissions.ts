import type { Organization, OrganizationMember, OrganizationPermissionKey } from '@/types';

/** Memeriksa apakah pengguna memiliki izin organisasi tertentu (setara canOrg di backend). */
export function hasOrgPerm(
  org: Organization | null | undefined,
  userId: string | undefined,
  perm: OrganizationPermissionKey,
): boolean {
  if (!org || !userId) return false;
  if (org.createdById === userId) return true;
  const member = org.members?.find((m) => m.userId === userId);
  if (!member) return false;
  if (member.orgRole?.system === 'ADMIN') return true;
  if (!member.orgRole && member.role === 'ADMIN') return true;
  return Boolean(member.orgRole?.permissions?.includes(perm));
}

/** Memeriksa apakah pengguna adalah pembuat atau Admin sistem organisasi (setara deleteOrganization). */
export function isOrgCreatorOrSystemAdmin(
  org: Organization | null | undefined,
  userId: string | undefined,
): boolean {
  if (!org || !userId) return false;
  if (org.createdById === userId) return true;
  const member = org.members?.find((m) => m.userId === userId);
  return Boolean(member && (member.role === 'ADMIN' || member.orgRole?.system === 'ADMIN'));
}

/** Label role tampilan untuk satu baris anggota organisasi. */
export function getOrgMemberRoleLabel(m: Pick<OrganizationMember, 'role' | 'orgRole'>): string {
  return m.orgRole?.name ?? (m.role === 'ADMIN' ? 'Admin' : 'Member');
}
