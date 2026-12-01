import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import SendTaskModal from './SendTaskModal';
import { organizationApi } from '@/api/organizations';
import { taskApi } from '@/api/tasks';

vi.mock('@/store/auth', () => ({
  useAuth: () => ({
    user: { id: 'u-me', name: 'Saya Sendiri', email: 'me@purrific.test', avatarUrl: null },
  }),
}));

vi.mock('@/api/organizations', () => ({
  organizationApi: {
    sendTask: vi.fn(),
  },
}));

vi.mock('@/api/tasks', () => ({
  taskApi: {
    addAttachment: vi.fn(),
  },
}));

describe('SendTaskModal (team-first + BoardPage Task Baru parity)', () => {
  const connectedTeams = [
    {
      id: 'team-a',
      name: 'Tim Produk',
      avatarUrl: null,
      members: [
        {
          id: 'tm-1',
          teamId: 'team-a',
          userId: 'u-me',
          role: 'ADMIN' as const,
          user: { id: 'u-me', name: 'Saya Sendiri', email: 'me@purrific.test', avatarUrl: null },
        },
        {
          id: 'tm-2',
          teamId: 'team-a',
          userId: 'u-andi',
          role: 'MEMBER' as const,
          user: { id: 'u-andi', name: 'Andi Wijaya', email: 'andi@purrific.test', avatarUrl: null },
        },
      ],
      projects: [
        {
          id: 'proj-a1',
          teamId: 'team-a',
          name: 'Website Revamp',
          status: 'ACTIVE' as const,
          columns: [
            { id: 'col-a1', projectId: 'proj-a1', name: 'To Do', color: '#8A8F98', order: 0, createdAt: '' },
            { id: 'col-a2', projectId: 'proj-a1', name: 'In Progress', color: '#0090FF', order: 1, createdAt: '' },
          ],
        },
      ],
    },
    {
      id: 'team-b',
      name: 'Tim Operasional',
      avatarUrl: null,
      members: [
        {
          id: 'tm-3',
          teamId: 'team-b',
          userId: 'u-budi',
          role: 'ADMIN' as const,
          user: { id: 'u-budi', name: 'Budi Santoso', email: 'budi@purrific.test', avatarUrl: null },
        },
      ],
      projects: [
        {
          id: 'proj-b1',
          teamId: 'team-b',
          name: 'Event Tahunan',
          status: 'ACTIVE' as const,
          columns: [
            { id: 'col-b1', projectId: 'proj-b1', name: 'Backlog', color: '#8A8F98', order: 0, createdAt: '' },
          ],
        },
      ],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('requires selecting a team first before displaying project selector, board columns, and team members', () => {
    render(
      <SendTaskModal
        organizationId="org-1"
        connectedTeams={connectedTeams as any}
        onClose={vi.fn()}
        onTaskSent={vi.fn()}
      />,
    );

    const teamSelect = screen.getByLabelText(/Tim Terhubung/i) as HTMLSelectElement;
    expect(teamSelect.value).toBe('');

    // Project & anggota tim belum tampil sebelum tim dipilih
    expect(screen.queryByLabelText(/Project Tujuan/i)).toBeNull();
    expect(screen.queryByText('Andi Wijaya')).toBeNull();
    expect(screen.queryByText('Budi Santoso')).toBeNull();
    expect(screen.getByText('Tim belum dipilih')).toBeTruthy();

    // Pilih Tim Produk
    fireEvent.change(teamSelect, { target: { value: 'team-a' } });

    expect(screen.queryByText('Tim belum dipilih')).toBeNull();
    expect(screen.getByLabelText(/Project Tujuan/i)).toBeTruthy();
    expect(screen.getByText('Andi Wijaya')).toBeTruthy();
    expect(screen.getByText('Saya Sendiri')).toBeTruthy();
    expect(screen.queryByText('Budi Santoso')).toBeNull();
    expect(screen.getByRole('button', { name: /Assign to me/i })).toBeTruthy();
  });

  it('clears assignees and swaps members when switching teams, and submits column, priority, assignees, deadline, and attachment', async () => {
    vi.mocked(organizationApi.sendTask).mockResolvedValue({ id: 'task-new-1' } as any);
    vi.mocked(taskApi.addAttachment).mockResolvedValue({ id: 'att-1' } as any);
    const onTaskSent = vi.fn();

    render(
      <SendTaskModal
        organizationId="org-1"
        connectedTeams={connectedTeams as any}
        onClose={vi.fn()}
        onTaskSent={onTaskSent}
      />,
    );

    const teamSelect = screen.getByLabelText(/Tim Terhubung/i);
    fireEvent.change(teamSelect, { target: { value: 'team-a' } });

    // Pilih anggota Andi Wijaya
    fireEvent.click(screen.getByRole('button', { name: /Andi Wijaya/i }));

    // Pindah ke Tim Operasional harus me-reset pilihan anggota dan menampilkan anggota Tim Operasional
    fireEvent.change(teamSelect, { target: { value: 'team-b' } });
    expect(screen.queryByText('Andi Wijaya')).toBeNull();
    expect(screen.getByText('Budi Santoso')).toBeTruthy();
    // User current tidak di team-b, jadi "Assign to me" tidak muncul
    expect(screen.queryByRole('button', { name: /Assign to me/i })).toBeNull();

    // Kembali ke Tim Produk untuk submit penuh
    fireEvent.change(teamSelect, { target: { value: 'team-a' } });
    fireEvent.click(screen.getByRole('button', { name: /Andi Wijaya/i }));
    fireEvent.click(screen.getByRole('button', { name: /Assign to me/i }));

    // Ganti Kolom Awal -> In Progress
    fireEvent.click(screen.getByRole('button', { name: 'Kolom awal' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'IN PROGRESS' }));

    // Ganti Prioritas -> HIGH
    fireEvent.click(screen.getByRole('button', { name: 'Prioritas' }));
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'HIGH' }));

    // Isi Judul, Deskripsi, Deadline
    fireEvent.change(screen.getByLabelText(/^Judul/i), { target: { value: 'Finalisasi Desain Hero' } });
    fireEvent.change(screen.getByLabelText(/^Deskripsi/i), { target: { value: 'Gunakan aset terbaru' } });
    fireEvent.change(screen.getByLabelText(/Deadline/i), { target: { value: '2026-12-20' } });

    // Lampirkan file
    const fileInput = document.getElementById('org-task-files') as HTMLInputElement;
    expect(fileInput).not.toBeNull();
    const fakeFile = new File(['hello'], 'brief.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [fakeFile] } });
    await waitFor(() => {
      expect(screen.getByText('brief.txt')).toBeTruthy();
    });

    // Submit
    fireEvent.click(screen.getByRole('button', { name: /^Kirim Task$/i }));

    await waitFor(() => {
      expect(organizationApi.sendTask).toHaveBeenCalledWith('org-1', {
        projectId: 'proj-a1',
        columnId: 'col-a2',
        title: 'Finalisasi Desain Hero',
        description: 'Gunakan aset terbaru',
        priority: 'HIGH',
        dueDate: new Date('2026-12-20T00:00:00').toISOString(),
        assigneeIds: ['u-andi', 'u-me'],
      });
      expect(taskApi.addAttachment).toHaveBeenCalledWith(
        'task-new-1',
        expect.objectContaining({
          filename: 'brief.txt',
          mimeType: 'text/plain',
        }),
      );
      expect(onTaskSent).toHaveBeenCalledWith({ id: 'task-new-1' });
    });
  });
});
