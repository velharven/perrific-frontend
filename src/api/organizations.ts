import { api } from '@/lib/api';
import type { Organization, OrganizationMember, OrganizationRole, OrganizationTeam, ProjectProposal, Task } from '@/types';

export const organizationApi = {
  listMine: () => api.get<{ data: Organization[] }>('/organizations').then((r) => r.data.data),
  create: (body: { name: string; description?: string; teamIds?: string[] }) =>
    api.post<{ data: Organization }>('/organizations', body).then((r) => r.data.data),
  get: (id: string) => api.get<{ data: Organization }>(`/organizations/${id}`).then((r) => r.data.data),
  update: (id: string, body: { name?: string; description?: string | null; avatarUrl?: string | null }) =>
    api.patch<{ data: Organization }>(`/organizations/${id}`, body).then((r) => r.data.data),
  remove: (id: string) => api.delete<{ message: string }>(`/organizations/${id}`).then((r) => r.data),
  connectTeam: (id: string, teamId: string) =>
    api.post<{ data: OrganizationTeam }>(`/organizations/${id}/teams`, { teamId }).then((r) => r.data.data),
  connectTeams: (id: string, teamIds: string[]) =>
    api.post<{ data: OrganizationTeam[] }>(`/organizations/${id}/teams`, { teamIds }).then((r) => r.data.data),
  disconnectTeam: (id: string, teamId: string) =>
    api.delete<{ message: string }>(`/organizations/${id}/teams/${teamId}`).then((r) => r.data),
  addMember: (id: string, identifier: string) =>
    api.post<{ data: OrganizationMember }>(`/organizations/${id}/members`, { identifier }).then((r) => r.data.data),
  removeMember: (id: string, userId: string) =>
    api.delete<{ message: string }>(`/organizations/${id}/members/${userId}`).then((r) => r.data),
  listRoles: (id: string) =>
    api.get<{ data: OrganizationRole[] }>(`/organizations/${id}/roles`).then((r) => r.data.data),
  createRole: (id: string, body: { name: string; permissions?: string[] }) =>
    api.post<{ data: OrganizationRole }>(`/organizations/${id}/roles`, body).then((r) => r.data.data),
  updateRole: (id: string, roleId: string, body: { name?: string; permissions?: string[] }) =>
    api.patch<{ data: OrganizationRole }>(`/organizations/${id}/roles/${roleId}`, body).then((r) => r.data.data),
  deleteRole: (id: string, roleId: string, targetRoleId?: string) =>
    api
      .delete<{ data: { id: string; movedCount: number } }>(`/organizations/${id}/roles/${roleId}`, {
        data: targetRoleId ? { targetRoleId } : {},
      })
      .then((r) => r.data.data),
  setMemberRole: (id: string, userId: string, roleId: string) =>
    api
      .patch<{ data: OrganizationMember }>(`/organizations/${id}/members/${userId}`, { roleId })
      .then((r) => r.data.data),
  proposeProject: (id: string, body: { teamId: string; name: string; description?: string }) =>
    api.post<{ data: ProjectProposal }>(`/organizations/${id}/propose-project`, body).then((r) => r.data.data),
  sendTask: (
    id: string,
    body: {
      projectId: string;
      columnId?: string;
      title: string;
      description?: string;
      priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
      dueDate?: string;
      assigneeIds?: string[];
    },
  ) => api.post<{ data: Task }>(`/organizations/${id}/send-task`, body).then((r) => r.data.data),
};
