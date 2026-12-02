import { describe, it, expect } from 'vitest';
import {
  getOrgMemberRoleLabel,
  hasOrgPerm,
  isOrgCreatorOrSystemAdmin,
} from './orgPermissions';
import type { Organization, OrganizationMember, OrganizationPermissionKey } from '@/types';

const ALL_PERMS: OrganizationPermissionKey[] = [
  'proposal.create',
  'task.send',
  'team.manage',
  'member.manage',
  'org.manage',
  'role.manage',
];

function makeMember(overrides: Partial<OrganizationMember> = {}): OrganizationMember {
  return {
    id: 'm-1',
    organizationId: 'org-1',
    userId: 'u-1',
    role: 'MEMBER',
    joinedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

function makeOrg(overrides: Partial<Organization> = {}): Organization {
  return {
    id: 'org-1',
    name: 'Org Test',
    description: null,
    createdById: 'u-creator',
    order: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    members: [],
    ...overrides,
  };
}

describe('orgPermissions', () => {
  describe('hasOrgPerm', () => {
    it('returns false when org or userId is null/undefined or user is not a member', () => {
      const org = makeOrg({ members: [makeMember({ userId: 'u-other', role: 'ADMIN' })] });
      expect(hasOrgPerm(null, 'u-creator', 'org.manage')).toBe(false);
      expect(hasOrgPerm(undefined, 'u-creator', 'org.manage')).toBe(false);
      expect(hasOrgPerm(org, undefined, 'org.manage')).toBe(false);
      expect(hasOrgPerm(org, '', 'org.manage')).toBe(false);
      expect(hasOrgPerm(org, 'u-stranger', 'proposal.create')).toBe(false);
    });

    it('grants all permissions to organization creator even without member entry', () => {
      const org = makeOrg({ createdById: 'u-creator', members: undefined });
      for (const perm of ALL_PERMS) {
        expect(hasOrgPerm(org, 'u-creator', perm)).toBe(true);
      }
    });

    it('grants all permissions when member orgRole.system is ADMIN', () => {
      const org = makeOrg({
        members: [
          makeMember({
            userId: 'u-sysadmin',
            role: 'MEMBER',
            roleId: 'r-admin',
            orgRole: { id: 'r-admin', name: 'Admin', system: 'ADMIN', permissions: [] },
          }),
        ],
      });
      for (const perm of ALL_PERMS) {
        expect(hasOrgPerm(org, 'u-sysadmin', perm)).toBe(true);
      }
    });

    it('uses custom orgRole permissions instead of legacy m.role ADMIN when orgRole is present', () => {
      const org = makeOrg({
        members: [
          makeMember({
            userId: 'u-custom',
            role: 'ADMIN',
            roleId: 'r-custom',
            orgRole: {
              id: 'r-custom',
              name: 'Asisten Terbatas',
              system: null,
              permissions: ['proposal.create', 'task.send'],
            },
          }),
        ],
      });
      expect(hasOrgPerm(org, 'u-custom', 'proposal.create')).toBe(true);
      expect(hasOrgPerm(org, 'u-custom', 'task.send')).toBe(true);
      expect(hasOrgPerm(org, 'u-custom', 'team.manage')).toBe(false);
      expect(hasOrgPerm(org, 'u-custom', 'member.manage')).toBe(false);
      expect(hasOrgPerm(org, 'u-custom', 'org.manage')).toBe(false);
      expect(hasOrgPerm(org, 'u-custom', 'role.manage')).toBe(false);
    });

    it('falls back to legacy m.role when orgRole is absent', () => {
      const org = makeOrg({
        members: [
          makeMember({ userId: 'u-legacy-admin', role: 'ADMIN', orgRole: null }),
          makeMember({ userId: 'u-legacy-member', role: 'MEMBER', orgRole: undefined }),
        ],
      });
      for (const perm of ALL_PERMS) {
        expect(hasOrgPerm(org, 'u-legacy-admin', perm)).toBe(true);
        expect(hasOrgPerm(org, 'u-legacy-member', perm)).toBe(false);
      }
    });
  });

  describe('isOrgCreatorOrSystemAdmin', () => {
    it('handles null/undefined org or userId and non-members', () => {
      const org = makeOrg();
      expect(isOrgCreatorOrSystemAdmin(null, 'u-creator')).toBe(false);
      expect(isOrgCreatorOrSystemAdmin(undefined, 'u-creator')).toBe(false);
      expect(isOrgCreatorOrSystemAdmin(org, undefined)).toBe(false);
      expect(isOrgCreatorOrSystemAdmin(org, 'u-stranger')).toBe(false);
    });

    it('returns true for creator, legacy ADMIN, and system ADMIN orgRole', () => {
      const org = makeOrg({
        createdById: 'u-creator',
        members: [
          makeMember({ userId: 'u-legacy-admin', role: 'ADMIN' }),
          makeMember({
            userId: 'u-sysadmin',
            role: 'MEMBER',
            orgRole: { id: 'r-admin', name: 'Admin', system: 'ADMIN', permissions: [] },
          }),
        ],
      });
      expect(isOrgCreatorOrSystemAdmin(org, 'u-creator')).toBe(true);
      expect(isOrgCreatorOrSystemAdmin(org, 'u-legacy-admin')).toBe(true);
      expect(isOrgCreatorOrSystemAdmin(org, 'u-sysadmin')).toBe(true);
    });

    it('returns false for non-system custom role with org.manage and role.manage', () => {
      const org = makeOrg({
        members: [
          makeMember({
            userId: 'u-manager',
            role: 'MEMBER',
            orgRole: {
              id: 'r-mgr',
              name: 'Co-Manager',
              system: null,
              permissions: ['org.manage', 'role.manage'],
            },
          }),
        ],
      });
      expect(isOrgCreatorOrSystemAdmin(org, 'u-manager')).toBe(false);
    });
  });

  describe('getOrgMemberRoleLabel', () => {
    it('returns custom orgRole name even when legacy role is ADMIN', () => {
      expect(
        getOrgMemberRoleLabel({
          role: 'ADMIN',
          orgRole: { id: 'r-custom', name: 'Sekretaris', system: null, permissions: [] },
        }),
      ).toBe('Sekretaris');
    });

    it('falls back to Admin or Member when orgRole is absent or null', () => {
      expect(getOrgMemberRoleLabel({ role: 'ADMIN' })).toBe('Admin');
      expect(getOrgMemberRoleLabel({ role: 'ADMIN', orgRole: null })).toBe('Admin');
      expect(getOrgMemberRoleLabel({ role: 'MEMBER' })).toBe('Member');
      expect(getOrgMemberRoleLabel({ role: 'MEMBER', orgRole: null })).toBe('Member');
    });
  });
});
