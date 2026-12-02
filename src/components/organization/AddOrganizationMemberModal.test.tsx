import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import AddOrganizationMemberModal, { validateMemberIdentifier } from './AddOrganizationMemberModal';
import { organizationApi } from '@/api/organizations';
import { showToast } from '@/components/ui/Toast';
import type { OrganizationMember } from '@/types';

vi.mock('@/api/organizations', () => ({
  organizationApi: {
    addMember: vi.fn(),
  },
}));

vi.mock('@/components/ui/Toast', () => ({
  showToast: vi.fn(),
}));

describe('validateMemberIdentifier', () => {
  it('accepts valid email, plain username, and @username across boundary lengths', () => {
    expect(validateMemberIdentifier('budi@purrific.test')).toBeNull();
    expect(validateMemberIdentifier('abc')).toBeNull();
    expect(validateMemberIdentifier('@abc')).toBeNull();
    expect(validateMemberIdentifier('Budi_1.dev')).toBeNull();
    expect(validateMemberIdentifier(`@${'a'.repeat(30)}`)).toBeNull();
  });

  it('rejects empty, bare @, malformed email, out-of-range or invalid-character usernames', () => {
    expect(validateMemberIdentifier('')).toBe('Email atau username wajib diisi.');
    expect(validateMemberIdentifier('   ')).toBe('Email atau username wajib diisi.');
    expect(validateMemberIdentifier('@')).toBe(
      'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).',
    );
    expect(validateMemberIdentifier('invalid@')).toBe('Format email tidak valid.');
    expect(validateMemberIdentifier('@ab')).toBe(
      'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).',
    );
    expect(validateMemberIdentifier('a'.repeat(31))).toBe(
      'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).',
    );
    expect(validateMemberIdentifier('@budi@example.com')).toBe(
      'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).',
    );
    expect(validateMemberIdentifier('budi santoso')).toBe(
      'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).',
    );
  });
});

