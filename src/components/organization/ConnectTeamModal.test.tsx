import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ConnectTeamModal from './ConnectTeamModal';
import { teamApi } from '@/api/teams';
import { organizationApi } from '@/api/organizations';

vi.mock('@/api/teams', () => ({
  teamApi: {
    listMyTeams: vi.fn(),
  },
}));

vi.mock('@/api/organizations', () => ({
  organizationApi: {
    connectTeams: vi.fn(),
  },
}));

describe('ConnectTeamModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  const sampleTeams = [
    {
      id: 'team-connected',
      name: 'Tim Sudah Terhubung',
      members: [{ id: 'm1', userId: 'u1', teamId: 'team-connected', role: 'ADMIN' as const }],
      projects: [{ id: 'p0', teamId: 'team-connected', name: 'P0', status: 'ACTIVE' as const }],
    },
    {
      id: 'team-design',
      name: 'Tim Desain Kreatif',
      members: [
        { id: 'm2', userId: 'u1', teamId: 'team-design', role: 'ADMIN' as const },
        { id: 'm3', userId: 'u2', teamId: 'team-design', role: 'MEMBER' as const },
      ],
      projects: [{ id: 'p1', teamId: 'team-design', name: 'Redesign', status: 'ACTIVE' as const }],
    },
    {
      id: 'team-eng',
      name: 'Tim Engineering',
      members: [
        { id: 'm4', userId: 'u1', teamId: 'team-eng', role: 'ADMIN' as const },
        { id: 'm5', userId: 'u3', teamId: 'team-eng', role: 'MEMBER' as const },
        { id: 'm6', userId: 'u4', teamId: 'team-eng', role: 'MEMBER' as const },
      ],
      projects: [],
    },
  ];

  it('lists unconnected teams with member and active project counts, supports search and multi-select batch connect', async () => {
    vi.mocked(teamApi.listMyTeams).mockResolvedValue(sampleTeams as any);
    vi.mocked(organizationApi.connectTeams).mockResolvedValue([] as any);
    const onConnected = vi.fn();
    const onClose = vi.fn();

    render(
      <ConnectTeamModal
        organizationId="org-1"
        connectedTeamIds={['team-connected']}
        onClose={onClose}
        onConnected={onConnected}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Tim Desain Kreatif')).toBeTruthy();
    });

    // Sudah terhubung tidak ditampilkan di daftar pilih
    expect(screen.queryByText('Tim Sudah Terhubung')).toBeNull();
    expect(screen.getByText('Tim Engineering')).toBeTruthy();
    expect(screen.getByText(/2 Anggota · 1 Project/i)).toBeTruthy();
    expect(screen.getByText(/3 Anggota · 0 Project/i)).toBeTruthy();

    // Filter pencarian
    const search = screen.getByPlaceholderText(/Cari nama tim/i);
    fireEvent.change(search, { target: { value: 'Desain' } });
    expect(screen.getByText('Tim Desain Kreatif')).toBeTruthy();
    expect(screen.queryByText('Tim Engineering')).toBeNull();

    // Pilih Tim Desain Kreatif
    fireEvent.click(screen.getByRole('checkbox', { name: /Tim Desain Kreatif/i }));

    // Bersihkan pencarian lalu pilih Tim Engineering juga
    fireEvent.change(search, { target: { value: '' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /Tim Engineering/i }));

    const submitBtn = screen.getByRole('button', { name: /Hubungkan 2 Tim/i });
    expect((submitBtn as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(organizationApi.connectTeams).toHaveBeenCalledWith('org-1', ['team-design', 'team-eng']);
      expect(onConnected).toHaveBeenCalledTimes(1);
    });
  });

  it('shows clear message when all user teams are already connected', async () => {
    vi.mocked(teamApi.listMyTeams).mockResolvedValue([sampleTeams[0]] as any);

    render(
      <ConnectTeamModal
        organizationId="org-1"
        connectedTeamIds={['team-connected']}
        onClose={vi.fn()}
        onConnected={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/Semua tim Anda sudah terhubung ke organisasi ini/i)).toBeTruthy();
    });
  });
});
