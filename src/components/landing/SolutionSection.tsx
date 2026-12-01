import { Columns3, Calendar, RefreshCw, Bell, CheckCircle2, ArrowRight, FileText } from 'lucide-react';

export default function SolutionSection() {
  return (
    <section id="fitur" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-bold tracking-widest text-perrific-violet uppercase">
            Fitur Utama
          </span>
          <h2 className="mt-2 font-manrope text-[28px] font-extrabold leading-[1.08] tracking-[-0.03em] text-perrific-graphite sm:text-[38px]">
            Semua Yang Dibutuhkan, Tanpa Kerumitan.
          </h2>
          <p className="mx-auto mt-3.5 max-w-[52ch] font-manrope text-sm leading-relaxed text-perrific-graphite/70 sm:text-base">
            Empat pilar utama yang bekerja harmonis di belakang layar untuk memastikan ritme kerja tim tetap terukur dan santai.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1: Featured Obsidian Card — Integrasi Tugas ke Kalender */}
          <div
            data-testid="bento-featured-card"
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0B0B0E] p-6 text-white shadow-[0_20px_50px_rgba(11,11,14,0.16)] sm:p-8 lg:col-span-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#FF500B]/20 blur-3xl"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-[#FF8A3D]">
                  <RefreshCw size={18} strokeWidth={1.8} />
                </div>
                <span className="rounded-full border border-[#FF500B]/35 bg-[#FF500B]/15 px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-[#FF8A3D] uppercase">
                  Otomatis Tanpa Webhook
                </span>
              </div>
              <h3 className="mt-5 font-manrope text-xl font-extrabold tracking-tight text-white">
                Integrasi Tugas ke Kalender
              </h3>
              <p className="mt-2 max-w-[50ch] font-manrope text-xs leading-relaxed text-white/70 sm:text-sm">
                Tugas yang didelegasikan di board tim langsung tersedia di sidebar kalender harian — siap masuk ke linimasa waktumu tanpa salin-tempel manual.
              </p>
            </div>

            {/* Animated Micro-UI: Task flowing from Team Board sidebar into Daily slot */}
            <div className="relative z-10 mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1.15fr] sm:items-center">
                <div className="rounded-xl border border-white/10 bg-[#141418] p-3">
                  <p className="font-mono text-[10px] font-bold tracking-wider text-white/45 uppercase">
                    Sidebar Tugas Tim
                  </p>
                  <div className="mt-2 rounded-lg border border-[#FF500B]/40 bg-[#FF500B]/15 p-2.5 animate-bento-task-flow">
                    <span className="font-mono text-[9px] font-bold text-[#FF8A3D] uppercase">
                      Sprint 4 · PJ Kamu
                    </span>
                    <p className="mt-0.5 font-manrope text-xs font-bold text-white">
                      Integrasi Auth &amp; Sync
                    </p>
                  </div>
                </div>

                <div className="hidden justify-center text-[#FF8A3D] sm:flex">
                  <ArrowRight size={16} strokeWidth={2} />
                </div>

                <div className="rounded-xl border border-white/10 bg-[#141418] p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] font-bold tracking-wider text-white/45 uppercase">
                      Kalender Hari Ini
                    </p>
                    <span className="inline-flex items-center gap-1 font-mono text-[9px] font-semibold text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Terjadwal
                    </span>
                  </div>
                  <div className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2">
                    <span className="font-mono text-[10px] font-bold text-emerald-300">
                      10:00 – 12:00
                    </span>
                    <p className="font-manrope text-xs font-semibold text-white">
                      Integrasi Auth &amp; Sync
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Kanban Board Tim */}
          <div className="flex flex-col justify-between rounded-3xl border border-gray-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(11,11,14,0.03)] sm:p-8 lg:col-span-5">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-[#FAFAFA] text-perrific-graphite">
                <Columns3 size={18} strokeWidth={1.7} />
              </div>
              <h3 className="mt-5 font-manrope text-lg font-extrabold tracking-tight text-perrific-graphite">
                Kanban Board Tim
              </h3>
              <p className="mt-1.5 font-manrope text-xs leading-relaxed text-perrific-graphite/65 sm:text-sm">
                Kelola alur kerja proyek dalam papan visual real-time. Perpindahan status langsung terlihat oleh seluruh anggota tim.
              </p>
            </div>

            {/* Animated Micro-UI: Kanban columns with shifting active card */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 rounded-2xl border border-gray-200/80 bg-[#FAFAFA] p-3">
              <div className="rounded-xl border border-gray-200/70 bg-white p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  <span className="font-mono text-[9px] font-bold text-gray-500 uppercase">
                    Dikerjakan
                  </span>
                </div>
                <div className="mt-2 rounded-lg border border-perrific-violet/30 bg-perrific-paper p-2 shadow-sm animate-bento-kanban-shift">
                  <p className="font-manrope text-[11px] font-bold text-perrific-graphite leading-tight">
                    API Webhook
                  </p>
                  <span className="mt-1 inline-block font-mono text-[9px] font-semibold text-perrific-violet">
                    Prioritas
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-gray-200/70 bg-white p-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="font-mono text-[9px] font-bold text-gray-500 uppercase">
                    Selesai
                  </span>
                </div>
                <div className="mt-2 rounded-lg border border-gray-100 bg-gray-50 p-2">
                  <p className="font-manrope text-[11px] font-medium text-gray-400 line-through leading-tight">
                    Skema DB Tim
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Google Calendar & Pengingat */}
          <div className="flex flex-col justify-between rounded-3xl border border-gray-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(11,11,14,0.03)] sm:p-8 lg:col-span-5">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-[#FAFAFA] text-perrific-graphite">
                <Bell size={18} strokeWidth={1.7} />
              </div>
              <h3 className="mt-5 font-manrope text-lg font-extrabold tracking-tight text-perrific-graphite">
                Google Calendar &amp; Pengingat
              </h3>
              <p className="mt-1.5 font-manrope text-xs leading-relaxed text-perrific-graphite/65 sm:text-sm">
                Sinkronisasi dua arah dengan Google Calendar serta pengingat tenggat waktu otomatis agar target tim tidak terlewat.
              </p>
            </div>

            {/* Animated Micro-UI: Sync pulse badge & reminder card */}
            <div className="mt-6 space-y-2.5 rounded-2xl border border-gray-200/80 bg-[#FAFAFA] p-3.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 animate-bento-sync-pulse">
                <CheckCircle2 size={12} strokeWidth={2} />
                Google Calendar 2-Arah Aktif
              </div>
              <div className="flex items-center justify-between rounded-xl border border-gray-200/80 bg-white px-3 py-2.5">
                <div>
                  <p className="font-manrope text-xs font-bold text-perrific-graphite">
                    Deadline: Review Sprint
                  </p>
                  <p className="font-mono text-[10px] text-gray-500">
                    Pengingat 15 menit sebelum
                  </p>
                </div>
                <span className="rounded-md bg-[#FF500B]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-perrific-violet">
                  15:00
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Kalender Harian & Catatan Terpadu */}
          <div className="flex flex-col justify-between rounded-3xl border border-gray-200/90 bg-[#FAFAFA] p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-perrific-graphite">
                <Calendar size={18} strokeWidth={1.7} />
              </div>
              <h3 className="mt-5 font-manrope text-lg font-extrabold tracking-tight text-perrific-graphite">
                Kalender Harian &amp; Catatan Terpadu
              </h3>
              <p className="mt-1.5 max-w-[54ch] font-manrope text-xs leading-relaxed text-perrific-graphite/65 sm:text-sm">
                Susun agenda harian per jam dengan time-blocking visual sambil menyimpan catatan rapat dan checklist pribadi dalam satu ruang yang rapi.
              </p>
            </div>

            {/* Animated Micro-UI: Block Notes + Daily Timeline */}
            <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-gray-200/80 bg-white p-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-100 bg-[#FAFAFA] p-3">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <FileText size={13} strokeWidth={1.7} />
                  <span className="font-mono text-[10px] font-bold uppercase">
                    Catatan &amp; Checklist
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5 font-manrope text-xs text-perrific-graphite">
                  <li className="flex items-center gap-2">
                    <span className="flex h-3.5 w-3.5 items-center justify-center rounded bg-emerald-500 text-[9px] text-white">
                      ✓
                    </span>
                    <span className="line-through opacity-60">Finalisasi UI Board</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 rounded border border-gray-300 bg-white" />
                    <span className="font-medium">Uji sinkronisasi jadwal</span>
                  </li>
                </ul>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-gray-100 bg-[#FAFAFA] p-3">
                <p className="font-mono text-[10px] font-bold text-gray-500 uppercase">
                  Linimasa Time-Blocking
                </p>
                <div className="relative mt-2 space-y-2">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1 top-1 z-10 h-0.5 rounded-full bg-gradient-to-r from-transparent via-[#FF500B]/70 to-transparent animate-bento-timeline-scan"
                  />
                  <div className="flex items-center gap-2 rounded-lg border border-gray-200/70 bg-white px-2.5 py-1.5 text-xs">
                    <span className="font-mono text-[10px] font-bold text-perrific-violet">
                      09:00
                    </span>
                    <span className="font-manrope font-semibold text-perrific-graphite">
                      Daily Standup
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-gray-200/70 bg-white px-2.5 py-1.5 text-xs">
                    <span className="font-mono text-[10px] font-semibold text-gray-400">
                      13:30
                    </span>
                    <span className="font-manrope font-medium text-gray-600">
                      Deep Focus Coding
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
