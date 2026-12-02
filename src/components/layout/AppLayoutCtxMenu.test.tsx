import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AppLayout from './AppLayout';
import { teamApi } from '@/api/teams';
import { noteApi } from '@/api/notes';
import { notificationApi } from '@/api/notifications';
import { organizationApi } from '@/api/organizations';

vi.mock('@/lib/avatar', () => ({
  fileToAvatarDataUrl: vi.fn().mockResolvedValue('data:image/jpeg;base64,orgavatar'),
}));

vi.mock('@/store/auth', () => ({
  useAuth: () => ({
    user: { id: 'user-1', name: 'Tester', email: 'tester@example.com', username: 'tester' },
    logout: vi.fn(),
  }),
}));

vi.mock('@/store/socket', () => ({
  useSocket: () => ({ socket: null }),
}));

vi.mock('@/hooks/useDisplayScale', () => ({
  useDisplayScale: () => {},
}));

vi.mock('@/api/teams', () => ({
  teamApi: {
    listMyTeams: vi.fn(),
  },
}));

vi.mock('@/api/notes', () => ({
  noteApi: {
    listMine: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    move: vi.fn(),
  },
}));

vi.mock('@/api/notifications', () => ({
  notificationApi: {
    list: vi.fn(),
    markRead: vi.fn(),
    markAllRead: vi.fn(),
  },
}));

