import { useEffect, useMemo, useState } from 'react';
import { teamApi } from '@/api/teams';
import { organizationApi } from '@/api/organizations';
import ModalShell from '@/components/ui/ModalShell';
import { showToast } from '@/components/ui/Toast';
import { Check, FolderKanban, Link2, Loader2, Search, Users, X } from 'lucide-react';
import type { Team } from '@/types';

interface ConnectTeamModalProps {
  organizationId: string;
  connectedTeamIds: string[];
  trashedTeamIds?: Set<string>;
  onClose: () => void;
  onConnected: () => void;
}

/** Modal multi-select untuk menghubungkan satu atau beberapa tim ke organisasi. */
export default function ConnectTeamModal({
  organizationId,
  connectedTeamIds,
  trashedTeamIds,
  onClose,
  onConnected,
}: ConnectTeamModalProps) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    teamApi
      .listMyTeams()
      .then((data) => {
        if (!active) return;
        setTeams(data);
      })
      .catch(() => {
        if (!active) return;
        setTeams([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const connectedSet = useMemo(() => new Set(connectedTeamIds), [connectedTeamIds]);

  const nonTrashedTeams = useMemo(
    () => teams.filter((t) => !trashedTeamIds?.has(t.id)),
    [teams, trashedTeamIds],
  );

  const availableTeams = useMemo(
    () => nonTrashedTeams.filter((t) => !connectedSet.has(t.id)),
    [nonTrashedTeams, connectedSet],
  );

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return availableTeams;
    return availableTeams.filter((t) => t.name.toLowerCase().includes(q));
  }, [availableTeams, search]);

  const allFilteredSelected =
    filteredTeams.length > 0 && filteredTeams.every((t) => selectedIds.includes(t.id));

  function toggleTeam(teamId: string) {
    if (submitting) return;
    setSelectedIds((prev) =>
      prev.includes(teamId) ? prev.filter((id) => id !== teamId) : [...prev, teamId],
    );
  }

  function toggleSelectAllFiltered() {
    if (submitting || filteredTeams.length === 0) return;
    const filteredIds = filteredTeams.map((t) => t.id);
    setSelectedIds((prev) => {
      if (allFilteredSelected) {
        return prev.filter((id) => !filteredIds.includes(id));
      }
      const next = new Set(prev);
      for (const id of filteredIds) next.add(id);
      return Array.from(next);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validIds = selectedIds.filter((id) => availableTeams.some((t) => t.id === id));
    if (validIds.length === 0) {
      setError('Pilih minimal satu tim untuk dihubungkan.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await organizationApi.connectTeams(organizationId, validIds);
      showToast(
        validIds.length === 1
          ? 'Tim berhasil dihubungkan ke organisasi.'
          : `${validIds.length} tim berhasil dihubungkan ke organisasi.`,
      );
      onConnected();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Gagal menghubungkan tim ke organisasi.');
    } finally {
      setSubmitting(false);
    }
  }

  const submitLabel = submitting
    ? 'Menghubungkan…'
    : selectedIds.length > 0
      ? `Hubungkan ${selectedIds.length} Tim`
      : 'Hubungkan Tim';

  return (
    <ModalShell
      label="Hubungkan Tim ke Organisasi"
      onClose={submitting ? () => {} : onClose}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-perrific-violet/10 text-perrific-violet">
              <Link2 size={18} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-manrope text-base font-bold text-perrific-graphite">
                Hubungkan Tim ke Organisasi
              </h2>
              <p className="text-xs text-gray-400">
                Pilih satu atau beberapa tim yang akan menerima usulan project & task
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50 cursor-pointer"
          >
            <X size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-gray-400">
            <Loader2 size={15} className="animate-spin text-perrific-violet" aria-hidden="true" />
            <span>Memuat daftar tim...</span>
          </div>
        ) : availableTeams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/70 p-6 text-center">
            <p className="font-manrope text-xs font-semibold text-perrific-graphite">
              {nonTrashedTeams.length > 0
                ? 'Semua tim Anda sudah terhubung ke organisasi ini.'
                : 'Belum ada tim yang tersedia untuk dihubungkan.'}
            </p>
            <p className="mt-1 text-[11px] text-gray-400">
              {nonTrashedTeams.length > 0
                ? 'Buat tim baru atau bergabung ke tim lain terlebih dahulu jika ingin menambah tim binaan.'
                : 'Buat tim terlebih dahulu dari sidebar sebelum menghubungkannya ke organisasi ini.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative">
              <Search
                size={14}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama tim..."
                aria-label="Cari nama tim"
                className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-8 pr-8 text-xs text-perrific-graphite focus:border-perrific-violet focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Hapus pencarian tim"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between text-[11px] text-gray-500">
              <span>
                <strong className="font-semibold text-perrific-graphite">{selectedIds.length}</strong> dari{' '}
                {availableTeams.length} tim dipilih
              </span>
              {filteredTeams.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectAllFiltered}
                  className="font-manrope font-semibold text-perrific-violet hover:underline cursor-pointer"
                >
                  {allFilteredSelected ? 'Batalkan semua' : 'Pilih semua'}
                </button>
              )}
            </div>

            {filteredTeams.length === 0 ? (
              <p className="rounded-xl border border-dashed border-gray-200 py-6 text-center text-xs text-gray-400">
                Tidak ada tim yang cocok dengan pencarian.
              </p>
            ) : (
              <div className="nice-scroll max-h-64 space-y-2 overflow-y-auto pr-1">
                {filteredTeams.map((team) => {
                  const isSelected = selectedIds.includes(team.id);
                  const memberCount = team.members?.length ?? 0;
                  const projectCount = team.projects?.length ?? 0;
                  const initial = team.name[0]?.toUpperCase() ?? 'T';

                  return (
                    <label
                      key={team.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                        isSelected
                          ? 'border-perrific-violet bg-perrific-violet/5 shadow-xs'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleTeam(team.id)}
                        aria-label={team.name}
                        className="sr-only"
                      />
                      <div className="flex min-w-0 items-center gap-3">
                        {team.avatarUrl ? (
                          <img
                            src={team.avatarUrl}
                            alt=""
                            aria-hidden="true"
                            className="h-9 w-9 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-perrific-violet/10 font-manrope text-xs font-bold text-perrific-violet"
                          >
                            {initial}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-manrope text-xs font-bold text-perrific-graphite">
                            {team.name}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-400">
                            <span className="inline-flex items-center gap-1">
                              <Users size={11} aria-hidden="true" />
                              <FolderKanban size={11} aria-hidden="true" className="hidden" />
                              {memberCount} Anggota · {projectCount} Project
                            </span>
                          </p>
                        </div>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          isSelected
                            ? 'border-perrific-violet bg-perrific-violet text-white'
                            : 'border-gray-300 bg-white text-transparent'
                        }`}
                      >
                        <Check size={12} strokeWidth={2.6} />
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl px-4 py-2 font-manrope text-xs font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting || loading || selectedIds.length === 0}
            className="rounded-xl bg-perrific-violet px-4 py-2 font-manrope text-xs font-semibold text-white shadow-sm transition hover:bg-perrific-violet/90 disabled:opacity-50 cursor-pointer"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
