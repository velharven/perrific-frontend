import { useEffect, useMemo, useRef, useState } from 'react';
import { organizationApi } from '@/api/organizations';
import { taskApi } from '@/api/tasks';
import { useAuth } from '@/store/auth';
import ModalShell from '@/components/ui/ModalShell';
import MenuPortal from '@/components/ui/MenuPortal';
import Avatar from '@/components/ui/Avatar';
import { showToast } from '@/components/ui/Toast';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import type { BoardColumn, Project, Task, TeamMember } from '@/types';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
type Priority = (typeof PRIORITIES)[number];

interface PendingAttachment {
  filename: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

export interface ConnectedTeamOption {
  id: string;
  name: string;
  avatarUrl?: string | null;
  projects?: (Project & { columns?: Pick<BoardColumn, 'id' | 'name' | 'color' | 'order'>[] })[];
  members?: TeamMember[];
}

export default function SendTaskModal({
  organizationId,
  connectedTeams,
  onClose,
  onTaskSent,
}: {
  organizationId: string;
  connectedTeams: ConnectedTeamOption[];
  onClose: () => void;
  onTaskSent: (task: Task) => void;
}) {
  const { user } = useAuth();

  // Wajib mulai kosong agar pengirim memilih tim dulu sebelum melihat project & anggota tim.
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [columnId, setColumnId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);
  const [memberQuery, setMemberQuery] = useState('');
  const [pendingFiles, setPendingFiles] = useState<PendingAttachment[]>([]);

  const [priorityMenuOpen, setPriorityMenuOpen] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const priorityBtnRef = useRef<HTMLButtonElement>(null);
  const statusBtnRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedTeam = useMemo(
    () => connectedTeams.find((t) => t.id === selectedTeamId),
    [connectedTeams, selectedTeamId],
  );

  const availableProjects = useMemo(
    () => selectedTeam?.projects ?? [],
    [selectedTeam],
  );

  const selectedProject = useMemo(
    () => availableProjects.find((p) => p.id === projectId),
    [availableProjects, projectId],
  );

  const availableColumns = useMemo(
    () => [...(selectedProject?.columns ?? [])].sort((a, b) => a.order - b.order),
    [selectedProject],
  );

  const teamMembers = useMemo(
    () => selectedTeam?.members ?? [],
    [selectedTeam],
  );

  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return teamMembers;
    return teamMembers.filter(
      (m) =>
        (m.user?.name ?? '').toLowerCase().includes(q) ||
        (m.user?.email ?? '').toLowerCase().includes(q),
    );
  }, [teamMembers, memberQuery]);

  const meInTeam = useMemo(
    () => (user ? teamMembers.find((m) => m.userId === user.id) : undefined),
    [teamMembers, user],
  );

  useEffect(() => {
    if (!selectedTeamId) {
      setProjectId('');
      setColumnId('');
      return;
    }
    if (availableProjects.length > 0 && !availableProjects.some((p) => p.id === projectId)) {
      setProjectId(availableProjects[0].id);
    } else if (availableProjects.length === 0) {
      setProjectId('');
    }
  }, [selectedTeamId, availableProjects, projectId]);

  useEffect(() => {
    if (!projectId) {
      setColumnId('');
      return;
    }
    if (availableColumns.length > 0 && !availableColumns.some((c) => c.id === columnId)) {
      setColumnId(availableColumns[0].id);
    } else if (availableColumns.length === 0) {
      setColumnId('');
    }
  }, [projectId, availableColumns, columnId]);

  function handleTeamChange(nextTeamId: string) {
    setSelectedTeamId(nextTeamId);
    setAssigneeIds([]);
    setMemberQuery('');
    setStatusMenuOpen(false);
    setError(null);

    const nextTeam = connectedTeams.find((t) => t.id === nextTeamId);
    const nextProj = nextTeam?.projects?.[0];
    setProjectId(nextProj?.id ?? '');
    const nextCols = [...(nextProj?.columns ?? [])].sort((a, b) => a.order - b.order);
    setColumnId(nextCols[0]?.id ?? '');
  }

  function toggleAssignee(userId: string) {
    setAssigneeIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  }

  function readFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        showToast(`"${file.name}" melebihi 5 MB.`);
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result ?? '');
        if (!dataUrl) return;
        setPendingFiles((prev) => [
          ...prev,
          {
            filename: file.name,
            mimeType: file.type || 'application/octet-stream',
            size: file.size,
            dataUrl,
          },
        ]);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTeamId) {
      setError('Pilih tim tujuan terlebih dahulu.');
      return;
    }
    if (!projectId) {
      setError('Pilih project tujuan terlebih dahulu.');
      return;
    }
    if (!title.trim()) {
      setError('Judul task wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const task = await organizationApi.sendTask(organizationId, {
        projectId,
        columnId: columnId || undefined,
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate: dueDate ? new Date(`${dueDate}T00:00:00`).toISOString() : undefined,
        assigneeIds: assigneeIds.length > 0 ? assigneeIds : undefined,
      });

      if (pendingFiles.length > 0) {
        const results = await Promise.allSettled(
          pendingFiles.map((f) => taskApi.addAttachment(task.id, f)),
        );
        const failed = results.filter((r) => r.status === 'rejected').length;
        if (failed > 0) showToast(`${failed} lampiran gagal diunggah.`);
      }

      showToast('Task berhasil dikirim!');
      onTaskSent(task);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Gagal mengirim task ke project.');
    } finally {
      setSubmitting(false);
    }
  }

  const activeColumnLabel =
    availableColumns.find((c) => c.id === columnId)?.name?.toUpperCase() ??
    (availableColumns.length > 0 ? 'PILIH KOLOM' : 'KOLOM DEFAULT');

  return (
    <ModalShell
      label="Kirim Task ke Project"
      onClose={submitting ? () => {} : onClose}
      wide
    >
      <div className="relative">
        <p className="text-center font-manrope text-lg font-bold text-perrific-graphite">
          Kirim Task ke Project
        </p>
        <p className="text-center font-manrope text-[11px] text-gray-400">
          Pilih tim terlebih dahulu untuk menentukan project tujuan & anggota tim
        </p>
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Tutup"
          className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-perrific-graphite disabled:opacity-50 cursor-pointer"
        >
          <X size={14} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="grid gap-4 sm:grid-cols-[1fr_250px]">
          <div className="min-w-0 space-y-3">
            <div className={`grid gap-3 ${selectedTeamId ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
              <div>
                <label
                  htmlFor="send-task-team"
                  className="mb-1.5 block font-manrope text-xs font-medium text-perrific-graphite"
                >
                  Tim Terhubung <span className="text-red-500">*</span>
                </label>
                <select
                  id="send-task-team"
                  value={selectedTeamId}
                  onChange={(e) => handleTeamChange(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-manrope text-xs text-perrific-graphite focus:border-perrific-violet focus:outline-none"
                >
                  <option value="">-- Pilih tim terlebih dahulu --</option>
                  {connectedTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {connectedTeams.length === 0 && (
                  <p className="mt-1 text-[11px] text-amber-600">
                    Belum ada tim terhubung. Hubungkan minimal satu tim terlebih dahulu.
                  </p>
                )}
              </div>

              {selectedTeamId && (
                <div>
                  <label
                    htmlFor="send-task-project"
                    className="mb-1.5 block font-manrope text-xs font-medium text-perrific-graphite"
                  >
                    Project Tujuan <span className="text-red-500">*</span>
                  </label>
                  {availableProjects.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-gray-200 px-3 py-2 text-[11px] text-gray-400">
                      Tidak ada project aktif di tim ini.
                    </p>
                  ) : (
                    <select
                      id="send-task-project"
                      value={projectId}
                      onChange={(e) => {
                        const nextProjId = e.target.value;
                        setProjectId(nextProjId);
                        const nextProj = availableProjects.find((p) => p.id === nextProjId);
                        const nextCols = [...(nextProj?.columns ?? [])].sort((a, b) => a.order - b.order);
                        setColumnId(nextCols[0]?.id ?? '');
                      }}
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 font-manrope text-xs text-perrific-graphite focus:border-perrific-violet focus:outline-none"
                    >
                      {availableProjects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="send-task-title"
                className="mb-1.5 block font-manrope text-xs font-medium text-perrific-graphite"
              >
                Judul <span className="text-red-500">*</span>
              </label>
              <input
                id="send-task-title"
                autoFocus
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Subject"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 font-manrope text-sm text-perrific-graphite focus:border-perrific-violet focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="send-task-desc"
                className="mb-1.5 block font-manrope text-xs font-medium text-perrific-graphite"
              >
                Deskripsi
              </label>
              <textarea
                id="send-task-desc"
                rows={5}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tambahkan deskripsi agar anggota tim paham task ini"
                className="w-full rounded-xl border border-gray-200 px-3 py-2 font-manrope text-sm text-perrific-graphite focus:border-perrific-violet focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                <p className="mb-1.5 font-manrope text-xs font-medium text-perrific-graphite">
                  Prioritas
                </p>
                <div>
                  <button
                    ref={priorityBtnRef}
                    type="button"
                    onClick={() => {
                      setPriorityMenuOpen((v) => !v);
                      setStatusMenuOpen(false);
                    }}
                    aria-haspopup="menu"
                    aria-expanded={priorityMenuOpen}
                    aria-label="Prioritas"
                    className="flex w-full items-center justify-between rounded-xl bg-gray-200 py-2.5 pl-3 pr-3 font-manrope text-xs font-bold tracking-widest text-perrific-graphite focus:outline-none cursor-pointer"
                  >
                    {priority}
                    <ChevronDown
                      size={14}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className={`text-perrific-graphite/60 transition-transform duration-200 ${priorityMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {priorityMenuOpen && (
                    <MenuPortal
                      anchorRef={priorityBtnRef}
                      label="Prioritas"
                      estimatedHeight={180}
                      onClose={() => setPriorityMenuOpen(false)}
                    >
                      {PRIORITIES.map((p) => (
                        <button
                          key={p}
                          type="button"
                          role="menuitemradio"
                          aria-checked={priority === p}
                          onClick={() => {
                            setPriority(p);
                            setPriorityMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between px-3 py-2 text-left font-manrope text-xs font-bold tracking-widest transition hover:bg-gray-100 cursor-pointer ${
                            priority === p ? 'text-perrific-violet' : 'text-perrific-graphite'
                          }`}
                        >
                          {p}
                          {priority === p && <Check size={14} strokeWidth={2.2} aria-hidden="true" />}
                        </button>
                      ))}
                    </MenuPortal>
                  )}
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <label
                  htmlFor="send-task-due"
                  className="mb-1.5 block font-manrope text-xs font-medium text-perrific-graphite"
                >
                  Deadline
                </label>
                <input
                  id="send-task-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-2 py-2 font-manrope text-xs text-perrific-graphite focus:border-perrific-violet focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            {!selectedTeamId ? (
              <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50/70 p-4 text-center">
                <p className="font-manrope text-xs font-semibold text-perrific-graphite">
                  Tim belum dipilih
                </p>
                <p className="mt-1 text-[11px] text-gray-400">
                  Pilih tim terlebih dahulu untuk menentukan kolom awal dan menugaskan anggota tim tersebut.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <button
                    ref={statusBtnRef}
                    type="button"
                    disabled={availableColumns.length === 0}
                    onClick={() => {
                      setStatusMenuOpen((v) => !v);
                      setPriorityMenuOpen(false);
                    }}
                    aria-haspopup="menu"
                    aria-expanded={statusMenuOpen}
                    aria-label="Kolom awal"
                    className="flex w-full items-center justify-between rounded-xl bg-gray-200 py-2.5 pl-3 pr-3 font-manrope text-xs font-bold tracking-widest text-perrific-graphite focus:outline-none disabled:opacity-60 cursor-pointer"
                  >
                    <span className="truncate">{activeColumnLabel}</span>
                    <ChevronDown
                      size={14}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className={`shrink-0 text-perrific-graphite/60 transition-transform duration-200 ${statusMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {statusMenuOpen && availableColumns.length > 0 && (
                    <MenuPortal
                      anchorRef={statusBtnRef}
                      label="Kolom awal"
                      estimatedHeight={160}
                      onClose={() => setStatusMenuOpen(false)}
                    >
                      {availableColumns.map((col) => (
                        <button
                          key={col.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={columnId === col.id}
                          onClick={() => {
                            setColumnId(col.id);
                            setStatusMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between px-3 py-2 text-left font-manrope text-xs font-bold tracking-widest transition hover:bg-gray-100 cursor-pointer ${
                            columnId === col.id ? 'text-perrific-violet' : 'text-perrific-graphite'
                          }`}
                        >
                          {col.name.toUpperCase()}
                          {columnId === col.id && <Check size={14} strokeWidth={2.2} aria-hidden="true" />}
                        </button>
                      ))}
                    </MenuPortal>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[11px] tracking-widest text-perrific-graphite/50">
                      ASSIGN
                    </p>
                    {meInTeam && !assigneeIds.includes(meInTeam.userId) && (
                      <button
                        type="button"
                        onClick={() => toggleAssignee(meInTeam.userId)}
                        className="font-manrope text-[11px] font-semibold text-perrific-violet hover:underline cursor-pointer"
                      >
                        Assign to me
                      </button>
                    )}
                  </div>

                  {assigneeIds.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {assigneeIds.map((id) => {
                        const member = teamMembers.find((m) => m.userId === id);
                        const label = member?.user?.name ?? member?.user?.email ?? 'Anggota';
                        return (
                          <span
                            key={id}
                            className="flex items-center gap-1 rounded-full bg-gray-100 py-0.5 pl-0.5 pr-1"
                          >
                            <Avatar
                              src={member?.user?.avatarUrl}
                              name={label}
                              size={20}
                              alt={label}
                              className="h-5 w-5 text-[9px]"
                            />
                            <span className="max-w-[96px] truncate font-manrope text-[11px] text-gray-600">
                              {label}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleAssignee(id)}
                              aria-label={`Hapus ${label}`}
                              className="rounded-full px-1 font-manrope text-[11px] text-gray-400 hover:bg-gray-200 hover:text-red-600 cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-2 space-y-1.5">
                    <div className="relative">
                      <Search
                        size={12}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="text"
                        value={memberQuery}
                        onChange={(e) => setMemberQuery(e.target.value)}
                        placeholder="Cari anggota tim…"
                        aria-label="Cari anggota tim"
                        className="w-full rounded-lg border border-gray-200 bg-white py-1.5 pl-7 pr-2.5 font-manrope text-xs text-perrific-graphite focus:border-perrific-violet focus:outline-none"
                      />
                    </div>

                    <div className="nice-scroll max-h-36 divide-y divide-gray-50 overflow-y-auto rounded-xl border border-gray-200 bg-white">
                      {filteredMembers.length === 0 ? (
                        <p className="px-3 py-3 text-center font-manrope text-[11px] text-gray-400">
                          {teamMembers.length === 0
                            ? 'Belum ada anggota di tim ini.'
                            : 'Anggota tidak ditemukan.'}
                        </p>
                      ) : (
                        filteredMembers.map((m) => {
                          const isSelected = assigneeIds.includes(m.userId);
                          const label = m.user?.name ?? m.user?.email ?? m.userId;
                          return (
                            <button
                              key={m.userId}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => toggleAssignee(m.userId)}
                              className={`flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left transition hover:bg-gray-50 cursor-pointer ${
                                isSelected ? 'bg-perrific-violet/5' : ''
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                <Avatar
                                  src={m.user?.avatarUrl}
                                  name={label}
                                  size={24}
                                  alt={label}
                                  className="h-6 w-6 shrink-0 text-[10px]"
                                />
                                <span className="min-w-0">
                                  <span className="block truncate font-manrope text-xs font-medium text-perrific-graphite">
                                    {label}
                                  </span>
                                  <span className="block text-[10px] text-gray-400">
                                    {m.role === 'ADMIN' ? 'Admin Tim' : 'Anggota'}
                                  </span>
                                </span>
                              </span>
                              <span
                                aria-hidden="true"
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                                  isSelected
                                    ? 'border-perrific-violet bg-perrific-violet text-white'
                                    : 'border-gray-300 bg-white text-transparent'
                                }`}
                              >
                                <Check size={11} strokeWidth={2.6} />
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <div className="flex items-center justify-between bg-gray-100 px-2 py-1.5">
                <p className="font-manrope text-xs font-bold text-perrific-graphite">
                  {pendingFiles.length} Attachments
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Tambah lampiran"
                  title="Tambah lampiran"
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-dashed border-gray-300 font-manrope text-sm font-bold leading-none text-gray-500 transition hover:border-perrific-violet hover:text-perrific-violet cursor-pointer"
                >
                  +
                </button>
              </div>

              {pendingFiles.length > 0 && (
                <ul className="mt-1 space-y-1">
                  {pendingFiles.map((f, i) => (
                    <li
                      key={`${f.filename}-${i}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate font-manrope text-gray-600">{f.filename}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingFiles((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        aria-label={`Hapus ${f.filename}`}
                        className="shrink-0 rounded px-1 font-manrope text-xs text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {pendingFiles.length === 0 && (
                <label
                  htmlFor="org-task-files"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    readFiles(e.dataTransfer.files);
                  }}
                  className="mt-1 block cursor-pointer rounded-lg border border-dashed border-gray-300 px-3 py-3 text-center font-manrope text-xs text-gray-400 transition hover:border-perrific-violet hover:text-perrific-violet"
                >
                  Drop attachments here / klik untuk pilih
                </label>
              )}

              <input
                ref={fileInputRef}
                id="org-task-files"
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                  readFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
        </div>

        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-center font-manrope text-[11px] text-amber-700">
          Task yang dikirim perlu persetujuan admin tim sebelum aktif di board.
        </p>

        <button
          type="submit"
          disabled={submitting || !selectedTeamId || !projectId || !title.trim()}
          className="mt-4 w-full rounded-lg bg-perrific-violet px-4 py-2.5 font-manrope text-xs font-bold tracking-widest text-white transition hover:bg-[#E64D0A] disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Mengirim…' : 'Kirim Task'}
        </button>
      </form>
    </ModalShell>
  );
}
