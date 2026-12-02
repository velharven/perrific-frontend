import { useState } from 'react';
import { teamApi } from '@/api/teams';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { showToast } from '@/components/ui/Toast';
import { buildJoinLink, formatExpiryText, INVITE_PRESETS, matchPreset } from '@/lib/invite';
import type { Team } from '@/types';

export interface TeamInviteLinkControlsProps {
  team: Team;
  showManageControls?: boolean;
  onTeamUpdated?: (updated: Team) => void;
}

const DEFAULT_REGEN_HOURS = 24 * 7;

function resolveRegeneratedExpiryHours(expiresAt: string | null | undefined, isExpired: boolean): number | null {
  if (expiresAt == null) return null;
  if (isExpired) return DEFAULT_REGEN_HOURS;
  return Math.max(1, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 3600_000));
}

/**
 * Kontrol link undangan tim terenkripsi (`inviteToken`) yang dipakai bersama
 * di overview tim/project (mode ringkas) dan halaman settings (mode kelola).
 */
export default function TeamInviteLinkControls({
  team,
  showManageControls = false,
  onTeamUpdated,
}: TeamInviteLinkControlsProps) {
  const [savingInvite, setSavingInvite] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);

  const joinLink = buildJoinLink(team.inviteToken);
  const isExpired =
    team.inviteExpiresAt != null && new Date(team.inviteExpiresAt).getTime() <= Date.now();
  const canCopy = Boolean(joinLink) && !isExpired;
  const activePreset = joinLink && !isExpired ? matchPreset(team.inviteExpiresAt) : undefined;

  async function handleCopyLink() {
    if (!canCopy) return;
    try {
      await navigator.clipboard.writeText(joinLink);
      showToast('Link invite disalin.');
    } catch {
      showToast('Gagal menyalin. Salin manual dari layar.');
    }
  }

  async function applyInviteUpdate(
    body: { expiresInHours: number | null; regenerate?: boolean },
    successMessage: string,
    errorMessage: string,
    onSuccess?: () => void,
  ) {
    setSavingInvite(true);
    try {
      const updated = await teamApi.updateInvite(team.id, body);
      onTeamUpdated?.(updated);
      onSuccess?.();
      showToast(successMessage);
    } catch {
      showToast(errorMessage);
    } finally {
      setSavingInvite(false);
    }
  }

  async function handlePreset(hours: number | null) {
    await applyInviteUpdate(
      { expiresInHours: hours },
      'Masa berlaku invite diperbarui.',
      'Gagal memperbarui masa berlaku.',
    );
  }

  async function handleDeactivate() {
    await applyInviteUpdate(
      { expiresInHours: 0 },
      'Invite dinonaktifkan. Link tidak berlaku lagi.',
      'Gagal menonaktifkan invite.',
    );
  }

  async function handleRegenerate() {
    if (savingInvite) return;
    const remaining = resolveRegeneratedExpiryHours(team.inviteExpiresAt, isExpired);
    await applyInviteUpdate(
      { expiresInHours: remaining, regenerate: true },
      'Link invite baru dibuat. Link lama tidak berlaku.',
      'Gagal membuat link baru.',
      () => setConfirmRegen(false),
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] tracking-widest text-perrific-graphite/40">LINK INVITE</p>
        {joinLink ? (
          <div className="flex items-center gap-2">
            <input
              readOnly
              aria-label="Link invite"
              value={joinLink}
              onFocus={(e) => e.target.select()}
              className="min-w-0 flex-1 truncate rounded-[10px] border border-perrific-line bg-gray-50 px-3 py-2 font-manrope text-xs text-perrific-graphite focus:border-perrific-violet focus:outline-none"
            />
            <button
              type="button"
              disabled={!canCopy}
              onClick={() => void handleCopyLink()}
              className="shrink-0 rounded-lg px-2 py-2 font-manrope text-xs font-semibold text-perrific-violet transition hover:bg-perrific-violet/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Salin link
            </button>
          </div>
        ) : (
          <p className="rounded-[10px] border border-dashed border-perrific-line bg-gray-50 px-3 py-2 font-manrope text-xs text-gray-500">
            Link undangan belum tersedia atau dinonaktifkan.
          </p>
        )}
        {(joinLink || isExpired) && (
          <p
            className={`font-manrope text-xs ${
              isExpired ? 'font-semibold text-red-600' : 'text-gray-500'
            }`}
          >
            {formatExpiryText(team.inviteExpiresAt)}
          </p>
        )}
      </div>

      {showManageControls && (
        <>
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] tracking-widest text-perrific-graphite/40">
              MASA BERLAKU
            </p>
            <div className="flex flex-wrap gap-1.5">
              {INVITE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  disabled={savingInvite}
                  onClick={() => void handlePreset(p.hours)}
                  className={`rounded-full px-3 py-1.5 font-manrope text-xs font-semibold transition disabled:opacity-50 ${
                    activePreset === p.hours
                      ? 'bg-perrific-graphite text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                disabled={savingInvite || isExpired || !joinLink}
                onClick={() => void handleDeactivate()}
                className="rounded-full bg-red-50 px-3 py-1.5 font-manrope text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
              >
                Nonaktifkan
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
            <p className="font-manrope text-xs text-gray-500">
              Link baru membuat link lama tidak berlaku.
            </p>
            <button
              type="button"
              disabled={savingInvite}
              onClick={() => setConfirmRegen(true)}
              className="shrink-0 rounded-full border border-perrific-line px-3 py-1.5 font-manrope text-xs font-semibold text-perrific-graphite transition hover:bg-gray-50 disabled:opacity-50"
            >
              Buat link baru
            </button>
          </div>

          <ConfirmModal
            open={confirmRegen}
            title="Buat link invite baru?"
            message="Link lama langsung tidak berlaku. Anggota yang sudah bergabung tidak terpengaruh."
            confirmLabel="Buat baru"
            onCancel={() => !savingInvite && setConfirmRegen(false)}
            onConfirm={() => void handleRegenerate()}
          />
        </>
      )}
    </div>
  );
}
