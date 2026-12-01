import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AppLayout from './AppLayout';
import { teamApi } from '@/api/teams';
import { noteApi } from '@/api/notes';
import { notificationApi } from '@/api/notifications';
import { organizationApi } from '@/api/organizations';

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

  function renderAppLayout() {
    return render(
      <MemoryRouter initialEntries={['/notes/note-1']}>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route path="notes/:noteId" element={<div data-testid="main-page">Halaman</div>} />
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
});
