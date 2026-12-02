import { render, screen, waitFor, fireEvent, cleanup, within, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OrganizationPage from './OrganizationPage';
import { organizationApi } from '@/api/organizations';
import { teamApi } from '@/api/teams';
import { APP_SIDEBAR_EVENT } from '@/components/layout/AppLayout';
import { notifyOrganizationsChanged } from '@/hooks/useNavLabels';
import { showToast } from '@/components/ui/Toast';
import type { OrganizationRole } from '@/types';

const mockUseAuth = vi.fn();
const mockRestoreTrash = vi.fn();
const mockShowOrg = vi.fn();

vi.mock('@/store/auth', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('@/components/ui/Toast', () => ({
  showToast: vi.fn(),
}));

vi.mock('@/hooks/useNavLabels', () => ({
  useTrash: () => ({ items: [], restore: mockRestoreTrash }),
  useHiddenOrgs: () => ({ hidden: [], show: mockShowOrg }),
  ORGANIZATIONS_CHANGED_EVENT: 'organizations-changed',
  notifyOrganizationsChanged: vi.fn(),
}));

vi.mock('@/api/organizations', () => ({
  organizationApi: {
    get: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    connectTeams: vi.fn(),
    disconnectTeam: vi.fn(),
    addMember: vi.fn(),
    removeMember: vi.fn(),
    sendTask: vi.fn(),
    listRoles: vi.fn(),
    createRole: vi.fn(),
    updateRole: vi.fn(),
    deleteRole: vi.fn(),
    setMemberRole: vi.fn(),
  },
}));

vi.mock('@/api/teams', () => ({
  teamApi: {
    listMyTeams: vi.fn().mockResolvedValue([]),
  },
}));

const mockOrgData = {
  id: 'org-1',
  name: 'Org Testing',
  description: 'Deskripsi uji organisasi',
  createdById: 'u1',
  order: 0,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  members: [
    {
      id: 'm1',
      organizationId: 'org-1',
      userId: 'u1',
      role: 'ADMIN' as const,
      joinedAt: '2026-01-01',
      user: { id: 'u1', name: 'Admin Purrific', username: 'admin.purrific', email: 'admin@purrific.test' },
    },
    {
      id: 'm2',
      organizationId: 'org-1',
      userId: 'u2',
      role: 'MEMBER' as const,
      joinedAt: '2026-01-01',
      user: { id: 'u2', name: 'Member Purrific', username: 'member.purrific', email: 'member@purrific.test' },
    },
  ],
  connectedTeams: [
    {
      id: 'ct-1',
      organizationId: 'org-1',
      teamId: 't-1',
      createdAt: '2026-01-01',
      team: {
        id: 't-1',
        name: 'Backend Core Team',
        avatarUrl: null,
        members: [
          {
            id: 'tm-1',
            teamId: 't-1',
            userId: 'u-be',
            role: 'MEMBER' as const,
            user: { id: 'u-be', name: 'Dewi Backend', email: 'dewi@purrific.test', avatarUrl: null },
          },
        ],
        projects: [
          {
            id: 'p1',
            teamId: 't-1',
            name: 'API V2 Gateway',
            status: 'ACTIVE' as const,
            columns: [
              { id: 'col-1', projectId: 'p1', name: 'Backlog', color: '#8A8F98', order: 0, createdAt: '' },
            ],
          },
        ],
      },
    },
  ],
  projectProposals: [
    {
      id: 'prop-1',
      organizationId: 'org-1',
      teamId: 't-1',
      createdById: 'u1',
      name: 'Integrasi AI Service',
      description: 'Layanan kecerdasan buatan terpusat',
      status: 'PENDING' as const,
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
      team: { id: 't-1', name: 'Backend Core Team' },
      createdBy: { id: 'u1', name: 'Admin Purrific', email: 'admin@purrific.test' },
    },
    {
      id: 'prop-2',
      organizationId: 'org-1',
      teamId: 't-1',
      createdById: 'u1',
      name: 'Design System Rework',
      description: 'Penyegaran token desain UI',
      status: 'APPROVED' as const,
      approvedProjectId: 'p1',
      approvedProject: { id: 'p1', name: 'API V2 Gateway' },
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
      team: { id: 't-1', name: 'Backend Core Team' },
      createdBy: { id: 'u1', name: 'Admin Purrific', email: 'admin@purrific.test' },
    },
  ],
  tasks: [
    {
      id: 'task-1',
      projectId: 'p1',
      columnId: 'col-1',
      column: { id: 'col-1', name: 'Backlog', order: 0 },
      number: 1,
      title: 'Setup Prisma Migration',
      description: 'Skema awal tabel organisasi',
      priority: 'HIGH' as const,
      approval: 'PENDING' as const,
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
      order: 0,
      assignees: [],
      project: {
        id: 'p1',
        name: 'API V2 Gateway',
        team: { id: 't-1', name: 'Backend Core Team' },
      },
      createdBy: { id: 'u1', name: 'Admin Purrific' },
    },
    {
      id: 'task-2',
      projectId: 'p1',
      columnId: 'col-1',
      column: { id: 'col-1', name: 'Backlog', order: 0 },
      number: 2,
      title: 'Fix Auth Rate Limiting',
      description: 'Pencegahan spam brute force',
      priority: 'URGENT' as const,
      approval: 'APPROVED' as const,
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
      order: 1,
      assignees: [],
      project: {
        id: 'p1',
        name: 'API V2 Gateway',
        team: { id: 't-1', name: 'Backend Core Team' },
      },
      createdBy: { id: 'u1', name: 'Admin Purrific' },
    },
  ],
};

const mockRoles: OrganizationRole[] = [
  {
    id: 'r-admin',
    organizationId: 'org-1',
    name: 'Admin',
    system: 'ADMIN',
    permissions: [
      'proposal.create',
      'task.send',
      'team.manage',
      'member.manage',
      'org.manage',
      'role.manage',
    ],
    createdAt: '2026-01-01',
    _count: { members: 1 },
  },
  {
    id: 'r-asisten',
    organizationId: 'org-1',
    name: 'Asisten',
    system: null,
    permissions: ['proposal.create', 'task.send', 'team.manage', 'member.manage'],
    createdAt: '2026-01-01',
    _count: { members: 0 },
  },
  {
    id: 'r-member',
    organizationId: 'org-1',
    name: 'Member',
    system: null,
    permissions: [],
    createdAt: '2026-01-01',
    _count: { members: 1 },
  },
];

describe('OrganizationPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.removeItem('purrific:sidebar-collapsed');
    mockUseAuth.mockReturnValue({ user: { id: 'u1', name: 'User 1' } });
    vi.mocked(organizationApi.listRoles).mockResolvedValue(mockRoles);
  });

  afterEach(() => {
    cleanup();
    localStorage.removeItem('purrific:sidebar-collapsed');
  });

  it('renders loading state initially', () => {
    vi.mocked(organizationApi.get).mockReturnValue(new Promise(() => {}));
    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );
    const loadingEl = screen.getByRole('status');
    expect(loadingEl).toBeTruthy();
    expect(loadingEl.getAttribute('aria-busy')).toBe('true');
  });

  it('renders not found state when org does not exist', async () => {
    vi.mocked(organizationApi.get).mockRejectedValue(new Error('Not found'));
    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.getByText('Organisasi tidak ditemukan atau akses terbatas.')).toBeTruthy();
    });
  });

  it('renders organization details with interactive KPI cards and tabs', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    expect(screen.getByText('Deskripsi uji organisasi')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Pengaturan/i })).toBeTruthy();

    // Verifikasi KPI cards
    const kpiProposals = screen.getByRole('button', { name: /Lihat Usulan Project/i });
    const kpiTasks = screen.getByRole('button', { name: /Lihat Task Terkirim/i });
    const kpiTeams = screen.getByRole('button', { name: /Lihat Tim Terhubung/i });
    const kpiMembers = screen.getByRole('button', { name: /Lihat Anggota Organisasi/i });

    expect(kpiProposals).toBeTruthy();
    expect(kpiTasks).toBeTruthy();
    expect(kpiTeams).toBeTruthy();
    expect(kpiMembers).toBeTruthy();

    // Klik KPI Task Terkirim untuk beralih tab
    fireEvent.click(kpiTasks);
    expect(screen.getByText('Daftar Task Terkirim')).toBeTruthy();
    expect(screen.getByText('Setup Prisma Migration')).toBeTruthy();
    expect(screen.getByText('Fix Auth Rate Limiting')).toBeTruthy();

    // Klik KPI Tim Terhubung
    fireEvent.click(kpiTeams);
    expect(screen.getByText('Backend Core Team')).toBeTruthy();
    expect(screen.getByText('1 Project Aktif')).toBeTruthy();

    // Klik KPI Anggota Organisasi
    fireEvent.click(kpiMembers);
    expect(screen.getByText('Admin Purrific')).toBeTruthy();
    expect(screen.getByText('Member Purrific')).toBeTruthy();
  });

  it('filters and searches proposals properly in Usulan Project tab', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    // Default tab adalah proposals
    expect(screen.getByText('Integrasi AI Service')).toBeTruthy();
    expect(screen.getByText('Design System Rework')).toBeTruthy();

    // Filter chip "Menunggu"
    const chipPending = screen.getByRole('button', { name: 'Menunggu' });
    fireEvent.click(chipPending);

    expect(screen.getByText('Integrasi AI Service')).toBeTruthy();
    expect(screen.queryByText('Design System Rework')).toBeNull();

    // Filter chip "Disetujui"
    const chipApproved = screen.getByRole('button', { name: 'Disetujui' });
    fireEvent.click(chipApproved);

    expect(screen.queryByText('Integrasi AI Service')).toBeNull();
    expect(screen.getByText('Design System Rework')).toBeTruthy();

    // Search bar filter
    const searchInput = screen.getByPlaceholderText(/Cari nama project/i);
    fireEvent.change(searchInput, { target: { value: 'TidakAdaProject' } });

    expect(screen.getByText('Tidak ada usulan yang sesuai filter pencarian')).toBeTruthy();
  });

  it('filters and searches tasks properly in Task Terkirim tab', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    // Pindah ke tab Task Terkirim via tablist
    const tasksTab = screen.getByRole('tab', { name: /Task Terkirim/i });
    fireEvent.click(tasksTab);

    expect(screen.getByText('Setup Prisma Migration')).toBeTruthy();
    expect(screen.getByText('Fix Auth Rate Limiting')).toBeTruthy();

    // Search task
    const taskInput = screen.getByPlaceholderText(/Cari judul task/i);
    fireEvent.change(taskInput, { target: { value: 'Prisma' } });

    expect(screen.getByText('Setup Prisma Migration')).toBeTruthy();
    expect(screen.queryByText('Fix Auth Rate Limiting')).toBeNull();
  });

  it('opens OrganizationSettingsModal from bottom pill navigator, edits profile, and handles permanent deletion', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue({
      ...mockOrgData,
      roles: mockRoles,
    });
    vi.mocked(organizationApi.update).mockResolvedValue({
      ...mockOrgData,
      name: 'Org Testing Updated',
      description: 'Deskripsi baru yang diperbarui',
    });
    vi.mocked(organizationApi.remove).mockResolvedValue({ message: 'Organisasi dihapus' });

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
          <Route path="/notes" element={<div data-testid="notes-home">Notes Home</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    // Tombol Pengaturan tidak lagi berada di header card, melainkan di bottom pill navigator
    const headerCard = screen.getByRole('heading', { name: 'Org Testing' }).closest('div.rounded-2xl')!;
    expect(within(headerCard as HTMLElement).queryByRole('button', { name: /Pengaturan/i })).toBeNull();

    const pill = screen.getByRole('tablist', { name: 'Navigasi organisasi' });
    expect(within(pill).getAllByRole('tab')).toHaveLength(4);
    const settingsBtn = within(pill).getByRole('button', { name: /Pengaturan/i });
    fireEvent.click(settingsBtn);

    const dialog = screen.getByRole('dialog', { name: 'Pengaturan Organisasi' });
    expect(within(dialog).getByRole('tab', { name: 'General' })).toBeTruthy();
    expect(within(dialog).getByRole('tab', { name: 'Role' })).toBeTruthy();

    // Ubah nama & deskripsi di tab General
    fireEvent.change(within(dialog).getByLabelText(/Nama organisasi/i), {
      target: { value: 'Org Testing Updated' },
    });
    fireEvent.change(within(dialog).getByLabelText(/Deskripsi/i), {
      target: { value: 'Deskripsi baru yang diperbarui' },
    });

    fireEvent.click(within(dialog).getByRole('button', { name: 'Simpan' }));

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', {
        name: 'Org Testing Updated',
        description: 'Deskripsi baru yang diperbarui',
      });
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing Updated' })).toBeTruthy();
    });

    // Beralih ke tab Role memanggil listRoles
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Role' }));
    await waitFor(() => {
      expect(organizationApi.listRoles).toHaveBeenCalledWith('org-1');
    });

    // Kembali ke General lalu Hapus organisasi -> bersihkan trash/hidden & navigasi ke /notes
    fireEvent.click(within(dialog).getByRole('tab', { name: 'General' }));
    fireEvent.click(within(dialog).getByRole('button', { name: /Hapus organisasi/i }));
    const confirmDialog = screen.getByRole('alertdialog');
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Hapus' }));

    await waitFor(() => {
      expect(organizationApi.remove).toHaveBeenCalledWith('org-1');
      expect(mockRestoreTrash).toHaveBeenCalledWith('org', 'org-1');
      expect(mockShowOrg).toHaveBeenCalledWith('org-1');
      expect(notifyOrganizationsChanged).toHaveBeenCalled();
      expect(screen.getByTestId('notes-home')).toBeTruthy();
    });
  });

  it('opens ConnectTeamModal with multi-select cards when clicking Hubungkan Tim', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);
    vi.mocked(teamApi.listMyTeams).mockResolvedValue([
      {
        id: 't-2',
        name: 'Frontend Guild',
        members: [{ id: 'tm-2', userId: 'u1', teamId: 't-2', role: 'ADMIN' }],
        projects: [],
      },
    ]);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Tim Terhubung/i }));
    fireEvent.click(screen.getByRole('button', { name: /Hubungkan Tim/i }));

    await waitFor(() => {
      expect(screen.getByText('Hubungkan Tim ke Organisasi')).toBeTruthy();
      expect(screen.getByText('Frontend Guild')).toBeTruthy();
    });
  });

  it('opens SendTaskModal with team-first selection and displays connected team members', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /^Kirim Task$/i }));

    const teamSelect = screen.getByRole('combobox', { name: /Tim Terhubung/i }) as HTMLSelectElement;
    expect(teamSelect.value).toBe('');
    expect(screen.queryByText('Dewi Backend')).toBeNull();

    fireEvent.change(teamSelect, { target: { value: 't-1' } });
    expect(screen.getByText('Dewi Backend')).toBeTruthy();
  });

  it('renders bottom-center pill navigator with badges, syncs with KPI cards and sidebar collapse state', async () => {
    localStorage.setItem('purrific:sidebar-collapsed', '0');
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    // Underline tablist lama sudah dihapus
    expect(screen.queryByRole('tablist', { name: 'Tab Organisasi' })).toBeNull();

    // Bottom-center pill navigator
    const tablist = screen.getByRole('tablist', { name: 'Navigasi organisasi' });
    expect(tablist.className).toContain('rounded-full');
    const wrapper = tablist.parentElement!;
    expect(wrapper.className).toContain('fixed');
    expect(wrapper.className).toContain('bottom-4');
    expect(wrapper.className).toContain('md:left-64');
    expect(wrapper.className).not.toContain('md:left-0');

    // Sync dengan APP_SIDEBAR_EVENT / localStorage
    localStorage.setItem('purrific:sidebar-collapsed', '1');
    act(() => {
      window.dispatchEvent(new Event(APP_SIDEBAR_EVENT));
    });
    expect(wrapper.className).toContain('md:left-0');
    expect(wrapper.className).not.toContain('md:left-64');

    localStorage.setItem('purrific:sidebar-collapsed', '0');
    act(() => {
      window.dispatchEvent(new Event(APP_SIDEBAR_EVENT));
    });
    expect(wrapper.className).toContain('md:left-64');

    // 4 tab items beserta badge pending
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs).toHaveLength(4);

    const proposalsTab = within(tablist).getByRole('tab', { name: /Usulan Project/i });
    const tasksTab = within(tablist).getByRole('tab', { name: /Task Terkirim/i });
    const teamsTab = within(tablist).getByRole('tab', { name: /Tim Terhubung/i });
    const membersTab = within(tablist).getByRole('tab', { name: /Anggota/i });

    expect(proposalsTab.textContent).toContain('1');
    expect(tasksTab.textContent).toContain('1');
    expect(proposalsTab.getAttribute('aria-selected')).toBe('true');
    expect(tasksTab.getAttribute('aria-selected')).toBe('false');

    // Klik pill tab untuk berpindah konten & aria-selected
    fireEvent.click(tasksTab);
    expect(tasksTab.getAttribute('aria-selected')).toBe('true');
    expect(proposalsTab.getAttribute('aria-selected')).toBe('false');
    expect(screen.getByText('Daftar Task Terkirim')).toBeTruthy();

    fireEvent.click(teamsTab);
    expect(teamsTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Tim yang Terhubung')).toBeTruthy();

    fireEvent.click(membersTab);
    expect(membersTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('heading', { name: 'Anggota Organisasi' })).toBeTruthy();

    // Sinkronisasi dengan kartu KPI header
    fireEvent.click(screen.getByRole('button', { name: /Lihat Usulan Project/i }));
    expect(proposalsTab.getAttribute('aria-selected')).toBe('true');
    expect(membersTab.getAttribute('aria-selected')).toBe('false');
    expect(screen.getByText('Daftar Usulan Project')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Lihat Anggota Organisasi/i }));
    expect(membersTab.getAttribute('aria-selected')).toBe('true');
    expect(proposalsTab.getAttribute('aria-selected')).toBe('false');
  });

  it('displays @username, filters by @username, removes inline email form, and adds member via modal', async () => {
    vi.mocked(organizationApi.get)
      .mockResolvedValueOnce(mockOrgData)
      .mockResolvedValueOnce({
        ...mockOrgData,
        members: [
          ...mockOrgData.members,
          {
            id: 'm3',
            organizationId: 'org-1',
            userId: 'u3',
            role: 'MEMBER' as const,
            joinedAt: '2026-12-02',
            user: {
              id: 'u3',
              name: 'Budi Baru',
              username: 'budi.baru',
              email: 'budi.baru@purrific.test',
            },
          },
        ],
      });
    vi.mocked(organizationApi.addMember).mockResolvedValue({
      id: 'm3',
      organizationId: 'org-1',
      userId: 'u3',
      role: 'MEMBER',
      joinedAt: '2026-12-02',
      user: {
        id: 'u3',
        name: 'Budi Baru',
        username: 'budi.baru',
        email: 'budi.baru@purrific.test',
      },
    });

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: /^Anggota$/i }));

    // Form input email inline sudah dihapus
    expect(
      screen.queryByPlaceholderText(/Masukkan email pengguna untuk diundang ke organisasi\.\.\./i),
    ).toBeNull();

    // Menampilkan @username pada daftar anggota
    expect(screen.getByText(/@admin\.purrific/)).toBeTruthy();
    expect(screen.getByText(/@member\.purrific/)).toBeTruthy();

    // Filter anggota menggunakan @username
    const memberSearchInput = screen.getByPlaceholderText(/Cari anggota/i);
    fireEvent.change(memberSearchInput, { target: { value: '@member.purrific' } });
    expect(screen.getByText('Member Purrific')).toBeTruthy();
    expect(screen.queryByText('Admin Purrific')).toBeNull();

    fireEvent.change(memberSearchInput, { target: { value: '' } });

    // Klik tombol Tambah Anggota pada header membuka AddOrganizationMemberModal
    fireEvent.click(screen.getByRole('button', { name: /Tambah Anggota/i }));
    const dialog = screen.getByRole('dialog', { name: 'Tambah Anggota Organisasi' });
    expect(within(dialog).getByText('Tambah Anggota Organisasi')).toBeTruthy();

    // Submit @budi.baru melalui modal
    const identifierInput = within(dialog).getByLabelText(/Email atau Username/i);
    fireEvent.change(identifierInput, { target: { value: '@budi.baru' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Tambah Anggota/i }));

    await waitFor(() => {
      expect(organizationApi.addMember).toHaveBeenCalledWith('org-1', '@budi.baru');
    });

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Tambah Anggota Organisasi' })).toBeNull();
      expect(organizationApi.get).toHaveBeenCalledTimes(2);
      expect(screen.getByText('Budi Baru')).toBeTruthy();
      expect(screen.getByText(/@budi\.baru/)).toBeTruthy();
    });
  });

  it('hides Tambah Anggota button in Anggota tab for non-admin organization members', async () => {
    mockUseAuth.mockReturnValue({ user: { id: 'u2', name: 'Member Purrific' } });
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: /^Anggota$/i }));
    expect(screen.getByText('Admin Purrific')).toBeTruthy();
    expect(screen.getByText('Member Purrific')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Tambah Anggota/i })).toBeNull();
  });

  it('renders member with username null cleanly, truncates long rows, and filters by plain username and bare @', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue({
      ...mockOrgData,
      members: [
        ...mockOrgData.members,
        {
          id: 'm3',
          organizationId: 'org-1',
          userId: 'u3',
          role: 'MEMBER' as const,
          joinedAt: '2026-12-02',
          user: {
            id: 'u3',
            name: 'Tanpa Username Panjang Sekali',
            username: null,
            email: 'nouser@purrific.test',
          },
        },
      ],
    });

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Org Testing')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: /^Anggota$/i }));

    const noUserNameEl = screen.getByText('Tanpa Username Panjang Sekali');
    const noUserSubtitleEl = screen.getByText('nouser@purrific.test');
    expect(noUserSubtitleEl.textContent).toBe('nouser@purrific.test');
    expect(screen.queryByText(/@null/)).toBeNull();
    expect(noUserSubtitleEl.textContent).not.toContain(' · ');

    // Verifikasi truncation & layout mobile pada baris anggota
    expect(noUserNameEl.className).toContain('truncate');
    expect(noUserSubtitleEl.className).toContain('truncate');
    const textWrapper = noUserNameEl.parentElement!;
    expect(textWrapper.className).toContain('min-w-0');
    const leftWrapper = textWrapper.parentElement!;
    expect(leftWrapper.className).toContain('min-w-0');
    expect(leftWrapper.className).toContain('flex-1');
    const row = leftWrapper.parentElement!;
    const rightControls = row.lastElementChild!;
    expect(rightControls.className).toContain('shrink-0');

    // Pencarian plain username (tanpa @)
    const memberSearchInput = screen.getByPlaceholderText(/Cari anggota/i);
    fireEvent.change(memberSearchInput, { target: { value: 'member.purrific' } });
    expect(screen.getByText('Member Purrific')).toBeTruthy();
    expect(screen.queryByText('Admin Purrific')).toBeNull();
    expect(screen.queryByText('Tanpa Username Panjang Sekali')).toBeNull();

    // Pencarian '@' tunggal tetap menampilkan seluruh anggota dengan bersih
    fireEvent.change(memberSearchInput, { target: { value: '@' } });
    expect(screen.getByText('Admin Purrific')).toBeTruthy();
    expect(screen.getByText('Member Purrific')).toBeTruthy();
    expect(screen.getByText('Tanpa Username Panjang Sekali')).toBeTruthy();
  });

  it('renders organization avatarUrl in header and reloads when organizations-changed event fires', async () => {
    vi.mocked(organizationApi.get)
      .mockResolvedValueOnce({
        ...mockOrgData,
        avatarUrl: 'https://example.com/org-avatar.png',
      })
      .mockResolvedValueOnce({
        ...mockOrgData,
        name: 'Org Updated From Sidebar',
        avatarUrl: null,
      });

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const avatarImg = (await screen.findByRole('img', { name: 'Org Testing' })) as HTMLImageElement;
    expect(avatarImg.src).toBe('https://example.com/org-avatar.png');

    await act(async () => {
      window.dispatchEvent(new Event('organizations-changed'));
    });

    await waitFor(() => {
      expect(screen.getByText('Org Updated From Sidebar')).toBeTruthy();
    });
    expect(screen.queryByRole('img', { name: 'Org Updated From Sidebar' })).toBeNull();
  });

  it('allows role.manage user to change other member roles via dropdown in Anggota tab while keeping creator and self static', async () => {
    const orgWithRoles = {
      ...mockOrgData,
      roles: mockRoles,
      members: [
        {
          ...mockOrgData.members[0],
          roleId: 'r-admin',
          orgRole: {
            id: 'r-admin',
            name: 'Admin',
            system: 'ADMIN',
            permissions: mockRoles[0].permissions,
          },
        },
        {
          ...mockOrgData.members[1],
          roleId: 'r-member',
          orgRole: {
            id: 'r-member',
            name: 'Member',
            system: null,
            permissions: [],
          },
        },
        {
          id: 'm3',
          organizationId: 'org-1',
          userId: 'u3',
          role: 'MEMBER' as const,
          roleId: 'r-asisten',
          orgRole: {
            id: 'r-asisten',
            name: 'Asisten',
            system: null,
            permissions: mockRoles[1].permissions,
          },
          joinedAt: '2026-01-02',
          user: {
            id: 'u3',
            name: 'Role Manager',
            username: 'role.mgr',
            email: 'rm@purrific.test',
          },
        },
      ],
    };

    // Uji dengan user u3 yang memiliki role custom dengan izin role.manage saja
    const roleOnlyCustom = {
      id: 'r-rm',
      organizationId: 'org-1',
      name: 'Pengatur Role',
      system: null,
      permissions: ['role.manage' as const],
      createdAt: '2026-01-01',
      _count: { members: 1 },
    };
    const customOrg = {
      ...orgWithRoles,
      roles: [...mockRoles, roleOnlyCustom],
      members: orgWithRoles.members.map((m) =>
        m.userId === 'u3'
          ? {
              ...m,
              roleId: 'r-rm',
              orgRole: {
                id: 'r-rm',
                name: 'Pengatur Role',
                system: null,
                permissions: ['role.manage' as const],
              },
            }
          : m,
      ),
    };

    mockUseAuth.mockReturnValue({ user: { id: 'u3', name: 'Role Manager' } });
    vi.mocked(organizationApi.get).mockResolvedValue(customOrg);
    vi.mocked(organizationApi.setMemberRole).mockResolvedValue({
      ...orgWithRoles.members[1],
      roleId: 'r-asisten',
      orgRole: {
        id: 'r-asisten',
        name: 'Asisten',
        system: null,
        permissions: mockRoles[1].permissions,
      },
    });

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    // Pengatur role melihat tombol Pengaturan di pill navigator (tab Role terbuka langsung)
    const pill = screen.getByRole('tablist', { name: 'Navigasi organisasi' });
    expect(within(pill).getAllByRole('tab')).toHaveLength(4);
    expect(within(pill).getByRole('button', { name: /Pengaturan/i })).toBeTruthy();

    fireEvent.click(within(pill).getByRole('tab', { name: /^Anggota$/i }));

    // Creator (u1) & self (u3) tetap badge statis, hanya u2 yang punya dropdown role
    expect(screen.queryByRole('combobox', { name: /Admin Purrific/i })).toBeNull();
    expect(screen.queryByRole('combobox', { name: /Role Manager/i })).toBeNull();

    const memberSelect = screen.getByRole('combobox', { name: /Role Member Purrific/i }) as HTMLSelectElement;
    expect(memberSelect.value).toBe('r-member');

    fireEvent.change(memberSelect, { target: { value: 'r-asisten' } });

    await waitFor(() => {
      expect(organizationApi.setMemberRole).toHaveBeenCalledWith('org-1', 'u2', 'r-asisten');
      expect(notifyOrganizationsChanged).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect((screen.getByRole('combobox', { name: /Role Member Purrific/i }) as HTMLSelectElement).value).toBe(
        'r-asisten',
      );
    });

    // Pencarian anggota berdasarkan nama orgRole
    const searchInput = screen.getByPlaceholderText(/Cari anggota/i);
    fireEvent.change(searchInput, { target: { value: 'Pengatur Role' } });
    expect(screen.getByText('Role Manager')).toBeTruthy();
    expect(screen.queryByText('Member Purrific')).toBeNull();
  });

  it('enforces UI permission parity for view-only Member vs Asisten vs org.manage custom role', async () => {
    const orgWithRoles = {
      ...mockOrgData,
      roles: mockRoles,
      members: [
        {
          ...mockOrgData.members[0],
          roleId: 'r-admin',
          orgRole: {
            id: 'r-admin',
            name: 'Admin',
            system: 'ADMIN',
            permissions: mockRoles[0].permissions,
          },
        },
        {
          ...mockOrgData.members[1],
          roleId: 'r-member',
          orgRole: {
            id: 'r-member',
            name: 'Member',
            system: null,
            permissions: [],
          },
        },
        {
          id: 'm3',
          organizationId: 'org-1',
          userId: 'u3',
          role: 'MEMBER' as const,
          roleId: 'r-asisten',
          orgRole: {
            id: 'r-asisten',
            name: 'Asisten',
            system: null,
            permissions: mockRoles[1].permissions,
          },
          joinedAt: '2026-01-02',
          user: {
            id: 'u3',
            name: 'Asisten Purrific',
            username: 'asisten.purrific',
            email: 'asisten@purrific.test',
          },
        },
      ],
    };

    // 1. View-only Member (u2): seluruh tombol aksi & Pengaturan & role dropdown disembunyikan
    mockUseAuth.mockReturnValue({ user: { id: 'u2', name: 'Member Purrific' } });
    vi.mocked(organizationApi.get).mockResolvedValue(orgWithRoles);

    const { unmount } = render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    expect(screen.queryByRole('button', { name: /Usulkan Project/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Kirim Task/i })).toBeNull();
    const memberPill = screen.getByRole('tablist', { name: 'Navigasi organisasi' });
    expect(within(memberPill).getAllByRole('tab')).toHaveLength(4);
    expect(within(memberPill).queryByRole('button', { name: /Pengaturan/i })).toBeNull();

    fireEvent.click(within(memberPill).getByRole('tab', { name: /Task Terkirim/i }));
    expect(screen.queryByRole('button', { name: /Kirim Task/i })).toBeNull();

    fireEvent.click(within(memberPill).getByRole('tab', { name: /Tim Terhubung/i }));
    expect(screen.queryByRole('button', { name: /Hubungkan Tim/i })).toBeNull();
    expect(screen.queryByTitle('Putuskan hubungan tim')).toBeNull();

    fireEvent.click(within(memberPill).getByRole('tab', { name: /^Anggota$/i }));
    expect(screen.queryByRole('button', { name: /Tambah Anggota/i })).toBeNull();
    expect(screen.queryByTitle('Keluarkan anggota')).toBeNull();
    expect(screen.queryAllByRole('combobox')).toHaveLength(0);

    unmount();

    // 2. Asisten (u3): melihat Usulkan Project, Kirim Task, Hubungkan Tim, Tambah Anggota, tapi TIDAK Pengaturan / role dropdown
    mockUseAuth.mockReturnValue({ user: { id: 'u3', name: 'Asisten Purrific' } });
    const { unmount: unmountAsisten } = render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    expect(screen.getByRole('button', { name: /^Usulkan Project$/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Kirim Task$/i })).toBeTruthy();
    const asistenPill = screen.getByRole('tablist', { name: 'Navigasi organisasi' });
    expect(within(asistenPill).queryByRole('button', { name: /Pengaturan/i })).toBeNull();

    fireEvent.click(within(asistenPill).getByRole('tab', { name: /Tim Terhubung/i }));
    expect(screen.getByRole('button', { name: /Hubungkan Tim/i })).toBeTruthy();
    expect(screen.getByTitle('Putuskan hubungan tim')).toBeTruthy();

    fireEvent.click(within(asistenPill).getByRole('tab', { name: /^Anggota$/i }));
    expect(screen.getByRole('button', { name: /Tambah Anggota/i })).toBeTruthy();
    expect(screen.getByTitle('Keluarkan anggota')).toBeTruthy();
    expect(screen.queryAllByRole('combobox')).toHaveLength(0);

    unmountAsisten();

    // 3. Role custom dengan org.manage saja: Pengaturan muncul di pill, hanya tab General (tanpa Role & Hapus organisasi)
    const orgManageOrg = {
      ...orgWithRoles,
      members: orgWithRoles.members.map((m) =>
        m.userId === 'u3'
          ? {
              ...m,
              roleId: 'r-orgmgr',
              orgRole: {
                id: 'r-orgmgr',
                name: 'Editor Profil',
                system: null,
                permissions: ['org.manage' as const],
              },
            }
          : m,
      ),
    };
    mockUseAuth.mockReturnValue({ user: { id: 'u3', name: 'Editor Profil' } });
    vi.mocked(organizationApi.get).mockResolvedValue(orgManageOrg);

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    const orgMgrPill = screen.getByRole('tablist', { name: 'Navigasi organisasi' });
    fireEvent.click(within(orgMgrPill).getByRole('button', { name: /Pengaturan/i }));
    const dialog = screen.getByRole('dialog', { name: 'Pengaturan Organisasi' });
    expect(within(dialog).getByRole('tab', { name: 'General' })).toBeTruthy();
    expect(within(dialog).queryByRole('tab', { name: 'Role' })).toBeNull();
    expect(within(dialog).queryByRole('button', { name: /Hapus organisasi/i })).toBeNull();
  });

  it('keeps member role selects independently disabled during concurrent updates and updates _count.members accurately', async () => {
    const rolesForConcurrent: OrganizationRole[] = [
      { ...mockRoles[0], _count: { members: 1 } },
      { ...mockRoles[1], _count: { members: 0 } },
      { ...mockRoles[2], _count: { members: 2 } },
    ];
    const orgConcurrent = {
      ...mockOrgData,
      roles: rolesForConcurrent,
      members: [
        {
          ...mockOrgData.members[0],
          roleId: 'r-admin',
          orgRole: {
            id: 'r-admin',
            name: 'Admin',
            system: 'ADMIN',
            permissions: mockRoles[0].permissions,
          },
        },
        {
          ...mockOrgData.members[1],
          roleId: 'r-member',
          orgRole: {
            id: 'r-member',
            name: 'Member',
            system: null,
            permissions: [],
          },
        },
        {
          id: 'm4',
          organizationId: 'org-1',
          userId: 'u4',
          role: 'MEMBER' as const,
          roleId: 'r-member',
          orgRole: {
            id: 'r-member',
            name: 'Member',
            system: null,
            permissions: [],
          },
          joinedAt: '2026-01-03',
          user: {
            id: 'u4',
            name: 'Member Kedua',
            username: 'member.kedua',
            email: 'member2@purrific.test',
          },
        },
      ],
    };

    let resolveU2!: (value: any) => void;
    let resolveU4!: (value: any) => void;
    vi.mocked(organizationApi.get).mockResolvedValue(orgConcurrent);
    vi.mocked(organizationApi.listRoles).mockReturnValue(new Promise(() => {}));
    vi.mocked(organizationApi.setMemberRole)
      .mockImplementationOnce(() => new Promise((resolve) => { resolveU2 = resolve; }))
      .mockImplementationOnce(() => new Promise((resolve) => { resolveU4 = resolve; }));

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: /^Anggota$/i }));

    const selectU2 = screen.getByRole('combobox', { name: /Ubah role Member Purrific/i }) as HTMLSelectElement;
    const selectU4 = screen.getByRole('combobox', { name: /Ubah role Member Kedua/i }) as HTMLSelectElement;

    // Start first update on u2: only u2 select is disabled
    fireEvent.change(selectU2, { target: { value: 'r-asisten' } });
    expect(selectU2.disabled).toBe(true);
    expect(selectU4.disabled).toBe(false);

    // Start concurrent update on u4: both selects are independently disabled
    fireEvent.change(selectU4, { target: { value: 'r-asisten' } });
    expect(selectU2.disabled).toBe(true);
    expect(selectU4.disabled).toBe(true);

    // Resolve u2 first: u2 becomes enabled with r-asisten while u4 remains disabled
    await act(async () => {
      resolveU2({
        ...orgConcurrent.members[1],
        roleId: 'r-asisten',
        orgRole: {
          id: 'r-asisten',
          name: 'Asisten',
          system: null,
          permissions: mockRoles[1].permissions,
        },
      });
    });

    await waitFor(() => {
      expect(selectU2.disabled).toBe(false);
      expect(selectU2.value).toBe('r-asisten');
    });
    expect(selectU4.disabled).toBe(true);

    // Resolve u4 second: both now have r-asisten
    await act(async () => {
      resolveU4({
        ...orgConcurrent.members[2],
        roleId: 'r-asisten',
        orgRole: {
          id: 'r-asisten',
          name: 'Asisten',
          system: null,
          permissions: mockRoles[1].permissions,
        },
      });
    });

    await waitFor(() => {
      expect(selectU4.disabled).toBe(false);
      expect(selectU4.value).toBe('r-asisten');
    });

    // Verify local roles._count.members stayed accurate via Pengaturan -> Role
    const pill = screen.getByRole('tablist', { name: 'Navigasi organisasi' });
    fireEvent.click(within(pill).getByRole('button', { name: /Pengaturan/i }));
    const dialog = screen.getByRole('dialog', { name: 'Pengaturan Organisasi' });
    fireEvent.click(within(dialog).getByRole('tab', { name: 'Role' }));

    const roleCounts = within(dialog)
      .getAllByText(/\d+ anggota · \d+ izin/)
      .map((el) => el.textContent?.trim());
    expect(roleCounts).toEqual(['1 anggota · 6 izin', '2 anggota · 4 izin', '0 anggota · 0 izin']);
  });

  it('shows error toast and keeps member role unchanged when setMemberRole fails, and renders placeholder option when currentRoleId is empty', async () => {
    const rolesWithoutMember: OrganizationRole[] = [mockRoles[0], mockRoles[1]];
    const orgData = {
      ...mockOrgData,
      roles: rolesWithoutMember,
      members: [
        {
          ...mockOrgData.members[0],
          roleId: 'r-admin',
          orgRole: {
            id: 'r-admin',
            name: 'Admin',
            system: 'ADMIN',
            permissions: mockRoles[0].permissions,
          },
        },
        {
          ...mockOrgData.members[1],
          roleId: null,
          orgRole: null,
        },
      ],
    };

    vi.mocked(organizationApi.get).mockResolvedValue(orgData);
    vi.mocked(organizationApi.setMemberRole).mockRejectedValue({
      response: { data: { message: 'Role tidak valid' } },
    });

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: /^Anggota$/i }));
    const memberSelect = screen.getByRole('combobox', { name: /Ubah role Member Purrific/i }) as HTMLSelectElement;

    // Empty currentRoleId renders disabled placeholder "Pilih role" instead of defaulting visually to Admin
    expect(memberSelect.value).toBe('');
    const placeholderOpt = within(memberSelect).getByRole('option', { name: 'Pilih role' }) as HTMLOptionElement;
    expect(placeholderOpt.disabled).toBe(true);
    expect(placeholderOpt.selected).toBe(true);

    fireEvent.change(memberSelect, { target: { value: 'r-asisten' } });

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith('Role tidak valid');
    });
    expect(memberSelect.disabled).toBe(false);
    expect(memberSelect.value).toBe('');
    expect(notifyOrganizationsChanged).not.toHaveBeenCalled();
  });

  it('preserves already-loaded organization UI and shows error toast when background reload fails', async () => {
    vi.mocked(organizationApi.get)
      .mockResolvedValueOnce(mockOrgData)
      .mockRejectedValueOnce(new Error('Network failure'));

    render(
      <MemoryRouter initialEntries={['/org/org-1']}>
        <Routes>
          <Route path="/org/:orgId" element={<OrganizationPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    });

    await act(async () => {
      window.dispatchEvent(new Event('organizations-changed'));
    });

    await waitFor(() => {
      expect(organizationApi.get).toHaveBeenCalledTimes(2);
      expect(showToast).toHaveBeenCalledWith('Gagal memuat ulang data organisasi.');
    });

    expect(screen.getByRole('heading', { name: 'Org Testing' })).toBeTruthy();
    expect(screen.queryByText('Organisasi tidak ditemukan atau akses terbatas.')).toBeNull();
  });
});
