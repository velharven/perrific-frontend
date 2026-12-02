import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { teamApi } from '@/api/teams';
import { PurrificBrandLoader } from '@/components/ui/loading';
import type { JoinRequest } from '@/types';

const inFlightJoinRequests = new Map<string, Promise<JoinRequest>>();

function apiMessage(e: unknown, fallback: string): string {
  if (typeof e === 'object' && e !== null && 'response' in e) {
    const r = (e as { response?: { data?: { message?: unknown } } }).response;
    if (typeof r?.data?.message === 'string' && r.data.message) return r.data.message;
  }
  return fallback;
}

// Dibuka dari link invite /join/:token (butuh login; ProtectedRoute + ?next=
// mengantar balik ke sini otomatis). Mengirim permintaan bergabung;
// admin menyetujui dari tab Persetujuan.
export default function JoinPage() {
  const { token: paramToken, code } = useParams<{ token?: string; code?: string }>();
  const normalizedToken = (paramToken ?? code)?.trim() ?? '';
  const [error, setError] = useState<string | null>(null);
  const [pendingTeam, setPendingTeam] = useState<string | null>(null);

  useEffect(() => {
    setPendingTeam(null);
    setError(null);
    if (!normalizedToken) {
      setError('Link undangan tidak valid.');
      return;
    }

    let active = true;
    const existing = inFlightJoinRequests.get(normalizedToken);
    const request =
      existing ??
      teamApi.joinTeam(normalizedToken).finally(() => {
        if (inFlightJoinRequests.get(normalizedToken) === request) {
          inFlightJoinRequests.delete(normalizedToken);
        }
      });

    if (!existing) {
      inFlightJoinRequests.set(normalizedToken, request);
    }

    request
      .then((req) => {
        if (active) setPendingTeam(req.team?.name ?? 'tim');
      })
      .catch((e: unknown) => {
        if (active) setError(apiMessage(e, 'Gagal bergabung ke tim. Coba lagi.'));
      });

    return () => {
      active = false;
    };
  }, [normalizedToken]);

  if (pendingTeam) {
    return (
      <div className="mx-auto flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="font-manrope text-base font-bold text-perrific-graphite">Permintaan terkirim</p>
        <p className="font-manrope text-sm text-gray-500">
          Menunggu persetujuan admin untuk bergabung ke {pendingTeam}.
        </p>
        <Link
          to="/notes"
          className="rounded-full bg-perrific-graphite px-5 py-2 font-manrope text-xs font-semibold text-white transition hover:brightness-110"
        >
          Ke catatan
        </Link>
      </div>
    );
  }

  if (!error) {
    return <PurrificBrandLoader message="Bergabung ke tim..." />;
  }

  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-sm flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="font-manrope text-base font-bold text-perrific-graphite">Tidak bisa bergabung</p>
      <p className="font-manrope text-sm text-gray-500">{error}</p>
      <Link
        to="/notes"
        className="rounded-full bg-perrific-graphite px-5 py-2 font-manrope text-xs font-semibold text-white transition hover:brightness-110"
      >
        Ke catatan
      </Link>
    </div>
  );
}
