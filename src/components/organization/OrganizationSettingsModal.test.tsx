import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import OrganizationSettingsModal from './OrganizationSettingsModal';
import OrganizationRoleTab from './OrganizationRoleTab';
import { organizationApi } from '@/api/organizations';
import { fileToAvatarDataUrl } from '@/lib/avatar';
import { showToast } from '@/components/ui/Toast';
import { notifyOrganizationsChanged } from '@/hooks/useNavLabels';
import { ORG_PERMISSION_META, type Organization, type OrganizationRole } from '@/types';

vi.mock('@/api/organizations', () => ({
  organizationApi: {
    get: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    listRoles: vi.fn(),
    createRole: vi.fn(),
    updateRole: vi.fn(),
    deleteRole: vi.fn(),
  },
}));

vi.mock('@/lib/avatar', () => ({
  fileToAvatarDataUrl: vi.fn().mockResolvedValue('data:image/jpeg;base64,newavatar'),
}));

vi.mock('@/components/ui/Toast', () => ({
  showToast: vi.fn(),
}));

vi.mock('@/hooks/useNavLabels', () => ({
  notifyOrganizationsChanged: vi.fn(),
}));

const baseRoles: OrganizationRole[] = [
  {
    id: 'r-admin',
    organizationId: 'org-1',
    name: 'Admin',
    system: 'ADMIN',
    permissions: [
      'proposal.create',
      'task.send',
      'team.manage',
      'member.manage',
      'org.manage',
      'role.manage',
    ],
    createdAt: '2026-12-01T00:00:00Z',
    _count: { members: 1 },
  },
  {
    id: 'r-asisten',
    organizationId: 'org-1',
    name: 'Asisten',
    system: null,
    permissions: ['proposal.create', 'task.send', 'team.manage', 'member.manage'],
    createdAt: '2026-12-01T00:01:00Z',
    _count: { members: 2 },
  },
  {
    id: 'r-member',
    organizationId: 'org-1',
    name: 'Member',
    system: null,
    permissions: [],
    createdAt: '2026-12-01T00:02:00Z',
    _count: { members: 0 },
  },
];

function makeOrg(overrides: Partial<Organization> = {}): Organization {
  return {
    id: 'org-1',
    name: 'Himpunan Purrific',
    description: 'Organisasi pengembang produk',
    avatarUrl: null,
    createdById: 'u1',
    order: 0,
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    roles: baseRoles,
    ...overrides,
  };
}

