import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import ArchivePanel from './ArchivePanel';
import type { Team, Note, Organization } from '@/types';

describe('ArchivePanel Component', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const mockNotes: Note[] = [
    {
      id: 'note-1',
      title: 'Catatan Rahasia',
      kind: 'NOTE',
      content: '',
      userId: 'u1',
      parentId: null,
      coverUrl: null,
      order: 0,
      createdAt: '',
      updatedAt: '',
    },
  ];

  const mockTeams: Team[] = [
    {
      id: 'team-1',
      name: 'Tim Alpha',
    },
  ];

  const mockOrgs: Organization[] = [
    {
      id: 'org-1',
      name: 'Org Nusantara',
      createdById: 'u1',
      order: 0,
      createdAt: '',
      updatedAt: '',
    },
  ];

  it('renders empty state when there are no archived items', () => {
    render(
      <BrowserRouter>
        <ArchivePanel
          open={true}
          onClose={vi.fn()}
          archivedNav={[]}
          archivedTeams={[]}
          notes={[]}
          navIcons={{}}
          starred={[]}
          onUnarchiveAll={vi.fn()}
          renderTeamBadge={(team) => <span>{team.name[0]}</span>}
        />
      </BrowserRouter>
    );

    expect(screen.getByText('Tidak ada arsip')).toBeTruthy();
    expect(
      screen.getByText('Arsipkan tab privat, tim, atau organisasi melalui menu ⋮ atau klik kanan pada sidebar.')
    ).toBeTruthy();
  });

  it('renders archived notes, teams, and organizations and handles unarchive actions', () => {
    const onUnarchiveAll = vi.fn();
    const onUnarchiveNav = vi.fn();
    const onUnarchiveTeam = vi.fn();
    const onUnarchiveOrg = vi.fn();
    const onClose = vi.fn();

    render(
      <BrowserRouter>
        <ArchivePanel
          open={true}
          onClose={onClose}
          archivedNav={['/notes/note-1']}
          archivedTeams={mockTeams}
          archivedOrgs={mockOrgs}
          notes={mockNotes}
          navIcons={{}}
          starred={[]}
          onUnarchiveAll={onUnarchiveAll}
          onUnarchiveNav={onUnarchiveNav}
          onUnarchiveTeam={onUnarchiveTeam}
          onUnarchiveOrg={onUnarchiveOrg}
          renderTeamBadge={(team) => <span>{team.name[0]}</span>}
          renderOrgBadge={(org) => <span>{org.name[0]}</span>}
        />
      </BrowserRouter>
    );

    // Judul & Counter badge
    expect(screen.getByText('Arsip')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy(); // 1 note + 1 team + 1 org

    // Note, Team & Org items
    expect(screen.getByText('Catatan Rahasia')).toBeTruthy();
    expect(screen.getByText('Tim Alpha')).toBeTruthy();
    expect(screen.getByText('Org Nusantara')).toBeTruthy();

    // Tombol X di pojok kiri atas
    const closeBtn = screen.getByLabelText('Tutup arsip');
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();

    // Tombol Keluarkan semua
    const unarchiveAllBtn = screen.getByLabelText('Keluarkan semua dari arsip');
    fireEvent.click(unarchiveAllBtn);
    expect(onUnarchiveAll).toHaveBeenCalled();

    // Quick unarchive note
    const unarchiveNoteBtn = screen.getByLabelText('Keluarkan Catatan Rahasia dari arsip');
    fireEvent.click(unarchiveNoteBtn);
    expect(onUnarchiveNav).toHaveBeenCalledWith('/notes/note-1');

    // Quick unarchive team
    const unarchiveTeamBtn = screen.getByLabelText('Keluarkan tim Tim Alpha dari arsip');
    fireEvent.click(unarchiveTeamBtn);
    expect(onUnarchiveTeam).toHaveBeenCalledWith('team-1');

    // Quick unarchive org
    const unarchiveOrgBtn = screen.getByLabelText('Keluarkan organisasi Org Nusantara dari arsip');
    fireEvent.click(unarchiveOrgBtn);
    expect(onUnarchiveOrg).toHaveBeenCalledWith('org-1');
  });

  it('handles Escape key to close the drawer', () => {
    const onClose = vi.fn();
    render(
      <BrowserRouter>
        <ArchivePanel
          open={true}
          onClose={onClose}
          archivedNav={[]}
          archivedTeams={[]}
          notes={[]}
          navIcons={{}}
          starred={[]}
          onUnarchiveAll={vi.fn()}
          renderTeamBadge={() => null}
        />
      </BrowserRouter>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
