export interface User {
  id: string;
  email: string;
  name: string;
  username?: string | null;
  avatarUrl?: string | null;
  hasPassword?: boolean;
  createdAt?: string;
}

export type NoteKind = 'NOTE' | 'DAILY' | 'TABLE';

export interface Note {
  id: string;
  userId: string;
  kind: NoteKind;
  parentId: string | null;
  title: string;
  content: string;
  coverUrl: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type TableColumnType =
  | 'TEXT'
  | 'NUMBER'
  | 'SELECT'
  | 'DATE'
  | 'CHECKBOX'
  | 'STATUS'
  | 'PERSON'
  | 'FILES'
  | 'URL'
  | 'PHONE'
  | 'EMAIL'
  | 'CATEGORY'
  | 'START_TIME'
  | 'END_TIME';
export interface TableColumn { id: string; name: string; type: TableColumnType; icon?: string | null; options: string[]; order: number; }
export interface TableRow { id: string; noteId: string | null; values: Record<string, unknown>; order: number; }
export interface TableData { id: string; noteId: string; note: Note; columns: TableColumn[]; rows: TableRow[]; }

export type TeamRole = 'ADMIN' | 'MEMBER';

export interface Team {
  id: string;
  name: string;
  description?: string | null;
  avatarUrl?: string | null;
  inviteCode?: string | null;
  inviteToken?: string | null;
  inviteExpiresAt?: string | null;
  canManageInvite?: boolean;
  members?: TeamMember[];
  projects?: (Project & { columns?: Pick<BoardColumn, 'id' | 'name' | 'color' | 'order'>[] })[];
}

export interface TeamMember {
  id: string;
  userId: string;
  teamId: string;
  role: TeamRole;
  user?: User;
}

export type JoinRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface JoinRequest {
  id: string;
  teamId: string;
  userId: string;
  status: JoinRequestStatus;
  createdAt: string;
  decidedAt?: string | null;
  decidedById?: string | null;
  user?: User;
  team?: Pick<Team, 'id' | 'name'>;
}

export type PendingTask = Task & {
  project: Pick<Project, 'id' | 'name'>;
};

export type AssignedTeamTask = Task & {
  project?: {
    id: string;
    name: string;
    team?: { id: string; name: string };
  };
  dailyActivities?: { id: string; date: string; startTime?: string | null; endTime?: string | null; allDay?: boolean; calendarConnectionId?: string | null; googleEventId?: string | null }[];
};

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface BoardColumn {
  id: string;
  projectId: string;
  name: string;
  color: string;
  order: number;
  createdAt: string;
}

export type PermissionKey =
  | 'task.create'
  | 'task.move'
  | 'task.delete'
  | 'task.approve'
  | 'member.approve'
  | 'column.manage'
  | 'invite.manage'
  | 'project.manage'
  | 'role.manage';

export const PERMISSION_META: { key: PermissionKey; label: string; desc: string }[] = [
  { key: 'task.create', label: 'Buat task', desc: 'Membuat task/usulan baru' },
  { key: 'task.move', label: 'Pindah task', desc: 'Menggeser card antar kolom' },
  { key: 'task.delete', label: 'Hapus task', desc: 'Menghapus task' },
  { key: 'task.approve', label: 'Setujui task', desc: 'Menyetujui/menolak usulan task' },
  { key: 'member.approve', label: 'Setujui anggota', desc: 'Menerima/menolak permintaan bergabung' },
  { key: 'column.manage', label: 'Kelola kolom', desc: 'Tambah/ubah/hapus kolom board' },
  { key: 'invite.manage', label: 'Kelola invite', desc: 'Atur link, expiry, link baru' },
  { key: 'project.manage', label: 'Atur project', desc: 'Ubah nama, deskripsi, status, hapus' },
  { key: 'role.manage', label: 'Kelola role', desc: 'Atur role dan jabatan anggota' },
];

export interface ProjectRole {
  id: string;
  projectId: string;
  name: string;
  system: string | null;
  permissions: PermissionKey[];
  createdAt: string;
  _count?: { members: number };
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  roleId: string;
  createdAt: string;
  user: User;
  role: ProjectRole;
}

export interface Task {
  id: string;
  projectId: string;
  columnId: string;
  column: Pick<BoardColumn, 'id' | 'name' | 'order'>;
  number: number;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  approval: ApprovalStatus;
  dueDate?: string | null;
  order: number;
  assignees: Pick<User, 'id' | 'name' | 'avatarUrl'>[];
  watchers?: Pick<User, 'id' | 'name' | 'avatarUrl'>[];
  createdById?: string | null;
  createdBy?: Pick<User, 'id' | 'name' | 'avatarUrl'> | null;
  comments?: Comment[];
  attachments?: Attachment[];
  dailyActivities?: { id: string; date: string; startTime?: string | null; endTime?: string | null; allDay?: boolean; calendarConnectionId?: string | null; googleEventId?: string | null }[];
  project?: Pick<Project, 'id' | 'name'> & { team?: Pick<Team, 'id' | 'name'> };
  organizationId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  teamId: string;
  name: string;
  description?: string | null;
  avatarUrl?: string | null;
  status: 'ACTIVE' | 'ARCHIVED';
}

export type ActivityType = 'TASK' | 'BREAKDOWN' | 'CUSTOM';
export type ActivityStatus = 'PENDING' | 'COMPLETED' | 'SKIPPED';

export interface ChecklistItem {
  id: string;
  activityId: string;
  text: string;
  completed: boolean;
  order: number;
  createdAt: string;
}

export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
export type RecurrenceEndType = 'NEVER' | 'ON_DATE' | 'AFTER';

export interface RecurrenceConfig {
  freq?: RecurrenceFrequency;
  interval?: number;
  byDays?: number[]; // 0=Minggu .. 6=Sabtu
  weekStartsOn?: number; // Fase minggu dari aturan Google Calendar
  byMonthDay?: number; // 1..31
  byWeekOfMonth?: {
    week: number; // 1..4 atau -1 (terakhir)
    dayOfWeek: number; // 0..6
  };
  endType?: RecurrenceEndType;
  untilDate?: string | null; // YYYY-MM-DD
  count?: number | null;
  excludeDates?: string[]; // YYYY-MM-DD daftar tanggal kejadian yang dikecualikan
  isException?: boolean; // Menandakan instance hasil penyesuaian jadwal (exception) dari kegiatan berulang
  masterActivityId?: string; // ID kegiatan master sumber perulangan
}

export type RecurrenceEditScope = 'THIS_EVENT' | 'THIS_AND_FOLLOWING' | 'ALL_EVENTS';

export interface DailyActivity {
  id: string;
  userId: string;
  taskId?: string | null;
  title: string;
  description?: string | null;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  allDay?: boolean;
  type: ActivityType;
  status: ActivityStatus;
  icon?: string | null;
  order: number;
  checklistItems: ChecklistItem[];
  task?: Pick<Task, 'id' | 'title' | 'priority' | 'dueDate'> | null;
  customValues?: Record<string, string | number | boolean> | null;
  recurrence?: RecurrenceConfig | null;
  googleEventId?: string | null;
  calendarConnectionId?: string | null;
  color?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface GoogleCalendarStatus {
  connectionId?: string | null;
  connected: boolean;
  email?: string | null;
  name?: string | null;
  avatarUrl?: string | null;
  syncedAt?: string | null;
}

export interface GoogleCalendarEvent {
  id: string;
  title: string;
  description?: string | null;
  location?: string | null;
  htmlLink?: string | null;
  start?: string;
  end?: string;
  allDay?: boolean;
  colorId?: string | null;
  recurringEventId?: string | null;
}

export type DailyColumnType =
  | 'TEXT'
  | 'NUMBER'
  | 'DATE'
  | 'SELECT'
  | 'CHECKBOX'
  | 'STATUS'
  | 'PERSON'
  | 'FILES'
  | 'URL'
  | 'PHONE'
  | 'EMAIL'
  | 'CATEGORY'
  | 'START_TIME'
  | 'END_TIME';

export interface DailyColumn {
  id: string;
  userId: string;
  name: string;
  type: DailyColumnType;
  icon?: string | null;
  options?: string[] | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'TASK_ASSIGNED'
  | 'TASK_UPDATED'
  | 'DEADLINE_APPROACHING'
  | 'TASK_OVERDUE'
  | 'ACTIVITY_REMINDER'
  | 'TEAM_INVITE'
  | 'SYSTEM';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string | null;
  read: boolean;
  readonly relatedTaskId?: string | null;
  createdAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
}

export interface Attachment {
  id: string;
  taskId: string;
  filename: string;
  mimeType: string;
  size: number;
  dataUrl: string;
  description?: string | null;
  createdAt: string;
}

export type TaskActivityKind = 'MOVED' | 'ASSIGNED' | 'UNASSIGNED' | 'ATTACHMENT_ADDED';

export interface TaskActivityMeta {
  filename?: string;
  mimeType?: string;
  size?: number;
  attachmentId?: string;
}

export interface TaskActivity {
  id: string;
  taskId: string;
  actorId: string;
  kind: TaskActivityKind;
  fromColumn?: string | null;
  toColumn?: string | null;
  targetUserId?: string | null;
  meta?: TaskActivityMeta | null;
  createdAt: string;
  actor?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  targetUser?: Pick<User, 'id' | 'name' | 'avatarUrl'> | null;
}

export type OrganizationPermissionKey =
  | 'proposal.create'
  | 'task.send'
  | 'team.manage'
  | 'member.manage'
  | 'org.manage'
  | 'role.manage';

export const ORG_PERMISSION_META: { key: OrganizationPermissionKey; label: string; desc: string }[] = [
  { key: 'proposal.create', label: 'Usulkan project', desc: 'Mengusulkan project baru ke tim terhubung' },
  { key: 'task.send', label: 'Kirim task', desc: 'Mengirim task ke project tim terhubung' },
  { key: 'team.manage', label: 'Kelola tim', desc: 'Menghubungkan & memutuskan tim terhubung' },
  { key: 'member.manage', label: 'Kelola anggota', desc: 'Menambah & mengeluarkan anggota organisasi' },
  { key: 'org.manage', label: 'Atur organisasi', desc: 'Mengubah foto, nama, dan deskripsi organisasi' },
  { key: 'role.manage', label: 'Kelola role', desc: 'Mengatur role dan jabatan anggota' },
];

export interface OrganizationRole {
  id: string;
  organizationId: string;
  name: string;
  system: string | null;
  permissions: OrganizationPermissionKey[];
  createdAt: string;
  _count?: { members: number };
}

export interface Organization {
  id: string;
  name: string;
  description?: string | null;
  avatarUrl?: string | null;
  createdById: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  members?: OrganizationMember[];
  roles?: OrganizationRole[];
  connectedTeams?: OrganizationTeam[];
  projectProposals?: ProjectProposal[];
  tasks?: Task[];
  _count?: {
    projectProposals: number;
    tasks: number;
  };
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: TeamRole;
  roleId?: string | null;
  orgRole?: Pick<OrganizationRole, 'id' | 'name' | 'system' | 'permissions'> | null;
  joinedAt: string;
  user?: User;
}

export interface OrganizationTeam {
  id: string;
  organizationId: string;
  teamId: string;
  createdAt: string;
  team: Team & {
    projects?: (Project & { columns?: Pick<BoardColumn, 'id' | 'name' | 'color' | 'order'>[] })[];
    members?: TeamMember[];
  };
}

export interface ProjectProposal {
  id: string;
  organizationId: string;
  teamId: string;
  createdById: string;
  name: string;
  description?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string | null;
  approvedProjectId?: string | null;
  decidedById?: string | null;
  decidedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  organization?: Pick<Organization, 'id' | 'name' | 'avatarUrl'>;
  team?: Pick<Team, 'id' | 'name' | 'avatarUrl'>;
  createdBy?: Pick<User, 'id' | 'name' | 'email' | 'avatarUrl'>;
  decidedBy?: Pick<User, 'id' | 'name'>;
  approvedProject?: Pick<Project, 'id' | 'name'>;
}

