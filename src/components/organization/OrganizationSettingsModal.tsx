import { useEffect, useRef, useState } from 'react';
import { Building2, X } from 'lucide-react';
import { organizationApi } from '@/api/organizations';
import OrganizationRoleTab, { getOrgApiError } from '@/components/organization/OrganizationRoleTab';
import Avatar from '@/components/ui/Avatar';
import ConfirmModal from '@/components/ui/ConfirmModal';
import ModalShell from '@/components/ui/ModalShell';
import { SettingsBlock } from '@/components/ui/SettingsShell';
import { showToast } from '@/components/ui/Toast';
import { notifyOrganizationsChanged } from '@/hooks/useNavLabels';
import { fileToAvatarDataUrl } from '@/lib/avatar';
import type { Organization } from '@/types';

type SettingsTab = 'general' | 'role';

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const inputClass =
  'w-full rounded-[10px] border border-perrific-line bg-white px-3 py-2.5 font-manrope text-sm text-perrific-graphite placeholder:text-perrific-graphite/40 focus:border-perrific-violet focus:outline-none focus:ring-2 focus:ring-perrific-violet/20';

export interface OrganizationSettingsModalProps {
  open?: boolean;
  org: Organization;
  canManageOrg: boolean;
  canManageRole?: boolean;
  canManageRoles?: boolean;
  canDeleteOrg: boolean;
  onClose: () => void;
  onUpdated: (org: Organization) => void;
  onDeleted: (orgId: string) => void;
}

