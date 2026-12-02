import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TeamInviteLinkControls from './TeamInviteLinkControls';
import { teamApi } from '@/api/teams';
import { showToast } from '@/components/ui/Toast';
import { buildJoinLink } from '@/lib/invite';
import type { Team } from '@/types';

vi.mock('@/api/teams', () => ({
  teamApi: {
    updateInvite: vi.fn(),
  },
}));

vi.mock('@/components/ui/Toast', () => ({
  showToast: vi.fn(),
}));

describe('TeamInviteLinkControls', () => {
  const writeTextMock = vi.fn().mockResolvedValue(undefined);

  const baseTeam: Team = {
    id: 'team-1',
    name: 'Tim Produk',
    inviteCode: null,
    inviteToken: 'enc_v1_token_abc',
    inviteExpiresAt: null,
    canManageInvite: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders compact variant with encrypted LINK INVITE URL, copy button, and expiry without manage controls or plaintext code', async () => {
    render(<TeamInviteLinkControls team={{ ...baseTeam, inviteCode: 'PLAIN999' }} />);

    expect(screen.getByText('LINK INVITE')).toBeTruthy();
    expect(screen.queryByText(/KODE TIM/i)).toBeNull();
    expect(screen.queryByText(/PLAIN999/)).toBeNull();
    expect(screen.queryByDisplayValue(/PLAIN999/)).toBeNull();

    const expectedUrl = buildJoinLink('enc_v1_token_abc');
    const linkInput = screen.getByLabelText('Link invite') as HTMLInputElement;
    expect(linkInput.readOnly).toBe(true);
    expect(linkInput.value).toBe(expectedUrl);
    expect(screen.getByText('Tanpa batas waktu')).toBeTruthy();

    // Compact variant must not show settings management controls
    expect(screen.queryByText('MASA BERLAKU')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Nonaktifkan' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Buat link baru' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Salin link' }));

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(expectedUrl);
      expect(showToast).toHaveBeenCalledWith('Link invite disalin.');
    });
  });

  it('handles missing or empty inviteToken gracefully without building /join/undefined or falling back to inviteCode', () => {
    const { rerender } = render(
      <TeamInviteLinkControls
        team={{ ...baseTeam, inviteToken: null, inviteCode: 'SHOULD_NOT_SHOW' }}
      />,
    );

    expect(screen.getByText('LINK INVITE')).toBeTruthy();
    expect(screen.getByText(/belum tersedia|dinonaktifkan/i)).toBeTruthy();
    expect(screen.queryByLabelText('Link invite')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Salin link' })).toBeNull();
    expect(screen.queryByText(/undefined/i)).toBeNull();
    expect(screen.queryByText(/SHOULD_NOT_SHOW/)).toBeNull();

    rerender(
      <TeamInviteLinkControls
        team={{ ...baseTeam, inviteToken: '   ', inviteCode: 'SHOULD_NOT_SHOW' }}
      />,
    );
    expect(screen.queryByLabelText('Link invite')).toBeNull();
    expect(screen.queryByText(/SHOULD_NOT_SHOW/)).toBeNull();
  });

  it('disables Salin link and shows expired notice when inviteExpiresAt is in the past', () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    render(
      <TeamInviteLinkControls
        team={{ ...baseTeam, inviteExpiresAt: pastIso }}
        showManageControls
      />,
    );

    expect(screen.getByText('Sudah kedaluwarsa')).toBeTruthy();
    const copyBtn = screen.getByRole('button', { name: 'Salin link' }) as HTMLButtonElement;
    expect(copyBtn.disabled).toBe(true);
    const deactivateBtn = screen.getByRole('button', { name: 'Nonaktifkan' }) as HTMLButtonElement;
    expect(deactivateBtn.disabled).toBe(true);

    fireEvent.click(copyBtn);
    expect(writeTextMock).not.toHaveBeenCalled();
  });

  it('updates expiry preset and deactivates invite via teamApi.updateInvite in settings variant', async () => {
    const updated24h: Team = {
      ...baseTeam,
      inviteToken: 'enc_v1_token_24h',
      inviteExpiresAt: new Date(Date.now() + 24 * 3600_000).toISOString(),
    };
    const deactivated: Team = {
      ...baseTeam,
      inviteExpiresAt: new Date(Date.now() - 1000).toISOString(),
    };

    (teamApi.updateInvite as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce(updated24h)
      .mockResolvedValueOnce(deactivated);

    const onTeamUpdated = vi.fn();
    render(
      <TeamInviteLinkControls
        team={baseTeam}
        showManageControls
        onTeamUpdated={onTeamUpdated}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '24 jam' }));

    await waitFor(() => {
      expect(teamApi.updateInvite).toHaveBeenCalledWith('team-1', { expiresInHours: 24 });
      expect(onTeamUpdated).toHaveBeenCalledWith(updated24h);
      expect(showToast).toHaveBeenCalledWith('Masa berlaku invite diperbarui.');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Nonaktifkan' }));

    await waitFor(() => {
      expect(teamApi.updateInvite).toHaveBeenCalledWith('team-1', { expiresInHours: 0 });
      expect(onTeamUpdated).toHaveBeenCalledWith(deactivated);
      expect(showToast).toHaveBeenCalledWith('Invite dinonaktifkan. Link tidak berlaku lagi.');
    });
  });

  it('confirms and regenerates encrypted inviteToken via "Buat link baru" without exposing inviteCode', async () => {
    const regeneratedTeam: Team = {
      ...baseTeam,
      inviteCode: null,
      inviteToken: 'enc_v1_regenerated_xyz',
      inviteExpiresAt: null,
    };
    (teamApi.updateInvite as ReturnType<typeof vi.fn>).mockResolvedValue(regeneratedTeam);

    function Harness() {
      const [team, setTeam] = useState<Team>(baseTeam);
      return <TeamInviteLinkControls team={team} showManageControls onTeamUpdated={setTeam} />;
    }

    render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: 'Buat link baru' }));

    expect(screen.getByRole('alertdialog')).toBeTruthy();
    expect(screen.getByText('Buat link invite baru?')).toBeTruthy();
    expect(teamApi.updateInvite).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Buat baru' }));

    await waitFor(() => {
      expect(teamApi.updateInvite).toHaveBeenCalledWith('team-1', {
        expiresInHours: null,
        regenerate: true,
      });
      expect(showToast).toHaveBeenCalledWith('Link invite baru dibuat. Link lama tidak berlaku.');
    });

    await waitFor(() => {
      const linkInput = screen.getByLabelText('Link invite') as HTMLInputElement;
      expect(linkInput.value).toBe(buildJoinLink('enc_v1_regenerated_xyz'));
    });
    expect(screen.queryByText(/KODE TIM/i)).toBeNull();
  });

  it('disables Salin link and shows expired notice in compact mode when expired', () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    render(
      <TeamInviteLinkControls
        team={{ ...baseTeam, inviteExpiresAt: pastIso }}
        showManageControls={false}
      />,
    );

    expect(screen.getByText('Sudah kedaluwarsa')).toBeTruthy();
    const copyBtn = screen.getByRole('button', { name: 'Salin link' }) as HTMLButtonElement;
    expect(copyBtn.disabled).toBe(true);
    fireEvent.click(copyBtn);
    expect(writeTextMock).not.toHaveBeenCalled();

    expect(screen.queryByText('MASA BERLAKU')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Nonaktifkan' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Buat link baru' })).toBeNull();
  });

  it('reactivates an expired invite with 168h expiry when regenerated via "Buat link baru" or preset click', async () => {
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    const reactivatedByRegen: Team = {
      ...baseTeam,
      inviteToken: 'enc_v1_reactivated',
      inviteExpiresAt: new Date(Date.now() + 168 * 3600_000).toISOString(),
    };
    const reactivatedByPreset: Team = {
      ...baseTeam,
      inviteToken: 'enc_v1_preset_7d',
      inviteExpiresAt: new Date(Date.now() + 168 * 3600_000).toISOString(),
    };

    (teamApi.updateInvite as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce(reactivatedByRegen)
      .mockResolvedValueOnce(reactivatedByPreset);

    function Harness() {
      const [team, setTeam] = useState<Team>({ ...baseTeam, inviteExpiresAt: pastIso });
      return <TeamInviteLinkControls team={team} showManageControls onTeamUpdated={setTeam} />;
    }

    render(<Harness />);

    fireEvent.click(screen.getByRole('button', { name: 'Buat link baru' }));
    fireEvent.click(screen.getByRole('button', { name: 'Buat baru' }));

    await waitFor(() => {
      expect(teamApi.updateInvite).toHaveBeenCalledWith('team-1', {
        expiresInHours: 168,
        regenerate: true,
      });
      const copyBtn = screen.getByRole('button', { name: 'Salin link' }) as HTMLButtonElement;
      expect(copyBtn.disabled).toBe(false);
    });

    fireEvent.click(screen.getByRole('button', { name: '7 hari' }));

    await waitFor(() => {
      expect(teamApi.updateInvite).toHaveBeenCalledWith('team-1', { expiresInHours: 168 });
      expect(showToast).toHaveBeenCalledWith('Masa berlaku invite diperbarui.');
    });
  });

  it('shows error toasts when clipboard write or updateInvite fails', async () => {
    writeTextMock.mockRejectedValueOnce(new Error('Clipboard blocked'));
    (teamApi.updateInvite as ReturnType<typeof vi.fn>).mockRejectedValue(new Error('Network error'));

    render(<TeamInviteLinkControls team={baseTeam} showManageControls />);

    fireEvent.click(screen.getByRole('button', { name: 'Salin link' }));
    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith('Gagal menyalin. Salin manual dari layar.');
    });

    fireEvent.click(screen.getByRole('button', { name: '1 jam' }));
    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith('Gagal memperbarui masa berlaku.');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Nonaktifkan' }));
    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith('Gagal menonaktifkan invite.');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Buat link baru' }));
    fireEvent.click(screen.getByRole('button', { name: 'Buat baru' }));
    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith('Gagal membuat link baru.');
    });
  });
});
