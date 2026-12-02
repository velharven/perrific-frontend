import { StrictMode } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import JoinPage from './JoinPage';
import { teamApi } from '@/api/teams';

vi.mock('@/api/teams', () => ({
  teamApi: {
    joinTeam: vi.fn(),
  },
}));

describe('JoinPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('submits encrypted invite token and shows pending admin approval view', async () => {
    (teamApi.joinTeam as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 'jr-1',
      teamId: 'team-1',
      userId: 'user-1',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      team: { id: 'team-1', name: 'Tim Alpha' },
    });

    render(
      <MemoryRouter initialEntries={['/join/enc_v1_token_xyz']}>
        <Routes>
          <Route path="/join/:code" element={<JoinPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(teamApi.joinTeam).toHaveBeenCalledWith('enc_v1_token_xyz');
      expect(screen.getByText('Permintaan terkirim')).toBeTruthy();
      expect(screen.getByText(/Menunggu persetujuan admin untuk bergabung ke Tim Alpha/)).toBeTruthy();
    });
  });

  it('shows "Link undangan tidak valid." when token parameter is missing', () => {
    render(
      <MemoryRouter initialEntries={['/join']}>
        <Routes>
          <Route path="/join" element={<JoinPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Link undangan tidak valid.')).toBeTruthy();
    expect(teamApi.joinTeam).not.toHaveBeenCalled();
  });

  it('deduplicates StrictMode double-invocation so joinTeam runs once and shows PENDING confirmation', async () => {
    (teamApi.joinTeam as ReturnType<typeof vi.fn>).mockResolvedValue({
      id: 'jr-strict-1',
      teamId: 'team-1',
      userId: 'user-1',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      team: { id: 'team-1', name: 'Tim Strict' },
    });

    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/join/enc_v1_strict_tok']}>
          <Routes>
            <Route path="/join/:code" element={<JoinPage />} />
          </Routes>
        </MemoryRouter>
      </StrictMode>,
    );

    await waitFor(() => {
      expect(screen.getByText('Permintaan terkirim')).toBeTruthy();
      expect(screen.getByText(/Menunggu persetujuan admin untuk bergabung ke Tim Strict/)).toBeTruthy();
    });
    expect(teamApi.joinTeam).toHaveBeenCalledTimes(1);
    expect(teamApi.joinTeam).toHaveBeenCalledWith('enc_v1_strict_tok');
  });

  it('displays backend error message under "Tidak bisa bergabung" when joinTeam rejects', async () => {
    (teamApi.joinTeam as ReturnType<typeof vi.fn>).mockRejectedValue({
      response: {
        status: 409,
        data: { message: 'Permintaan bergabungmu masih menunggu persetujuan admin.' },
      },
    });

    render(
      <MemoryRouter initialEntries={['/join/enc_v1_err_tok']}>
        <Routes>
          <Route path="/join/:code" element={<JoinPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Tidak bisa bergabung')).toBeTruthy();
      expect(screen.getByText('Permintaan bergabungmu masih menunggu persetujuan admin.')).toBeTruthy();
    });
  });

  it('resets stale pendingTeam and error state when navigating to a new token route', async () => {
    (teamApi.joinTeam as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce({
        id: 'jr-1',
        teamId: 'team-1',
        userId: 'user-1',
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        team: { id: 'team-1', name: 'Tim Pertama' },
      })
      .mockRejectedValueOnce({
        response: {
          status: 400,
          data: { message: 'Link undangan tidak valid atau bukan link terenkripsi.' },
        },
      });

    function NavHarness() {
      const navigate = useNavigate();
      return (
        <>
          <button type="button" onClick={() => navigate('/join/enc_v1_second')}>
            Go second
          </button>
          <Routes>
            <Route path="/join/:code" element={<JoinPage />} />
          </Routes>
        </>
      );
    }

    render(
      <MemoryRouter initialEntries={['/join/enc_v1_first']}>
        <NavHarness />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/Menunggu persetujuan admin untuk bergabung ke Tim Pertama/)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Go second' }));

    await waitFor(() => {
      expect(screen.getByText('Tidak bisa bergabung')).toBeTruthy();
      expect(screen.getByText('Link undangan tidak valid atau bukan link terenkripsi.')).toBeTruthy();
      expect(screen.queryByText(/Tim Pertama/)).toBeNull();
    });
  });
});