/** Modal pengaturan organisasi dengan tab General (profil + hapus) dan tab Role (RBAC custom). */
export default function OrganizationSettingsModal({
  open = true,
  org,
  canManageOrg,
  canManageRole,
  canManageRoles,
  canDeleteOrg,
  onClose,
  onUpdated,
  onDeleted,
}: OrganizationSettingsModalProps) {
  const allowManageRoles = Boolean(canManageRoles ?? canManageRole);
  const defaultTab: SettingsTab = canManageOrg ? 'general' : 'role';

  const [tab, setTab] = useState<SettingsTab>(defaultTab);
  const [name, setName] = useState(org.name);
  const [description, setDescription] = useState(org.description ?? '');
  // undefined = belum diubah, string = foto baru, null = foto dihapus
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const prevOpenRef = useRef(false);
  const prevOrgIdRef = useRef(org.id);
  const sessionVersionRef = useRef(0);
  const currentOrgIdRef = useRef(org.id);
  const isOpenRef = useRef(open);
  currentOrgIdRef.current = org.id;
  isOpenRef.current = open;

  // Invalidate async requests on close / org switch / unmount, and reset tab on open / org change.
  useEffect(() => {
    const newlyOpened = open && !prevOpenRef.current;
    const orgChanged = org.id !== prevOrgIdRef.current;
    if (!open || orgChanged) {
      sessionVersionRef.current += 1;
      setPhotoBusy(false);
      setSaving(false);
      setDeleting(false);
      setConfirmDelete(false);
    }
    prevOpenRef.current = open;
    prevOrgIdRef.current = org.id;
    if (open && (newlyOpened || orgChanged)) {
      setTab(canManageOrg ? 'general' : 'role');
      setConfirmDelete(false);
    }
  }, [open, org.id, canManageOrg]);

  useEffect(() => {
    return () => {
      sessionVersionRef.current += 1;
    };
  }, []);

  // Pastikan tab aktif selalu sesuai izin saat permission berubah dinamis.
  useEffect(() => {
    if (tab === 'general' && !canManageOrg && allowManageRoles) {
      setTab('role');
    } else if (tab === 'role' && !allowManageRoles && canManageOrg) {
      setTab('general');
    }
  }, [tab, canManageOrg, allowManageRoles]);

  // Re-sync draft profil setiap modal dibuka atau data org diperbarui.
  useEffect(() => {
    if (!open) return;
    setName(org.name);
    setDescription(org.description ?? '');
    setPhoto(undefined);
    setPhotoError(null);
    setSaveError(null);
  }, [open, org.id, org.name, org.description, org.avatarUrl]);

  if (!open || (!canManageOrg && !allowManageRoles)) return null;

  const trimmedName = name.trim();
  const trimmedDesc = description.trim();
  const dirty =
    photo !== undefined ||
    (trimmedName !== '' && trimmedName !== org.name) ||
    trimmedDesc !== (org.description ?? '');
  const effectiveAvatar = photo !== undefined ? (photo ?? '') : (org.avatarUrl ?? '');

  function handleShellClose() {
    if (saving || deleting || photoBusy || confirmDelete) return;
    const activeEl = document.activeElement as HTMLElement | null;
    if (activeEl?.dataset?.inlineRoleEdit === 'true') return;
    if (document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length > 1) return;
    onClose();
  }

  async function handlePhotoFile(file: File | undefined) {
    if (!file || photoBusy) return;
    setPhotoError(null);
    if (!file.type.startsWith('image/')) {
      setPhotoError('File harus berupa gambar.');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setPhotoError('Ukuran maksimal 5 MB.');
      return;
    }
    const session = sessionVersionRef.current;
    setPhotoBusy(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      if (sessionVersionRef.current !== session) return;
      setPhoto(dataUrl);
    } catch {
      if (sessionVersionRef.current !== session) return;
      setPhotoError('Gagal memproses foto. Coba lagi.');
    } finally {
      if (sessionVersionRef.current === session) setPhotoBusy(false);
    }
  }

  function handleRemovePhoto() {
    if (photoBusy) return;
    setPhotoError(null);
    setPhoto(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (saving || photoBusy) return;
    if (!trimmedName) {
      setSaveError('Nama organisasi wajib diisi.');
      return;
    }
    const session = sessionVersionRef.current;
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await organizationApi.update(org.id, {
        name: trimmedName,
        description: trimmedDesc || null,
        ...(photo !== undefined ? { avatarUrl: photo } : {}),
      });
      if (sessionVersionRef.current !== session) return;
      setPhoto(undefined);
      notifyOrganizationsChanged();
      showToast('Informasi organisasi berhasil diperbarui.');
      onUpdated(updated);
    } catch (err) {
      if (sessionVersionRef.current !== session) return;
      setSaveError(getOrgApiError(err, 'Gagal memperbarui organisasi.'));
    } finally {
      if (sessionVersionRef.current === session) setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (deleting) return;
    const session = sessionVersionRef.current;
    const targetOrgId = org.id;
    setDeleting(true);
    try {
      await organizationApi.remove(targetOrgId);
      if (sessionVersionRef.current !== session) return;
      setConfirmDelete(false);
      notifyOrganizationsChanged();
      showToast('Organisasi dihapus permanen.');
      onDeleted(targetOrgId);
    } catch (err) {
      if (sessionVersionRef.current !== session) return;
      showToast(getOrgApiError(err, 'Gagal menghapus organisasi.'));
    } finally {
      if (sessionVersionRef.current === session) setDeleting(false);
    }
  }

  async function handleRolesChanged(targetOrgId: string) {
    const session = sessionVersionRef.current;
    if (!isOpenRef.current || currentOrgIdRef.current !== targetOrgId) return;
    try {
      const freshOrg = await organizationApi.get(targetOrgId);
      if (
        sessionVersionRef.current !== session ||
        !isOpenRef.current ||
        currentOrgIdRef.current !== targetOrgId
      ) {
        return;
      }
      if (freshOrg) {
        onUpdated(freshOrg);
      }
    } catch {
      if (sessionVersionRef.current !== session) return;
      // Abaikan jika refresh latar belakang gagal; state lokal role tab sudah diperbarui.
    }
    notifyOrganizationsChanged();
  }

  return (
    <ModalShell
      label="Pengaturan Organisasi"
      onClose={handleShellClose}
      maxWidthClass="max-w-2xl"
      zClass="z-40"
    >
      <div className="space-y-5 p-2">
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-perrific-violet/10 text-perrific-violet">
              <Building2 size={18} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-manrope text-base font-bold text-perrific-graphite">
                Pengaturan Organisasi
              </h2>
              <p className="font-manrope text-xs text-gray-400">{org.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleShellClose}
            disabled={saving || deleting || photoBusy}
            aria-label="Tutup"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Tab pengaturan organisasi"
          className="inline-flex gap-1 rounded-full border border-perrific-line bg-gray-50 p-1"
        >
          {canManageOrg && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'general'}
              onClick={() => setTab('general')}
              className={`rounded-full px-4 py-1.5 font-manrope text-xs font-semibold transition ${
                tab === 'general'
                  ? 'bg-perrific-graphite text-white'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-perrific-graphite'
              }`}
            >
              General
            </button>
          )}
          {allowManageRoles && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'role'}
              onClick={() => setTab('role')}
              className={`rounded-full px-4 py-1.5 font-manrope text-xs font-semibold transition ${
                tab === 'role'
                  ? 'bg-perrific-graphite text-white'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-perrific-graphite'
              }`}
            >
              Role
            </button>
          )}
        </div>

        {tab === 'general' && canManageOrg && (
          <div className="space-y-5">
            <form onSubmit={handleSave} className="space-y-5">
              <SettingsBlock title="Foto" desc="JPG/PNG/WebP · maks 5 MB">
                <div className="flex items-center gap-4">
                  <Avatar
                    src={effectiveAvatar || undefined}
                    name={org.name}
                    size={64}
                    alt="Foto organisasi"
                    className="h-16 w-16 text-xl"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor="org-settings-photo"
                        className={`inline-flex cursor-pointer items-center rounded-full border border-perrific-line bg-white px-4 py-2 font-manrope text-xs font-semibold text-perrific-graphite transition hover:bg-perrific-paper ${
                          photoBusy || saving ? 'pointer-events-none opacity-60' : ''
                        }`}
                      >
                        {photoBusy ? 'Memproses…' : effectiveAvatar ? 'Ubah foto' : 'Tambah foto'}
                      </label>
                      <input
                        id="org-settings-photo"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={photoBusy || saving}
                        onChange={(e) => {
                          void handlePhotoFile(e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                      {effectiveAvatar && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          disabled={photoBusy || saving}
                          className="rounded-full px-3 py-2 font-manrope text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                    {photoError && (
                      <p role="alert" className="mt-1.5 font-manrope text-xs text-red-600">
                        {photoError}
                      </p>
                    )}
                  </div>
                </div>
              </SettingsBlock>

              <SettingsBlock title="Nama" desc="Nama organisasi">
                <label htmlFor="org-settings-name" className="sr-only">
                  Nama organisasi
                </label>
                <input
                  id="org-settings-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (saveError) setSaveError(null);
                  }}
                  maxLength={60}
                  placeholder="Contoh: Himpunan Mahasiswa Informatika"
                  className={inputClass}
                />
              </SettingsBlock>

              <SettingsBlock title="Deskripsi" desc="Deskripsi (opsional)">
                <label htmlFor="org-settings-desc" className="sr-only">
                  Deskripsi
                </label>
                <textarea
                  id="org-settings-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                  placeholder="Jelaskan peran atau divisi kerja organisasi ini..."
                  className={`${inputClass} resize-none`}
                />
              </SettingsBlock>

              <div>
                {saveError && (
                  <p role="alert" className="mb-2 font-manrope text-xs text-red-600">
                    {saveError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={!dirty || saving || photoBusy || !trimmedName}
                  className="rounded-full bg-perrific-violet px-5 py-2.5 font-manrope text-sm font-semibold text-white transition hover:bg-[#E64D0A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Menyimpan…' : 'Simpan'}
                </button>
              </div>
            </form>

            {canDeleteOrg && (
              <SettingsBlock
                title="Zona berbahaya"
                desc="Menghapus organisasi bersifat permanen dan tidak dapat dibatalkan"
              >
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="rounded-full bg-red-600 px-5 py-2.5 font-manrope text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Hapus organisasi
                </button>
              </SettingsBlock>
            )}
          </div>
        )}

        {tab === 'role' && allowManageRoles && (
          <OrganizationRoleTab
            key={org.id}
            organizationId={org.id}
            initialRoles={org.roles}
            onRolesChanged={() => void handleRolesChanged(org.id)}
          />
        )}
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Hapus organisasi?"
        message={`"${org.name}" akan dihapus permanen beserta seluruh riwayat usulan dan relasi timnya. Lanjutkan?`}
        confirmLabel="Hapus"
        busy={deleting}
        onCancel={() => !deleting && setConfirmDelete(false)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </ModalShell>
  );
}
