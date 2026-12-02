import { useState } from 'react';
import { organizationApi } from '@/api/organizations';
import ModalShell from '@/components/ui/ModalShell';
import { showToast } from '@/components/ui/Toast';
import { USERNAME_RE } from '@/hooks/useUsernameAvailability';
import { UserPlus, X } from 'lucide-react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Memvalidasi input email atau username (@opsional) sebelum dikirim ke API anggota organisasi. */
export function validateMemberIdentifier(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return 'Email atau username wajib diisi.';

  if (!trimmed.startsWith('@') && trimmed.includes('@')) {
    if (!EMAIL_RE.test(trimmed)) {
      return 'Format email tidak valid.';
    }
    return null;
  }

  const username = (trimmed.startsWith('@') ? trimmed.slice(1) : trimmed).toLowerCase();
  if (!USERNAME_RE.test(username)) {
    return 'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).';
  }
  return null;
}

/** Modal untuk mengundang anggota baru ke organisasi melalui email atau username. */
export default function AddOrganizationMemberModal({
  organizationId,
  onClose,
  onAdded,
}: {
  organizationId: string;
  onClose: () => void;
  onAdded: () => void;
}) {
  const [identifier, setIdentifier] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    const validationError = validateMemberIdentifier(identifier);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await organizationApi.addMember(organizationId, identifier.trim());
      showToast('Anggota berhasil ditambahkan ke organisasi.');
      onAdded();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || 'Gagal menambahkan anggota.');
    } finally {
      setSubmitting(false);
    }
  }

  const handleClose = () => {
    if (!submitting) onClose();
  };

  return (
    <ModalShell label="Tambah Anggota Organisasi" onClose={handleClose} maxWidthClass="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-perrific-violet/10 text-perrific-violet">
              <UserPlus size={18} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-manrope text-base font-bold text-perrific-graphite">Tambah Anggota Organisasi</h2>
              <p className="text-xs text-gray-400">Undang pengguna terdaftar lewat email atau username</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Tutup"
            className="flex h-7 w-7 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <X size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <p
            id="org-member-identifier-error"
            className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="space-y-1">
          <label htmlFor="org-member-identifier" className="text-xs font-semibold text-gray-600">
            Email atau Username <span className="text-red-500">*</span>
          </label>
          <input
            id="org-member-identifier"
            type="text"
            autoFocus
            value={identifier}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? 'org-member-identifier-help org-member-identifier-error'
                : 'org-member-identifier-help'
            }
            onChange={(e) => {
              setIdentifier(e.target.value);
              if (error) setError(null);
            }}
            placeholder="contoh@email.com atau @username"
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-xs text-perrific-graphite focus:border-perrific-violet focus:outline-none"
          />
          <p id="org-member-identifier-help" className="text-[11px] text-gray-400">
            Tekan Enter atau klik Tambah Anggota untuk memeriksa dan menambahkan pengguna.
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 pt-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-xl px-4 py-2 font-manrope text-xs text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting || !identifier.trim()}
            className="flex items-center gap-1.5 rounded-xl bg-perrific-violet px-4 py-2 font-manrope text-xs font-semibold text-white shadow-sm hover:bg-perrific-violet/90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <UserPlus size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>{submitting ? 'Menambahkan...' : 'Tambah Anggota'}</span>
          </button>
        </div>
      </form>
    </ModalShell>
  );
}