describe('AddOrganizationMemberModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('validates empty submission locally without calling API', () => {
    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={vi.fn()} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    const form = input.closest('form')!;
    const submitBtn = screen.getByRole('button', { name: /Tambah Anggota/i }) as HTMLButtonElement;

    expect(submitBtn.disabled).toBe(true);
    fireEvent.submit(form);
    expect(screen.getByRole('alert').textContent).toBe('Email atau username wajib diisi.');
    expect(organizationApi.addMember).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '   ' } });
    expect(submitBtn.disabled).toBe(true);
    fireEvent.submit(form);
    expect(screen.getByRole('alert').textContent).toBe('Email atau username wajib diisi.');
    expect(organizationApi.addMember).not.toHaveBeenCalled();
  });

  it('validates malformed email and short username locally without calling API', () => {
    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={vi.fn()} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    const form = input.closest('form')!;

    fireEvent.change(input, { target: { value: 'invalid@' } });
    fireEvent.submit(form);
    expect(screen.getByRole('alert').textContent).toBe('Format email tidak valid.');
    expect(organizationApi.addMember).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: '@ab' } });
    fireEvent.submit(form);
    expect(screen.getByRole('alert').textContent).toBe(
      'Username harus 3–30 karakter (huruf kecil, angka, titik, atau underscore).',
    );
    expect(organizationApi.addMember).not.toHaveBeenCalled();
  });

  it('submits valid email and triggers onAdded on success', async () => {
    const onAdded = vi.fn();
    vi.mocked(organizationApi.addMember).mockResolvedValue({
      id: 'm3',
      organizationId: 'org-1',
      userId: 'u3',
      role: 'MEMBER',
      joinedAt: '2026-12-02',
      user: { id: 'u3', name: 'Budi', email: 'budi@purrific.test', username: 'budi' },
    });

    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={onAdded} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    fireEvent.change(input, { target: { value: 'budi@purrific.test' } });
    fireEvent.click(screen.getByRole('button', { name: /Tambah Anggota/i }));

    await waitFor(() => {
      expect(organizationApi.addMember).toHaveBeenCalledWith('org-1', 'budi@purrific.test');
      expect(showToast).toHaveBeenCalledWith('Anggota berhasil ditambahkan ke organisasi.');
      expect(onAdded).toHaveBeenCalledTimes(1);
    });
  });

  it('submits plain username without @ and triggers onAdded on success', async () => {
    const onAdded = vi.fn();
    vi.mocked(organizationApi.addMember).mockResolvedValue({
      id: 'm4',
      organizationId: 'org-1',
      userId: 'u4',
      role: 'MEMBER',
      joinedAt: '2026-12-02',
      user: { id: 'u4', name: 'Dewi', email: 'dewi@purrific.test', username: 'dewi.backend_1' },
    });

    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={onAdded} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    fireEvent.change(input, { target: { value: '  dewi.backend_1  ' } });
    fireEvent.click(screen.getByRole('button', { name: /Tambah Anggota/i }));

    await waitFor(() => {
      expect(organizationApi.addMember).toHaveBeenCalledWith('org-1', 'dewi.backend_1');
      expect(showToast).toHaveBeenCalledWith('Anggota berhasil ditambahkan ke organisasi.');
      expect(onAdded).toHaveBeenCalledTimes(1);
    });
  });

  it('submits @username on Enter and shows server error inline when user is not found', async () => {
    vi.mocked(organizationApi.addMember).mockRejectedValue({
      response: { data: { message: 'Pengguna dengan username tersebut tidak ditemukan' } },
    });

    const onAdded = vi.fn();
    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={onAdded} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    fireEvent.change(input, { target: { value: '@tidakada' } });
    fireEvent.submit(input.closest('form')!);

    await waitFor(() => {
      expect(organizationApi.addMember).toHaveBeenCalledWith('org-1', '@tidakada');
      expect(screen.getByRole('alert').textContent).toBe(
        'Pengguna dengan username tersebut tidak ditemukan',
      );
    });
    expect(onAdded).not.toHaveBeenCalled();

    // Clears error when user edits the input
    fireEvent.change(input, { target: { value: '@baru' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows fallback error message when API rejection has no server message', async () => {
    vi.mocked(organizationApi.addMember).mockRejectedValue(new Error('Network error'));

    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={vi.fn()} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    fireEvent.change(input, { target: { value: 'budi@purrific.test' } });
    fireEvent.submit(input.closest('form')!);

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe('Gagal menambahkan anggota.');
    });
  });

  it('prevents duplicate API submissions while request is in flight', async () => {
    let resolveRequest!: (value: OrganizationMember) => void;
    vi.mocked(organizationApi.addMember).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );

    const onAdded = vi.fn();
    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={onAdded} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    const form = input.closest('form')!;
    fireEvent.change(input, { target: { value: 'budi@purrific.test' } });

    fireEvent.submit(form);
    expect(screen.getByRole('button', { name: /Menambahkan\.\.\./i })).toBeTruthy();

    fireEvent.submit(form);
    expect(organizationApi.addMember).toHaveBeenCalledTimes(1);

    resolveRequest({
      id: 'm3',
      organizationId: 'org-1',
      userId: 'u3',
      role: 'MEMBER',
      joinedAt: '2026-12-02',
      user: { id: 'u3', name: 'Budi', email: 'budi@purrific.test', username: 'budi' },
    });

    await waitFor(() => {
      expect(onAdded).toHaveBeenCalledTimes(1);
    });
  });

  it('closes when clicking Batal or Tutup', () => {
    const onClose = vi.fn();
    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={onClose} onAdded={vi.fn()} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Tutup' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('wires aria-invalid and aria-describedby between input, helper text, and error alert', () => {
    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={vi.fn()} onAdded={vi.fn()} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    const submitBtn = screen.getByRole('button', { name: /Tambah Anggota/i });
    expect(submitBtn.className).toContain('disabled:cursor-not-allowed');
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(input.getAttribute('aria-describedby')).toBe('org-member-identifier-help');
    expect(document.getElementById('org-member-identifier-help')).toBeTruthy();

    fireEvent.submit(input.closest('form')!);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(
      'org-member-identifier-help org-member-identifier-error',
    );
    const errorEl = document.getElementById('org-member-identifier-error');
    expect(errorEl).toBeTruthy();
    expect(errorEl?.getAttribute('role')).toBe('alert');

    fireEvent.change(input, { target: { value: 'a' } });
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(input.getAttribute('aria-describedby')).toBe('org-member-identifier-help');
  });

  it('blocks Esc, backdrop click, Tutup, and Batal while submitting and re-enables once settled', async () => {
    let rejectRequest!: (reason?: unknown) => void;
    vi.mocked(organizationApi.addMember).mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectRequest = reject;
        }),
    );

    const onClose = vi.fn();
    render(
      <AddOrganizationMemberModal organizationId="org-1" onClose={onClose} onAdded={vi.fn()} />,
    );

    const input = screen.getByLabelText(/Email atau Username/i);
    fireEvent.change(input, { target: { value: 'budi@purrific.test' } });
    fireEvent.submit(input.closest('form')!);

    const closeBtn = screen.getByRole('button', { name: 'Tutup' }) as HTMLButtonElement;
    const cancelBtn = screen.getByRole('button', { name: 'Batal' }) as HTMLButtonElement;
    expect(closeBtn.disabled).toBe(true);
    expect(cancelBtn.disabled).toBe(true);
    expect(closeBtn.className).toContain('disabled:opacity-50');
    expect(closeBtn.className).toContain('disabled:cursor-not-allowed');
    expect(cancelBtn.className).toContain('disabled:opacity-50');
    expect(cancelBtn.className).toContain('disabled:cursor-not-allowed');

    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.mouseDown(screen.getByRole('dialog'));
    fireEvent.click(closeBtn);
    fireEvent.click(cancelBtn);
    expect(onClose).not.toHaveBeenCalled();

    rejectRequest({ response: { data: { message: 'Gagal sementara' } } });

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toBe('Gagal sementara');
      expect(closeBtn.disabled).toBe(false);
      expect(cancelBtn.disabled).toBe(false);
    });

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.mouseDown(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(2);

    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(3);

    fireEvent.click(cancelBtn);
    expect(onClose).toHaveBeenCalledTimes(4);
  });
});
