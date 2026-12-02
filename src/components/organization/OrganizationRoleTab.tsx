import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { organizationApi } from '@/api/organizations';
import ConfirmModal from '@/components/ui/ConfirmModal';
import ModalShell from '@/components/ui/ModalShell';
import { SettingsBlock } from '@/components/ui/SettingsShell';
import { showToast } from '@/components/ui/Toast';
import { ORG_PERMISSION_META, type OrganizationPermissionKey, type OrganizationRole } from '@/types';

export function getOrgApiError(err: unknown, fallback: string): string {
  const msg = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  return typeof msg === 'string' && msg ? msg : fallback;
}

export interface OrganizationRoleTabProps {
  organizationId: string;
  initialRoles?: OrganizationRole[];
  onRolesChanged?: () => void;
}

/** Tab manajemen role organisasi beserta izin per-role dan migrasi anggota saat hapus role. */
export default function OrganizationRoleTab({
  organizationId,
  initialRoles,
  onRolesChanged,
}: OrganizationRoleTabProps) {
  const initialRolesRef = useRef(initialRoles);
  initialRolesRef.current = initialRoles;
  const activeOrgRef = useRef(organizationId);
  activeOrgRef.current = organizationId;
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [roles, setRoles] = useState<OrganizationRole[]>(initialRoles ?? []);
  const [loading, setLoading] = useState(initialRoles === undefined);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<OrganizationRole | null>(null);
  const [moveTarget, setMoveTarget] = useState<OrganizationRole | null>(null);
  const [targetId, setTargetId] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    setEditingId(null);
    setEditDraft('');
    setNewName('');
    setCreating(false);
    setBusy(false);
    setConfirmDelete(null);
    setMoveTarget(null);
    setTargetId('');
    setExpanded({});

    const seeded = initialRolesRef.current;
    if (seeded !== undefined) {
      setRoles(seeded);
      setLoading(false);
    } else {
      setRoles([]);
      setLoading(true);
    }

    organizationApi
      .listRoles(organizationId)
      .then((fetched) => {
        if (!cancelled && Array.isArray(fetched)) {
          setRoles(fetched);
        }
      })
      .catch(() => {
        if (!cancelled) showToast('Gagal memuat role.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [organizationId]);

  function isActiveRequest(reqOrgId: string) {
    return mountedRef.current && activeOrgRef.current === reqOrgId;
  }

  function toggleExpand(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name || creating) return;
    const reqOrgId = organizationId;
    setCreating(true);
    try {
      const created = await organizationApi.createRole(reqOrgId, { name });
      if (!isActiveRequest(reqOrgId)) return;
      setRoles((prev) => [...prev, { ...created, _count: created._count ?? { members: 0 } }]);
      setNewName('');
      onRolesChanged?.();
    } catch (err) {
      if (!isActiveRequest(reqOrgId)) return;
      showToast(getOrgApiError(err, 'Gagal menambah role. Nama mungkin sudah dipakai.'));
    } finally {
      if (isActiveRequest(reqOrgId)) setCreating(false);
    }
  }

  async function handleRename(role: OrganizationRole) {
    if (busy) return;
    if (role.system === 'ADMIN') {
      setEditingId(null);
      return;
    }
    const name = editDraft.trim();
    if (!name || name === role.name) {
      setEditingId(null);
      return;
    }
    const reqOrgId = organizationId;
    setBusy(true);
    try {
      const updated = await organizationApi.updateRole(reqOrgId, role.id, { name });
      if (!isActiveRequest(reqOrgId)) return;
      setRoles((prev) =>
        prev.map((r) =>
          r.id === role.id ? { ...updated, _count: updated._count ?? r._count } : r,
        ),
      );
      setEditingId(null);
      onRolesChanged?.();
    } catch (err) {
      if (!isActiveRequest(reqOrgId)) return;
      showToast(getOrgApiError(err, 'Gagal mengubah nama role.'));
    } finally {
      if (isActiveRequest(reqOrgId)) setBusy(false);
    }
  }

  async function togglePermission(
    role: OrganizationRole,
    key: OrganizationPermissionKey,
    on: boolean,
  ) {
    if (role.system === 'ADMIN') return;
    const reqOrgId = organizationId;
    const permissions: OrganizationPermissionKey[] = on
      ? Array.from(new Set([...role.permissions, key]))
      : role.permissions.filter((p) => p !== key);
    const snapshot = roles;
    setRoles((rs) => rs.map((r) => (r.id === role.id ? { ...r, permissions } : r)));
    try {
      const updated = await organizationApi.updateRole(reqOrgId, role.id, { permissions });
      if (!isActiveRequest(reqOrgId)) return;
      setRoles((rs) =>
        rs.map((r) =>
          r.id === role.id ? { ...updated, _count: updated._count ?? r._count } : r,
        ),
      );
      onRolesChanged?.();
    } catch (err) {
      if (!isActiveRequest(reqOrgId)) return;
      setRoles(snapshot);
      showToast(getOrgApiError(err, 'Gagal menyimpan permission.'));
    }
  }

  function askDelete(role: OrganizationRole) {
    if (role.system === 'ADMIN') return;
    const assigned = role._count?.members ?? 0;
    if (assigned > 0) {
      const others = roles.filter((r) => r.id !== role.id);
      setTargetId(others[0]?.id ?? '');
      setMoveTarget(role);
    } else {
      setConfirmDelete(role);
    }
  }

  const availableTargets = moveTarget ? roles.filter((r) => r.id !== moveTarget.id) : [];
  const effectiveTargetId = availableTargets.some((r) => r.id === targetId)
    ? targetId
    : (availableTargets[0]?.id ?? '');

  async function confirmDeleteUnused() {
    if (!confirmDelete || busy) return;
    const reqOrgId = organizationId;
    const deletedId = confirmDelete.id;
    setBusy(true);
    try {
      await organizationApi.deleteRole(reqOrgId, deletedId);
      if (!isActiveRequest(reqOrgId)) return;
      setRoles((prev) => prev.filter((r) => r.id !== deletedId));
      setConfirmDelete(null);
      showToast('Role dihapus.');
      onRolesChanged?.();
    } catch (err) {
      if (!isActiveRequest(reqOrgId)) return;
      showToast(getOrgApiError(err, 'Gagal menghapus role.'));
    } finally {
      if (isActiveRequest(reqOrgId)) setBusy(false);
    }
  }

  async function confirmDeleteMove() {
    if (!moveTarget || !effectiveTargetId || busy) return;
    const reqOrgId = organizationId;
    const deletedRole = moveTarget;
    const replacementId = effectiveTargetId;
    setBusy(true);
    try {
      const res = await organizationApi.deleteRole(reqOrgId, deletedRole.id, replacementId);
      if (!isActiveRequest(reqOrgId)) return;
      const moved = res?.movedCount ?? deletedRole._count?.members ?? 0;
      setRoles((prev) =>
        prev
          .filter((r) => r.id !== deletedRole.id)
          .map((r) =>
            r.id === replacementId
              ? { ...r, _count: { members: (r._count?.members ?? 0) + moved } }
              : r,
          ),
      );
      setMoveTarget(null);
      showToast(`${moved} anggota dipindahkan.`);
      onRolesChanged?.();
    } catch (err) {
      if (!isActiveRequest(reqOrgId)) return;
      showToast(getOrgApiError(err, 'Gagal menghapus role.'));
    } finally {
      if (isActiveRequest(reqOrgId)) setBusy(false);
    }
  }

  if (loading) return <p className="font-manrope text-sm text-gray-500">Memuat role…</p>;

  return (
    <div className="space-y-5">
      <SettingsBlock
        title="Role organisasi"
        desc="Admin, Asisten, Member, dan role custom — atur izin per role"
      >
        <ul className="space-y-3">
          {roles.map((r) => {
            const open = !!expanded[r.id];
            const locked = r.system === 'ADMIN';
            const memberCount = r._count?.members ?? 0;
            const permCount = locked ? ORG_PERMISSION_META.length : r.permissions.length;
            return (
              <li key={r.id} className="overflow-hidden rounded-[10px] border border-perrific-line">
                <div className="flex items-center gap-2 bg-gray-50 px-3 py-2">
                  <button
                    type="button"
                    onClick={() => toggleExpand(r.id)}
                    aria-expanded={open}
                    aria-label={`${open ? 'Tutup' : 'Buka'} permission ${r.name}`}
                    title={`${open ? 'Tutup' : 'Lihat'} permission`}
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-200 hover:text-perrific-graphite"
                  >
                    <ChevronDown
                      size={14}
                      strokeWidth={1.8}
                      aria-hidden="true"
                      className={`transition-transform duration-200 ${open ? '' : '-rotate-90'}`}
                    />
                  </button>
                  <div className="min-w-0 flex-1">
                    {editingId === r.id ? (
                      <input
                        autoFocus
                        data-inline-role-edit="true"
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        onBlur={() => void handleRename(r)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleRename(r);
                          }
                          if (e.key === 'Escape') {
                            e.preventDefault();
                            e.stopPropagation();
                            e.nativeEvent.stopPropagation();
                            e.nativeEvent.stopImmediatePropagation?.();
                            setEditingId(null);
                          }
                        }}
                        maxLength={30}
                        aria-label="Nama role"
                        className="w-full rounded-md border border-perrific-violet/40 bg-white px-2 py-1 font-manrope text-sm font-semibold focus:outline-none"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (locked) {
                            toggleExpand(r.id);
                            return;
                          }
                          setEditingId(r.id);
                          setEditDraft(r.name);
                        }}
                        title={
                          locked
                            ? 'Klik untuk buka/tutup permission'
                            : 'Ubah nama (klik chevron untuk permission)'
                        }
                        className="block w-full truncate text-left font-manrope text-sm font-semibold text-perrific-graphite hover:underline"
                      >
                        {r.name}
                        {locked && (
                          <>
                            {' '}
                            <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 font-manrope text-[10px] font-bold text-gray-500">
                              BAWAAN
                            </span>
                          </>
                        )}
                      </button>
                    )}
                    <p className="font-manrope text-xs text-gray-400">
                      {memberCount} anggota · {permCount} izin
                    </p>
                  </div>
                  {!locked && (
                    <button
                      type="button"
                      onClick={() => askDelete(r)}
                      aria-label={`Hapus role ${r.name}`}
                      className="shrink-0 rounded-lg px-2 py-1 font-manrope text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  )}
                </div>
                {open && (
                  <div className="grid gap-1 p-2 sm:grid-cols-2">
                    {ORG_PERMISSION_META.map((p) => {
                      const checked = locked || r.permissions.includes(p.key);
                      return (
                        <label
                          key={p.key}
                          title={locked ? 'Admin selalu punya semua izin' : p.desc}
                          className={`flex items-start gap-2 rounded-lg px-2 py-1.5 transition ${
                            locked
                              ? 'cursor-not-allowed opacity-60'
                              : 'cursor-pointer hover:bg-gray-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={locked}
                            onChange={(e) => void togglePermission(r, p.key, e.target.checked)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-perrific-violet"
                            aria-label={`${p.label} untuk ${r.name}`}
                          />
                          <span>
                            <span className="block font-manrope text-xs font-semibold text-perrific-graphite">
                              {p.label}
                            </span>
                            <span className="block font-manrope text-[11px] text-gray-400">
                              {p.desc}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <form onSubmit={handleCreate} className="mt-3 flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama role baru (mis. Koordinator)"
            aria-label="Role baru"
            maxLength={30}
            className="min-w-0 flex-1 rounded-[10px] border border-perrific-line bg-white px-3 py-2.5 font-manrope text-sm text-perrific-graphite placeholder:text-perrific-graphite/40 focus:border-perrific-violet focus:outline-none focus:ring-2 focus:ring-perrific-violet/20"
          />
          <button
            type="submit"
            disabled={creating || !newName.trim()}
            className="shrink-0 rounded-full bg-perrific-violet px-5 py-2.5 font-manrope text-sm font-semibold text-white transition hover:bg-[#E64D0A] disabled:opacity-50"
          >
            {creating ? 'Menambah…' : 'Tambah'}
          </button>
        </form>
      </SettingsBlock>

      <ConfirmModal
        open={confirmDelete !== null}
        title="Hapus role?"
        message={`"${confirmDelete?.name}" tidak dipakai siapa pun dan akan dihapus permanen.`}
        confirmLabel="Hapus"
        busy={busy}
        onCancel={() => !busy && setConfirmDelete(null)}
        onConfirm={() => void confirmDeleteUnused()}
      />

      {moveTarget && (
        <ModalShell label="Pindahkan anggota" onClose={() => !busy && setMoveTarget(null)}>
          <div className="p-2">
            <h2 className="font-manrope text-base font-extrabold text-perrific-graphite">
              Role dipakai anggota
            </h2>
            <p className="mt-1 font-manrope text-sm leading-relaxed text-perrific-graphite/60">
              “{moveTarget.name}” dipakai {moveTarget._count?.members ?? 0} anggota. Pilih role
              pengganti sebelum menghapus.
            </p>
            <label
              htmlFor="org-role-target"
              className="mt-4 block font-manrope text-xs font-semibold text-perrific-graphite"
            >
              Pindahkan ke
            </label>
            <select
              id="org-role-target"
              value={effectiveTargetId}
              onChange={(e) => setTargetId(e.target.value)}
              className="mt-1.5 w-full rounded-[10px] border border-perrific-line bg-white px-3 py-2.5 font-manrope text-sm focus:border-perrific-violet focus:outline-none"
            >
              {availableTargets.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMoveTarget(null)}
                disabled={busy}
                className="rounded-full px-4 py-2 font-manrope text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void confirmDeleteMove()}
                disabled={busy || !effectiveTargetId}
                className="rounded-full bg-red-600 px-4 py-2 font-manrope text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {busy ? 'Memindahkan…' : 'Pindahkan & hapus'}
              </button>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
}
