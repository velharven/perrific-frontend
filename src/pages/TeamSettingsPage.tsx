import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { teamApi } from '@/api/teams';
import { SettingsBlock } from '@/components/ui/SettingsShell';
import TeamInviteLinkControls from '@/components/team/TeamInviteLinkControls';
import { useAuth } from '@/store/auth';
import { APP_SIDEBAR_EVENT, isAppSidebarCollapsed } from '@/components/layout/AppLayout';
import { FormSettingsSkeleton } from '@/components/ui/loading';
import type { Team } from '@/types';

export default function TeamSettingsPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const { user } = useAuth();
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState<'undang' | 'anggota'>('undang');
  const [email, setEmail] = useState('');
  // Offset pill fixed agar center ke area konten (di luar sidebar utama).
  const [sbCollapsed, setSbCollapsed] = useState<boolean>(isAppSidebarCollapsed);

  useEffect(() => {
    const sync = () => setSbCollapsed(isAppSidebarCollapsed());
    window.addEventListener(APP_SIDEBAR_EVENT, sync);
    return () => window.removeEventListener(APP_SIDEBAR_EVENT, sync);
  }, []);

  useEffect(() => {
    if (!teamId) return;
    setLoading(true);
    teamApi
      .getTeam(teamId)
      .then(setTeam)
      .catch(() => setTeam(null))
      .finally(() => setLoading(false));
  }, [teamId]);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!teamId || !email.trim()) return;
    await teamApi.addMember(teamId, { email });
    setEmail('');
    const updated = await teamApi.getTeam(teamId).catch(() => null);
    if (updated) setTeam(updated);
  }

  if (loading) return <FormSettingsSkeleton />;
  if (!team) return <p className="text-gray-500">Tim tidak ditemukan.</p>;

  const isAdmin = team.members?.some((m) => m.userId === user?.id && m.role === 'ADMIN') ?? false;
  const canManageInvite = isAdmin || team.canManageInvite;

  return (
    <div className="flex min-h-full w-full flex-col space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="mt-0.5 text-sm text-gray-500">Kelola tim {team.name}</p>
      </div>
      <div className="flex-1 space-y-5">
        {section === 'undang' ? (
        <SettingsBlock title="Undang anggota" desc="Link invite terenkripsi atau email langsung">
          {canManageInvite && (
            <TeamInviteLinkControls team={team} showManageControls onTeamUpdated={setTeam} />
          )}
          <form onSubmit={handleInvite} className="mt-3 flex gap-2">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email anggota"
              className="min-w-0 flex-1 rounded-[10px] border border-perrific-line bg-white px-3 py-2.5 font-manrope text-sm text-perrific-graphite placeholder:text-perrific-graphite/40 focus:border-perrific-violet focus:outline-none focus:ring-2 focus:ring-perrific-violet/20"
            />
            <button className="shrink-0 rounded-full bg-perrific-violet px-5 py-2.5 font-manrope text-sm font-semibold text-white transition hover:bg-[#E64D0A]">
              Undang
            </button>
          </form>
        </SettingsBlock>
        ) : (
        <SettingsBlock title="Anggota" desc={`${team.members?.length ?? 0} anggota tim`}>
          <div className="overflow-hidden rounded-[10px] border border-perrific-line">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="px-3 py-2">Nama</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Role</th>
                </tr>
              </thead>
              <tbody>
                {team.members?.map((member) => (
                  <tr key={member.id} className="border-t border-gray-100">
                    <td className="px-3 py-2">{member.user?.name}</td>
                    <td className="max-w-[140px] truncate px-3 py-2 text-gray-500">{member.user?.email}</td>
                    <td className="px-3 py-2">{member.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
        </SettingsBlock>
        )}
      </div>
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center transition-[left] duration-200 ${
          sbCollapsed ? 'md:left-0' : 'md:left-64'
        }`}
      >
        <div
          className="pointer-events-auto nice-scroll flex max-w-[calc(100vw-2rem)] gap-1 overflow-x-auto rounded-full border border-gray-200 bg-white/95 p-1.5 shadow-[0_8px_24px_rgba(26,26,30,0.14)] backdrop-blur"
          role="tablist"
          aria-label="Settings tim"
        >
          {(
            [
              { id: 'undang', label: 'Undang' },
              { id: 'anggota', label: 'Anggota' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={section === t.id}
              onClick={() => setSection(t.id)}
              className={`shrink-0 rounded-full px-4 py-2 font-manrope text-xs font-semibold transition ${
                section === t.id
                  ? 'bg-perrific-graphite text-white'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-perrific-graphite'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