vi.mock('@/api/organizations', () => ({
  organizationApi: {
    listMine: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('AppLayout sidebar tab context menu', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    window.innerWidth = 1280;
    window.innerHeight = 800;

    (noteApi.listMine as any).mockResolvedValue([
      {
        id: 'note-1',
        title: 'Catatan Uji',
        kind: 'NOTE',
        parentId: null,
        order: 0,
        archivedAt: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]);
    (teamApi.listMyTeams as any).mockResolvedValue([
      {
        id: 'team-1',
        name: 'Tim Uji',
        description: null,
        avatarUrl: null,
        members: [{ userId: 'user-1', role: 'ADMIN' }],
      },
    ]);
    (notificationApi.list as any).mockResolvedValue([]);
    (organizationApi.listMine as any).mockResolvedValue([]);
  });

  afterEach(() => {
    cleanup();
  });

  function renderAppLayout(initialEntry = '/notes/note-1') {
    return render(
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route path="notes" element={<div data-testid="notes-home">Notes Home</div>} />
            <Route path="notes/:noteId" element={<div data-testid="main-page">Halaman</div>} />
            <Route path="org/:orgId" element={<div data-testid="org-page">Halaman Org</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  }

  function expectMenuPortaledToBody() {
    const menu = document.getElementById('sidebar-ctx-menu');
    expect(menu).not.toBeNull();
    expect(menu!.parentElement).toBe(document.body);
    for (const aside of document.querySelectorAll('aside')) {
      expect(aside.contains(menu)).toBe(false);
    }
    expect(menu!.className).toContain('z-[70]');
  }

  it('portals context menu to document.body when right-clicking a sidebar tab', async () => {
    renderAppLayout();

    const links = await screen.findAllByRole('link', { name: /Catatan Uji/i });
    fireEvent.contextMenu(links[0], { clientX: 220, clientY: 160 });

    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    expectMenuPortaledToBody();
  });

  it('portals context menu to document.body when clicking the 3-dots button on a sidebar tab', async () => {
    renderAppLayout();

    const moreButtons = await screen.findAllByRole('button', { name: 'Opsi untuk Catatan Uji' });
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    expectMenuPortaledToBody();
  });

  it('portals context menu to document.body when clicking the 3-dots button on a team tab', async () => {
    renderAppLayout();

    const moreButtons = await screen.findAllByRole('button', { name: 'Opsi untuk Tim Uji' });
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    expectMenuPortaledToBody();
  });

  it('shows 3-dots on hover and opens context menu on right-click and 3-dots click for organization admin', async () => {
    (organizationApi.listMine as any).mockResolvedValue([
      {
        id: 'org-1',
        name: 'Org Alpha',
        description: 'Deskripsi awal',
        avatarUrl: 'https://example.com/org.png',
        createdById: 'user-1',
        order: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        members: [{ id: 'm1', organizationId: 'org-1', userId: 'user-1', role: 'ADMIN', joinedAt: '2026-01-01' }],
      },
      {
        id: 'org-2',
        name: 'Org Beta',
        description: null,
        avatarUrl: null,
        createdById: 'user-1',
        order: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        members: [{ id: 'm2', organizationId: 'org-2', userId: 'user-1', role: 'ADMIN', joinedAt: '2026-01-01' }],
      },
    ]);

    renderAppLayout();

    // Hover button 3-dots exists and has hover reveal classes
    const moreButtons = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha' });
    expect(moreButtons[0].className).toContain('group-hover:opacity-100');
    fireEvent.click(moreButtons[0]);

    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    expectMenuPortaledToBody();

    const menu = document.getElementById('sidebar-ctx-menu')!;
    expect(within(menu).getByRole('menuitem', { name: 'Ubah nama' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Edit deskripsi' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Ganti gambar' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Hapus gambar' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Naik' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Turun' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Arsipkan' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Favorit' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Tambahkan ke shortcut' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Hapus organisasi' })).toBeTruthy();

    // Tutup menu lalu tes klik-kanan pada baris Org Beta (tanpa avatarUrl → tanpa Hapus gambar)
    fireEvent.keyDown(document, { key: 'Escape' });
    const betaLinks = await screen.findAllByRole('link', { name: /Org Beta/i });
    fireEvent.contextMenu(betaLinks[0], { clientX: 200, clientY: 180 });

    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    const betaMenu = document.getElementById('sidebar-ctx-menu')!;
    expect(within(betaMenu).queryByRole('menuitem', { name: 'Hapus gambar' })).toBeNull();
  });

  it('hides admin-only actions for non-admin organization member and disables double-click rename', async () => {
    (organizationApi.listMine as any).mockResolvedValue([
      {
        id: 'org-member',
        name: 'Org Member Only',
        description: null,
        avatarUrl: 'https://example.com/org.png',
        createdById: 'other-user',
        order: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        members: [{ id: 'm1', organizationId: 'org-member', userId: 'user-1', role: 'MEMBER', joinedAt: '2026-01-01' }],
      },
    ]);

    renderAppLayout();

    const links = await screen.findAllByRole('link', { name: /Org Member Only/i });
    fireEvent.doubleClick(links[0]);
    expect(screen.queryByLabelText('Ubah nama organisasi Org Member Only')).toBeNull();

    fireEvent.contextMenu(links[0], { clientX: 200, clientY: 180 });
    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    const menu = document.getElementById('sidebar-ctx-menu')!;
    expect(within(menu).queryByRole('menuitem', { name: 'Ubah nama' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'Edit deskripsi' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'Ganti gambar' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'Hapus gambar' })).toBeNull();
    expect(within(menu).queryByRole('menuitem', { name: 'Hapus organisasi' })).toBeNull();
    expect(within(menu).getByRole('menuitem', { name: 'Naik' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Turun' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Arsipkan' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Favorit' })).toBeTruthy();
    expect(within(menu).getByRole('menuitem', { name: 'Tambahkan ke shortcut' })).toBeTruthy();
  });

  it('supports inline rename, edit description (clearing to null), and avatar upload/remove for organization admin', async () => {
    let currentOrg = {
      id: 'org-1',
      name: 'Org Alpha',
      description: 'Deskripsi lama',
      avatarUrl: 'https://example.com/org.png',
      createdById: 'user-1',
      order: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      members: [{ id: 'm1', organizationId: 'org-1', userId: 'user-1', role: 'ADMIN', joinedAt: '2026-01-01' }],
    };
    (organizationApi.listMine as any).mockImplementation(async () => [currentOrg]);
    (organizationApi.update as any).mockImplementation(async (_id: string, body: any) => {
      currentOrg = { ...currentOrg, ...body };
      return currentOrg;
    });

    renderAppLayout();

    // 1. Rename via context menu
    const moreButtons = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha' });
    fireEvent.click(moreButtons[0]);
    const menu = document.getElementById('sidebar-ctx-menu')!;
    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Ubah nama' }));

    const renameInput = await screen.findByLabelText('Ubah nama organisasi Org Alpha');
    fireEvent.change(renameInput, { target: { value: 'Org Alpha Baru' } });
    fireEvent.keyDown(renameInput, { key: 'Enter' });

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', { name: 'Org Alpha Baru' });
    });

    // 2. Edit deskripsi dan kosongkan -> description: null
    const updatedMoreBtns = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha Baru' });
    fireEvent.click(updatedMoreBtns[0]);
    const menu2 = document.getElementById('sidebar-ctx-menu')!;
    fireEvent.click(within(menu2).getByRole('menuitem', { name: 'Edit deskripsi' }));

    expect(await screen.findByText('Edit deskripsi organisasi')).toBeTruthy();
    const descInput = screen.getByLabelText('Deskripsi organisasi');
    fireEvent.change(descInput, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', { description: null });
    });

    // 3. Hapus gambar -> avatarUrl: null
    const moreBtns3 = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha Baru' });
    fireEvent.click(moreBtns3[0]);
    const menu3 = document.getElementById('sidebar-ctx-menu')!;
    fireEvent.click(within(menu3).getByRole('menuitem', { name: 'Hapus gambar' }));

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', { avatarUrl: null });
    });

    // 4. Ganti gambar -> file upload triggers organizationApi.update with dataUrl
    const moreBtns4 = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha Baru' });
    fireEvent.click(moreBtns4[0]);
    const menu4 = document.getElementById('sidebar-ctx-menu')!;
    fireEvent.click(within(menu4).getByRole('menuitem', { name: 'Ganti gambar' }));

    const fileInputs = document.querySelectorAll('input[type="file"]');
    const file = new File(['img'], 'logo.png', { type: 'image/png' });
    fireEvent.change(fileInputs[0], { target: { files: [file] } });

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', {
        avatarUrl: 'data:image/jpeg;base64,orgavatar',
      });
    });
  });

  it('archives, favorites, shortcuts, and soft-trashes/purges an organization', async () => {
    localStorage.setItem(
      'purrific:presetSections:v2:user-1',
      JSON.stringify(['privat', 'teams', 'organisasi', 'favorit', 'shortcut']),
    );
    localStorage.setItem(
      'purrific:sectionOrder:user-1',
      JSON.stringify(['privat', 'teams', 'organisasi', 'favorit', 'shortcut']),
    );

    const org = {
      id: 'org-1',
      name: 'Org Alpha',
      description: null,
      avatarUrl: null,
      createdById: 'user-1',
      order: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      members: [{ id: 'm1', organizationId: 'org-1', userId: 'user-1', role: 'ADMIN', joinedAt: '2026-01-01' }],
    };
    let orgList = [org];
    (organizationApi.listMine as any).mockImplementation(async () => orgList);
    (organizationApi.remove as any).mockImplementation(async (id: string) => {
      orgList = orgList.filter((o) => o.id !== id);
      return { message: 'Organisasi berhasil dihapus' };
    });

    renderAppLayout('/org/org-1');

    // 1. Favorit & Shortcut via context menu
    const moreButtons = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha' });
    fireEvent.click(moreButtons[0]);
    fireEvent.click(within(document.getElementById('sidebar-ctx-menu')!).getByRole('menuitem', { name: 'Favorit' }));

    const moreButtons2 = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha' });
    fireEvent.click(moreButtons2[0]);
    fireEvent.click(
      within(document.getElementById('sidebar-ctx-menu')!).getByRole('menuitem', {
        name: 'Tambahkan ke shortcut',
      }),
    );

    // Org Alpha now appears in ORGANISASI + FAVORIT + SHORTCUT (2 sidebar instances -> 6 links)
    await waitFor(() => {
      expect(screen.getAllByRole('link', { name: /Org Alpha/i }).length).toBeGreaterThanOrEqual(6);
    });

    // 2. Arsipkan saat sedang melihat /org/org-1 -> pindah ke /notes & tampil "Semua organisasi diarsipkan"
    const moreButtons3 = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha' });
    fireEvent.click(moreButtons3[0]);
    fireEvent.click(within(document.getElementById('sidebar-ctx-menu')!).getByRole('menuitem', { name: 'Arsipkan' }));

    await waitFor(() => {
      expect(screen.getAllByText('Semua organisasi diarsipkan').length).toBeGreaterThan(0);
      expect(screen.getByTestId('notes-home')).toBeTruthy();
    });

    // Keluarkan dari arsip via ArchivePanel
    const archiveBtn = screen.getAllByRole('button', { name: 'Arsip' })[0];
    fireEvent.click(archiveBtn);
    const unarchiveBtn = await screen.findByLabelText('Keluarkan organisasi Org Alpha dari arsip');
    fireEvent.click(unarchiveBtn);

    await waitFor(() => {
      expect(screen.queryByText('Semua organisasi diarsipkan')).toBeNull();
    });

    // 3. Hapus organisasi -> pindah ke Sampah -> Hapus permanen memanggil organizationApi.remove
    const moreButtons4 = await screen.findAllByRole('button', { name: 'Opsi untuk Org Alpha' });
    fireEvent.click(moreButtons4[0]);
    fireEvent.click(
      within(document.getElementById('sidebar-ctx-menu')!).getByRole('menuitem', {
        name: 'Hapus organisasi',
      }),
    );

    expect(await screen.findByText('Pindahkan organisasi "Org Alpha" ke Sampah?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Pindahkan' }));

    await waitFor(() => {
      expect(organizationApi.remove).not.toHaveBeenCalled();
      expect(screen.getAllByText('Belum ada organisasi').length).toBeGreaterThan(0);
    });

    // Buka menu akun -> Sampah -> Hapus permanen
    const accountMenuBtn = screen.getAllByTitle('Menu akun')[0];
    fireEvent.click(accountMenuBtn);
    fireEvent.click(screen.getByRole('menuitem', { name: /Sampah/i }));

    const purgeBtn = await screen.findByLabelText('Hapus permanen Org Alpha');
    fireEvent.click(purgeBtn);

    expect(await screen.findByText('Hapus permanen organisasi "Org Alpha"?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus permanen' }));

    await waitFor(() => {
      expect(organizationApi.remove).toHaveBeenCalledWith('org-1');
    });
  });

  it('grants sidebar rename, description, and avatar actions for org.manage custom role while hiding Hapus organisasi', async () => {
    (organizationApi.listMine as any).mockResolvedValue([
      {
        id: 'org-manage',
        name: 'Org Custom Manage',
        description: 'Deskripsi awal',
        avatarUrl: 'https://example.com/org.png',
        createdById: 'other-user',
        order: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        members: [
          {
            id: 'm1',
            organizationId: 'org-manage',
            userId: 'user-1',
            role: 'MEMBER',
            roleId: 'r-orgmgr',
            orgRole: {
              id: 'r-orgmgr',
              name: 'Pengelola Profil',
              system: null,
              permissions: ['org.manage'],
            },
            joinedAt: '2026-01-01',
          },
        ],
      },
      {
        id: 'org-asisten',
        name: 'Org Asisten NoManage',
        description: null,
        avatarUrl: 'https://example.com/org2.png',
        createdById: 'other-user',
        order: 1,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        members: [
          {
            id: 'm2',
            organizationId: 'org-asisten',
            userId: 'user-1',
            role: 'MEMBER',
            roleId: 'r-asisten',
            orgRole: {
              id: 'r-asisten',
              name: 'Asisten',
              system: null,
              permissions: ['proposal.create', 'task.send', 'team.manage', 'member.manage'],
            },
            joinedAt: '2026-01-01',
          },
        ],
      },
    ]);

    renderAppLayout();

    // 1. Custom role dengan org.manage dapat melihat opsi ubah info & double-click rename, tapi tidak Hapus organisasi
    const manageBtns = await screen.findAllByRole('button', { name: 'Opsi untuk Org Custom Manage' });
    fireEvent.click(manageBtns[0]);
    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    const manageMenu = document.getElementById('sidebar-ctx-menu')!;
    expect(within(manageMenu).getByRole('menuitem', { name: 'Ubah nama' })).toBeTruthy();
    expect(within(manageMenu).getByRole('menuitem', { name: 'Edit deskripsi' })).toBeTruthy();
    expect(within(manageMenu).getByRole('menuitem', { name: 'Ganti gambar' })).toBeTruthy();
    expect(within(manageMenu).getByRole('menuitem', { name: 'Hapus gambar' })).toBeTruthy();
    expect(within(manageMenu).queryByRole('menuitem', { name: 'Hapus organisasi' })).toBeNull();

    // Double-click pada link Org Custom Manage mengaktifkan inline rename
    fireEvent.keyDown(document, { key: 'Escape' });
    const manageLinks = await screen.findAllByRole('link', { name: /Org Custom Manage/i });
    fireEvent.doubleClick(manageLinks[0]);
    expect(screen.getByLabelText('Ubah nama organisasi Org Custom Manage')).toBeTruthy();
    fireEvent.keyDown(screen.getByLabelText('Ubah nama organisasi Org Custom Manage'), { key: 'Escape' });

    // 2. Asisten tanpa org.manage tidak melihat opsi ubah info maupun Hapus organisasi
    const asistenBtns = await screen.findAllByRole('button', { name: 'Opsi untuk Org Asisten NoManage' });
    fireEvent.click(asistenBtns[0]);
    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    const asistenMenu = document.getElementById('sidebar-ctx-menu')!;
    expect(within(asistenMenu).queryByRole('menuitem', { name: 'Ubah nama' })).toBeNull();
    expect(within(asistenMenu).queryByRole('menuitem', { name: 'Edit deskripsi' })).toBeNull();
    expect(within(asistenMenu).queryByRole('menuitem', { name: 'Ganti gambar' })).toBeNull();
    expect(within(asistenMenu).queryByRole('menuitem', { name: 'Hapus gambar' })).toBeNull();
    expect(within(asistenMenu).queryByRole('menuitem', { name: 'Hapus organisasi' })).toBeNull();
  });

  it('gates Favorit and Shortcut organization rename (context menu and double-click) by org.manage permission', async () => {
    localStorage.setItem(
      'purrific:presetSections:v2:user-1',
      JSON.stringify(['privat', 'teams', 'organisasi', 'favorit', 'shortcut']),
    );
    localStorage.setItem(
      'purrific:sectionOrder:user-1',
      JSON.stringify(['privat', 'teams', 'organisasi', 'favorit', 'shortcut']),
    );
    localStorage.setItem('purrific:favorites:user-1', JSON.stringify(['org-manage', 'org-nomgr']));
    localStorage.setItem(
      'purrific:shortcuts:user-1',
      JSON.stringify([
        { id: 'sc-manage', kind: 'org', ref: 'org-manage' },
        { id: 'sc-nomgr', kind: 'org', ref: 'org-nomgr' },
      ]),
    );

    const orgManage = {
      id: 'org-manage',
      name: 'Org Manage',
      description: null,
      avatarUrl: null,
      createdById: 'other-user',
      order: 0,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      members: [
        {
          id: 'm1',
          organizationId: 'org-manage',
          userId: 'user-1',
          role: 'MEMBER',
          roleId: 'r-orgmgr',
          orgRole: {
            id: 'r-orgmgr',
            name: 'Pengelola',
            system: null,
            permissions: ['org.manage'],
          },
          joinedAt: '2026-01-01',
        },
      ],
    };
    const orgNoManage = {
      id: 'org-nomgr',
      name: 'Org NoManage',
      description: null,
      avatarUrl: null,
      createdById: 'other-user',
      order: 1,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      members: [
        {
          id: 'm2',
          organizationId: 'org-nomgr',
          userId: 'user-1',
          role: 'MEMBER',
          roleId: 'r-asisten',
          orgRole: {
            id: 'r-asisten',
            name: 'Asisten',
            system: null,
            permissions: ['proposal.create', 'task.send', 'team.manage', 'member.manage'],
          },
          joinedAt: '2026-01-01',
        },
      ],
    };
    let currentOrgs = [orgManage, orgNoManage];
    (organizationApi.listMine as any).mockImplementation(async () => currentOrgs);
    (organizationApi.update as any).mockImplementation(async (id: string, body: any) => {
      currentOrgs = currentOrgs.map((o) => (o.id === id ? { ...o, ...body } : o));
      return currentOrgs.find((o) => o.id === id);
    });

    renderAppLayout();

    const favHeaders = await screen.findAllByText('FAVORIT');
    const shortcutHeaders = await screen.findAllByText('SHORTCUT');
    const favSection = favHeaders[0].closest('div[style]') as HTMLElement;
    const shortcutSection = shortcutHeaders[0].closest('div[style]') as HTMLElement;

    await waitFor(() => {
      expect(within(favSection).getByRole('link', { name: /Org Manage/i })).toBeTruthy();
      expect(within(favSection).getByRole('link', { name: /Org NoManage/i })).toBeTruthy();
      expect(within(shortcutSection).getByRole('link', { name: /Org Manage/i })).toBeTruthy();
      expect(within(shortcutSection).getByRole('link', { name: /Org NoManage/i })).toBeTruthy();
    });

    // 1. Favorit without org.manage: no Ubah nama menu item & double-click blocked
    fireEvent.click(within(favSection).getByRole('button', { name: 'Opsi untuk Org NoManage' }));
    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    expect(within(document.getElementById('sidebar-ctx-menu')!).queryByRole('menuitem', { name: 'Ubah nama' })).toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });

    fireEvent.doubleClick(within(favSection).getByRole('link', { name: /Org NoManage/i }));
    expect(within(favSection).queryByLabelText('Ubah nama Org NoManage')).toBeNull();

    // 2. Shortcut without org.manage: no Ubah nama menu item & double-click blocked
    fireEvent.click(within(shortcutSection).getByRole('button', { name: 'Opsi untuk Org NoManage' }));
    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    expect(within(document.getElementById('sidebar-ctx-menu')!).queryByRole('menuitem', { name: 'Ubah nama' })).toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });

    fireEvent.doubleClick(within(shortcutSection).getByRole('link', { name: /Org NoManage/i }));
    expect(within(shortcutSection).queryByLabelText('Ubah nama Org NoManage')).toBeNull();

    // 3. Favorit with org.manage: double-click and Ubah nama context menu both enable inline rename
    fireEvent.doubleClick(within(favSection).getByRole('link', { name: /Org Manage/i }));
    const favDblInput = await within(favSection).findByLabelText('Ubah nama Org Manage');
    fireEvent.keyDown(favDblInput, { key: 'Escape' });

    fireEvent.click(within(favSection).getByRole('button', { name: 'Opsi untuk Org Manage' }));
    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    fireEvent.click(within(document.getElementById('sidebar-ctx-menu')!).getByRole('menuitem', { name: 'Ubah nama' }));
    const favCtxInput = await within(favSection).findByLabelText('Ubah nama Org Manage');
    fireEvent.keyDown(favCtxInput, { key: 'Escape' });

    // 4. Shortcut with org.manage: double-click and Ubah nama context menu both enable inline rename & commit
    fireEvent.doubleClick(within(shortcutSection).getByRole('link', { name: /Org Manage/i }));
    const scDblInput = await within(shortcutSection).findByLabelText('Ubah nama Org Manage');
    fireEvent.keyDown(scDblInput, { key: 'Escape' });

    fireEvent.click(within(shortcutSection).getByRole('button', { name: 'Opsi untuk Org Manage' }));
    await waitFor(() => {
      expect(document.getElementById('sidebar-ctx-menu')).not.toBeNull();
    });
    fireEvent.click(within(document.getElementById('sidebar-ctx-menu')!).getByRole('menuitem', { name: 'Ubah nama' }));
    const scCtxInput = await within(shortcutSection).findByLabelText('Ubah nama Org Manage');
    fireEvent.change(scCtxInput, { target: { value: 'Org Manage Renamed' } });
    fireEvent.keyDown(scCtxInput, { key: 'Enter' });

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-manage', { name: 'Org Manage Renamed' });
    });
  });

  it('opens CreateTeamModal directly when clicking sidebar "Tim baru" without join-by-code dialog', async () => {
    renderAppLayout();

    const addTeamButtons = await screen.findAllByRole('button', { name: 'Tim baru' });
    fireEvent.click(addTeamButtons[0]);

    expect(await screen.findByRole('dialog', { name: 'Buat tim baru' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Buat tim baru' })).toBeTruthy();
    expect(
      screen.getByText(
        'Kamu bisa mengundang anggota lewat link undangan terenkripsi atau email setelah tim dibuat.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText('Masuk tim dengan kode')).toBeNull();
    expect(screen.queryByText('Gabung tim dengan kode')).toBeNull();
    expect(screen.queryByText('Pilih cara membuat atau gabung tim.')).toBeNull();
    expect(screen.queryByLabelText('Kode tim')).toBeNull();
  });

  it('opens CreateTeamModal directly when clicking "+ Buat tim" in empty teams state', async () => {
    (teamApi.listMyTeams as any).mockResolvedValue([]);
    renderAppLayout();

    const emptyAddButtons = await screen.findAllByRole('button', { name: '+ Buat tim' });
    fireEvent.click(emptyAddButtons[0]);

    expect(await screen.findByRole('dialog', { name: 'Buat tim baru' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: '← Kembali' })).toBeNull();
    expect(screen.queryByText('Masuk tim dengan kode')).toBeNull();
    expect(screen.queryByLabelText('Kode tim')).toBeNull();
  });
});