describe('OrganizationSettingsModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(organizationApi.listRoles).mockResolvedValue(baseRoles);
    vi.mocked(organizationApi.get).mockResolvedValue(makeOrg());
  });

  afterEach(() => {
    cleanup();
  });

  it('renders General and Role tabs based on permissions and picks default tab', () => {
    const { rerender } = render(
      <OrganizationSettingsModal
        open={true}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={true}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    const tablist = screen.getByRole('tablist');
    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs.map((t) => t.textContent?.trim())).toEqual(['General', 'Role']);
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    expect(screen.getByLabelText(/Nama organisasi/i)).toBeTruthy();

    rerender(
      <OrganizationSettingsModal
        open={true}
        org={makeOrg()}
        canManageOrg={false}
        canManageRole={true}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    const roleOnlyTabs = within(screen.getByRole('tablist')).getAllByRole('tab');
    expect(roleOnlyTabs.map((t) => t.textContent?.trim())).toEqual(['Role']);
    expect(roleOnlyTabs[0].getAttribute('aria-selected')).toBe('true');
    expect(screen.queryByLabelText(/Nama organisasi/i)).toBeNull();

    rerender(
      <OrganizationSettingsModal
        open={true}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={false}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    const generalOnlyTabs = within(screen.getByRole('tablist')).getAllByRole('tab');
    expect(generalOnlyTabs.map((t) => t.textContent?.trim())).toEqual(['General']);
    expect(screen.queryByRole('button', { name: /Hapus organisasi/i })).toBeNull();
  });

  it('respects open=false and re-syncs draft inputs when re-opened or org changes', () => {
    const { rerender } = render(
      <OrganizationSettingsModal
        open={false}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={true}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    expect(screen.queryByRole('dialog')).toBeNull();

    rerender(
      <OrganizationSettingsModal
        open={true}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={true}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    const nameInput = screen.getByLabelText(/Nama organisasi/i) as HTMLInputElement;
    expect(nameInput.value).toBe('Himpunan Purrific');
    fireEvent.change(nameInput, { target: { value: 'Draft Kotor' } });

    rerender(
      <OrganizationSettingsModal
        open={false}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={true}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );
    rerender(
      <OrganizationSettingsModal
        open={true}
        org={makeOrg({ name: 'Himpunan Baru' })}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={true}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    expect((screen.getByLabelText(/Nama organisasi/i) as HTMLInputElement).value).toBe('Himpunan Baru');
  });

  it('validates photo file type and 5MB size limit before converting avatar', async () => {
    render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(screen.getByText('Tambah foto')).toBeTruthy();

    const nonImage = new File(['hello'], 'doc.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [nonImage] } });
    expect(screen.getByRole('alert').textContent).toBe('File harus berupa gambar.');
    expect(fileToAvatarDataUrl).not.toHaveBeenCalled();

    const oversized = new File(['x'], 'huge.png', { type: 'image/png' });
    Object.defineProperty(oversized, 'size', { value: 5 * 1024 * 1024 + 1 });
    fireEvent.change(fileInput, { target: { files: [oversized] } });
    expect(screen.getByRole('alert').textContent).toBe('Ukuran maksimal 5 MB.');
    expect(fileToAvatarDataUrl).not.toHaveBeenCalled();
  });

  it('saves photo, name, and description together via Simpan and notifies sidebar', async () => {
    const updatedOrg = makeOrg({
      name: 'Divisi Produk',
      description: 'Deskripsi baru',
      avatarUrl: 'data:image/jpeg;base64,newavatar',
    });
    vi.mocked(organizationApi.update).mockResolvedValue(updatedOrg);
    const onUpdated = vi.fn();

    render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={false}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={onUpdated}
        onDeleted={vi.fn()}
      />,
    );

    const saveBtn = screen.getByRole('button', { name: 'Simpan' }) as HTMLButtonElement;
    expect(saveBtn.disabled).toBe(true);

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const validFile = new File(['img'], 'logo.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    await waitFor(() => {
      expect(fileToAvatarDataUrl).toHaveBeenCalledWith(validFile);
      expect(screen.getByText('Ubah foto')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Hapus' })).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText(/Nama organisasi/i), {
      target: { value: '  Divisi Produk  ' },
    });
    fireEvent.change(screen.getByLabelText(/Deskripsi/i), {
      target: { value: '  Deskripsi baru  ' },
    });

    expect(saveBtn.disabled).toBe(false);
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', {
        name: 'Divisi Produk',
        description: 'Deskripsi baru',
        avatarUrl: 'data:image/jpeg;base64,newavatar',
      });
      expect(notifyOrganizationsChanged).toHaveBeenCalledTimes(1);
      expect(showToast).toHaveBeenCalled();
      expect(onUpdated).toHaveBeenCalledWith(updatedOrg);
    });
  });

  it('sends null for cleared avatar and description when saving', async () => {
    const existingOrg = makeOrg({ avatarUrl: 'data:image/jpeg;base64,old', description: 'Lama' });
    vi.mocked(organizationApi.update).mockResolvedValue(
      makeOrg({ avatarUrl: null, description: null }),
    );

    render(
      <OrganizationSettingsModal
        org={existingOrg}
        canManageOrg={true}
        canManageRole={false}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    expect(screen.getByText('Ubah foto')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(screen.getByText('Tambah foto')).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Deskripsi/i), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));

    await waitFor(() => {
      expect(organizationApi.update).toHaveBeenCalledWith('org-1', {
        name: 'Himpunan Purrific',
        description: null,
        avatarUrl: null,
      });
    });
  });

  it('gates Danger Zone and deletes organization only after ConfirmModal confirmation', async () => {
    vi.mocked(organizationApi.remove).mockResolvedValue({ message: 'Organisasi berhasil dihapus' });
    const onDeleted = vi.fn();

    render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={true}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={onDeleted}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Hapus organisasi/i }));
    const confirmDialog = screen.getByRole('alertdialog');
    expect(within(confirmDialog).getByText(/Hapus organisasi\?/i)).toBeTruthy();

    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Batal' }));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(organizationApi.remove).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Hapus organisasi/i }));
    const confirmAgain = screen.getByRole('alertdialog');
    fireEvent.click(within(confirmAgain).getByRole('button', { name: 'Hapus' }));

    await waitFor(() => {
      expect(organizationApi.remove).toHaveBeenCalledWith('org-1');
      expect(notifyOrganizationsChanged).toHaveBeenCalled();
      expect(onDeleted).toHaveBeenCalledWith('org-1');
    });
  });

  it('keeps Admin locked and allows creating, renaming, and toggling permissions on non-system roles', async () => {
    const onUpdated = vi.fn();
    vi.mocked(organizationApi.updateRole).mockImplementation(async (_orgId, roleId, body) => ({
      ...baseRoles.find((r) => r.id === roleId)!,
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.permissions !== undefined
        ? { permissions: body.permissions as OrganizationRole['permissions'] }
        : {}),
    }));
    const createdRole: OrganizationRole = {
      id: 'r-qa',
      organizationId: 'org-1',
      name: 'Koordinator',
      system: null,
      permissions: [],
      createdAt: '2026-12-02T00:00:00Z',
      _count: { members: 0 },
    };
    vi.mocked(organizationApi.createRole).mockResolvedValue(createdRole);

    render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={true}
        canDeleteOrg={true}
        onClose={vi.fn()}
        onUpdated={onUpdated}
        onDeleted={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Role' }));

    await waitFor(() => {
      expect(organizationApi.listRoles).toHaveBeenCalledWith('org-1');
      expect(screen.getByText('Admin')).toBeTruthy();
      expect(screen.getByText('Asisten')).toBeTruthy();
      expect(screen.getByText('Member')).toBeTruthy();
    });

    expect(screen.getByText('BAWAAN')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Hapus role Admin' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Hapus role Asisten' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Hapus role Member' })).toBeTruthy();

    // Clicking Admin name does not open rename input; expanding shows all 6 checkboxes disabled
    fireEvent.click(screen.getByRole('button', { name: 'Admin BAWAAN' }));
    expect(screen.queryByLabelText('Nama role')).toBeNull();
    for (const meta of ORG_PERMISSION_META) {
      const cb = screen.getByLabelText(`${meta.label} untuk Admin`) as HTMLInputElement;
      expect(cb.checked).toBe(true);
      expect(cb.disabled).toBe(true);
    }

    // Expand Member and toggle 'proposal.create' on
    fireEvent.click(screen.getByRole('button', { name: 'Buka permission Member' }));
    const memberProposalCb = screen.getByLabelText('Usulkan project untuk Member') as HTMLInputElement;
    expect(memberProposalCb.disabled).toBe(false);
    expect(memberProposalCb.checked).toBe(false);

    fireEvent.click(memberProposalCb);
    await waitFor(() => {
      expect(organizationApi.updateRole).toHaveBeenCalledWith('org-1', 'r-member', {
        permissions: ['proposal.create'],
      });
      expect(organizationApi.get).toHaveBeenCalledWith('org-1');
      expect(onUpdated).toHaveBeenCalled();
    });

    // Rename Asisten inline
    fireEvent.click(screen.getByRole('button', { name: 'Asisten' }));
    const renameInput = screen.getByLabelText('Nama role') as HTMLInputElement;
    fireEvent.change(renameInput, { target: { value: 'Sekretaris' } });
    fireEvent.keyDown(renameInput, { key: 'Enter' });

    await waitFor(() => {
      expect(organizationApi.updateRole).toHaveBeenCalledWith('org-1', 'r-asisten', {
        name: 'Sekretaris',
      });
      expect(screen.getByText('Sekretaris')).toBeTruthy();
    });

    // Create new role
    const newRoleInput = screen.getByPlaceholderText(/Nama role baru/i);
    fireEvent.change(newRoleInput, { target: { value: 'Koordinator' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tambah' }));

    await waitFor(() => {
      expect(organizationApi.createRole).toHaveBeenCalledWith('org-1', { name: 'Koordinator' });
      expect(screen.getByText('Koordinator')).toBeTruthy();
    });
  });

  it('deletes 0-member role via ConfirmModal and migrates members via targetRoleId when assigned > 0', async () => {
    vi.mocked(organizationApi.deleteRole).mockResolvedValue({ id: 'r-member', movedCount: 0 });
    const onUpdated = vi.fn();

    render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={false}
        canManageRole={true}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={onUpdated}
        onDeleted={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Member')).toBeTruthy();
    });

    // Unused role (0 anggota) -> ConfirmModal
    fireEvent.click(screen.getByRole('button', { name: 'Hapus role Member' }));
    const confirmDialog = screen.getByRole('alertdialog');
    expect(within(confirmDialog).getByText(/Hapus role\?/i)).toBeTruthy();
    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Hapus' }));

    await waitFor(() => {
      expect(organizationApi.deleteRole).toHaveBeenCalledWith('org-1', 'r-member');
      expect(screen.queryByRole('button', { name: 'Hapus role Member' })).toBeNull();
      expect(onUpdated).toHaveBeenCalled();
    });

    // Role with assigned members (2 anggota) -> replacement role picker ModalShell
    vi.mocked(organizationApi.deleteRole).mockResolvedValue({ id: 'r-asisten', movedCount: 2 });
    fireEvent.click(screen.getByRole('button', { name: 'Hapus role Asisten' }));

    const moveDialog = screen.getByRole('dialog', { name: 'Pindahkan anggota' });
    expect(within(moveDialog).getByText(/dipakai 2 anggota/i)).toBeTruthy();
    const select = within(moveDialog).getByLabelText(/Pindahkan ke/i) as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => o.value)).toEqual(['r-admin']);

    fireEvent.click(within(moveDialog).getByRole('button', { name: /Pindahkan & hapus/i }));

    await waitFor(() => {
      expect(organizationApi.deleteRole).toHaveBeenCalledWith('org-1', 'r-asisten', 'r-admin');
      expect(screen.queryByRole('button', { name: 'Hapus role Asisten' })).toBeNull();
      expect(showToast).toHaveBeenCalledWith('2 anggota dipindahkan.');
    });
  });

  it('supports canManageRoles alias, explicit targetRoleId choice, Escape guarding on nested ConfirmModal, and standalone OrganizationRoleTab loading', async () => {
    const onClose = vi.fn();
    vi.mocked(organizationApi.deleteRole).mockResolvedValue({ id: 'r-asisten', movedCount: 2 });

    render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={true}
        canManageRoles={true}
        canDeleteOrg={true}
        onClose={onClose}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    // Pressing Escape with nested ConfirmModal open closes only ConfirmModal, not outer settings modal
    fireEvent.click(screen.getByRole('button', { name: /Hapus organisasi/i }));
    expect(screen.getByRole('alertdialog')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();

    // Switch to Role tab and delete Asisten while Member still exists -> pick Member explicitly
    fireEvent.click(screen.getByRole('tab', { name: 'Role' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Hapus role Asisten' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Hapus role Asisten' }));
    const moveDialog = screen.getByRole('dialog', { name: 'Pindahkan anggota' });
    const select = within(moveDialog).getByLabelText(/Pindahkan ke/i) as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => o.value)).toEqual(['r-admin', 'r-member']);

    fireEvent.change(select, { target: { value: 'r-member' } });
    fireEvent.click(within(moveDialog).getByRole('button', { name: /Pindahkan & hapus/i }));

    await waitFor(() => {
      expect(organizationApi.deleteRole).toHaveBeenCalledWith('org-1', 'r-asisten', 'r-member');
    });

    cleanup();

    // Standalone OrganizationRoleTab without initialRoles shows loading state first
    let resolveRoles!: (roles: OrganizationRole[]) => void;
    vi.mocked(organizationApi.listRoles).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRoles = resolve;
        }),
    );

    render(<OrganizationRoleTab organizationId="org-1" />);
    expect(screen.getByText('Memuat role…')).toBeTruthy();
    resolveRoles(baseRoles);

    await waitFor(() => {
      expect(screen.getByText('Asisten')).toBeTruthy();
    });
  });

  it('renders nothing when neither canManageOrg nor canManageRole is permitted', () => {
    const { container } = render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={false}
        canManageRole={false}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    expect(container.innerHTML).toBe('');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('cancels inline role rename on Escape without closing modal and preserves input when Enter rename fails on blur', async () => {
    const onClose = vi.fn();
    let rejectRename!: (reason?: unknown) => void;
    vi.mocked(organizationApi.updateRole).mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectRename = reject;
        }),
    );

    render(
      <OrganizationSettingsModal
        org={makeOrg()}
        canManageOrg={false}
        canManageRole={true}
        canDeleteOrg={false}
        onClose={onClose}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Asisten')).toBeTruthy();
    });

    // Pressing Escape on inline rename closes rename input without closing outer modal
    fireEvent.click(screen.getByRole('button', { name: 'Asisten' }));
    const renameInput = screen.getByLabelText('Nama role') as HTMLInputElement;
    fireEvent.keyDown(renameInput, { key: 'Escape' });

    expect(screen.queryByLabelText('Nama role')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Pengaturan Organisasi' })).toBeTruthy();

    // Enter triggers rename; blurring while busy must NOT discard edit mode if request fails
    fireEvent.click(screen.getByRole('button', { name: 'Asisten' }));
    const retryInput = screen.getByLabelText('Nama role') as HTMLInputElement;
    fireEvent.change(retryInput, { target: { value: 'Admin' } });
    fireEvent.keyDown(retryInput, { key: 'Enter' });
    fireEvent.blur(retryInput);

    rejectRename({ response: { data: { message: 'Nama role sudah dipakai' } } });

    await waitFor(() => {
      expect(showToast).toHaveBeenCalledWith('Nama role sudah dipakai');
      expect(screen.getByLabelText('Nama role')).toBeTruthy();
    });
  });

  it('resets OrganizationRoleTab transient state when org.id changes and ignores stale async completions', async () => {
    const org2Roles: OrganizationRole[] = [
      {
        id: 'r2-admin',
        organizationId: 'org-2',
        name: 'Admin Org 2',
        system: 'ADMIN',
        permissions: [
          'proposal.create',
          'task.send',
          'team.manage',
          'member.manage',
          'org.manage',
          'role.manage',
        ],
        createdAt: '2026-12-01T00:00:00Z',
        _count: { members: 1 },
      },
      {
        id: 'r2-staff',
        organizationId: 'org-2',
        name: 'Staff',
        system: null,
        permissions: [],
        createdAt: '2026-12-01T00:01:00Z',
        _count: { members: 0 },
      },
    ];
    vi.mocked(organizationApi.listRoles).mockImplementation(async (id) =>
      id === 'org-2' ? org2Roles : baseRoles,
    );

    const onUpdated = vi.fn();
    let resolveOrg1Get!: (org: Organization) => void;
    vi.mocked(organizationApi.get).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOrg1Get = resolve;
        }),
    );

    const { rerender } = render(
      <OrganizationSettingsModal
        org={makeOrg({ id: 'org-1' })}
        canManageOrg={false}
        canManageRole={true}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={onUpdated}
        onDeleted={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Hapus role Asisten' })).toBeTruthy();
    });

    // Open moveTarget dialog, inline rename, and type into newRole input for org-1
    fireEvent.click(screen.getByRole('button', { name: 'Hapus role Asisten' }));
    expect(screen.getByRole('dialog', { name: 'Pindahkan anggota' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Member' }));
    expect(screen.getByLabelText('Nama role')).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText(/Nama role baru/i), {
      target: { value: 'Draft Role' },
    });

    // Trigger an in-flight role change refresh for org-1 before switching to org-2
    vi.mocked(organizationApi.createRole).mockResolvedValueOnce({
      id: 'r-tmp',
      organizationId: 'org-1',
      name: 'Tmp',
      system: null,
      permissions: [],
      createdAt: '2026-12-02T00:00:00Z',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tambah' }));

    await waitFor(() => {
      expect(organizationApi.get).toHaveBeenCalledWith('org-1');
    });

    // Switch org.id to org-2 while org-1's organizationApi.get is still pending
    rerender(
      <OrganizationSettingsModal
        org={makeOrg({ id: 'org-2', name: 'Org Kedua', roles: org2Roles })}
        canManageOrg={false}
        canManageRole={true}
        canDeleteOrg={false}
        onClose={vi.fn()}
        onUpdated={onUpdated}
        onDeleted={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Staff')).toBeTruthy();
    });
    expect(screen.queryByRole('dialog', { name: 'Pindahkan anggota' })).toBeNull();
    expect(screen.queryByLabelText('Nama role')).toBeNull();
    expect((screen.getByPlaceholderText(/Nama role baru/i) as HTMLInputElement).value).toBe('');

    // Late resolution of org-1's organizationApi.get must not call onUpdated for org-2
    resolveOrg1Get(makeOrg({ id: 'org-1', name: 'Stale Org 1' }));
    await Promise.resolve();
    expect(onUpdated).not.toHaveBeenCalled();
  });

  it('blocks closing while photo processing is busy and ignores stale avatar conversion after close', async () => {
    let resolveAvatar!: (url: string) => void;
    vi.mocked(fileToAvatarDataUrl).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveAvatar = resolve;
        }),
    );
    const onClose = vi.fn();

    const { rerender } = render(
      <OrganizationSettingsModal
        open={true}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={false}
        canDeleteOrg={false}
        onClose={onClose}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, {
      target: { files: [new File(['img'], 'logo.png', { type: 'image/png' })] },
    });

    expect((screen.getByRole('button', { name: 'Tutup' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    // Close modal externally while conversion is still running, then resolve late
    rerender(
      <OrganizationSettingsModal
        open={false}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={false}
        canDeleteOrg={false}
        onClose={onClose}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    resolveAvatar('data:image/jpeg;base64,late');
    await Promise.resolve();

    rerender(
      <OrganizationSettingsModal
        open={true}
        org={makeOrg()}
        canManageOrg={true}
        canManageRole={false}
        canDeleteOrg={false}
        onClose={onClose}
        onUpdated={vi.fn()}
        onDeleted={vi.fn()}
      />,
    );

    expect(screen.getByText('Tambah foto')).toBeTruthy();
    expect((screen.getByRole('button', { name: 'Simpan' }) as HTMLButtonElement).disabled).toBe(true);
  });
});
