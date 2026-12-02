import { render, screen, waitFor, fireEvent, cleanup, within, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OrganizationPage from './OrganizationPage';
import { organizationApi } from '@/api/organizations';
import { teamApi } from '@/api/teams';
import { APP_SIDEBAR_EVENT } from '@/components/layout/AppLayout';

const mockUseAuth = vi.fn();

vi.mock('@/store/auth', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('@/hooks/useNavLabels', () => ({
  useTrash: () => ({ items: [] }),
}));

vi.mock('@/api/organizations', () => ({
  organizationApi: {
    get: vi.fn(),
    update: vi.fn(),
    connectTeams: vi.fn(),
    disconnectTeam: vi.fn(),
    addMember: vi.fn(),
    removeMember: vi.fn(),
    sendTask: vi.fn(),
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

describe('OrganizationPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.removeItem('purrific:sidebar-collapsed');
    mockUseAuth.mockReturnValue({ user: { id: 'u1', name: 'User 1' } });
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

  it('allows editing organization profile via EditOrganizationModal', async () => {
    vi.mocked(organizationApi.get).mockResolvedValue(mockOrgData);
    vi.mocked(organizationApi.update).mockResolvedValue({
      ...mockOrgData,
      name: 'Org Testing Updated',
      description: 'Deskripsi baru yang diperbarui',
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

    // Buka modal Pengaturan
    const settingsBtn = screen.getByRole('button', { name: /Pengaturan/i });
    fireEvent.click(settingsBtn);

    expect(screen.getByText('Edit Profil Organisasi')).toBeTruthy();

    // Ubah nama organisasi
    const nameInput = screen.getByLabelText(/Nama Organisasi/i);
    fireEvent.change(nameInput, { target: { value: 'Org Testing Updated' } });

    // Submit form
    const saveBtn = screen.getByRole('button', { name: /Simpan Perubahan/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', {
        name: 'Org Testing Updated',
        description: 'Deskripsi uji organisasi',
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Org Testing Updated')).toBeTruthy();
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
});
