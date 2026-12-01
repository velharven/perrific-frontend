import { useEffect, useState } from 'react';
import {
  PanelLeft,
  Archive,
  Calendar,
  FileText,
  Users,
  Zap,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';

const STEP_INTERVAL_MS = 4200;

const STEPS = [
  {
    num: 1,
    tag: '01',
    tabLabel: 'Buat Ruang Kerja & Tim',
    desc: 'Bagikan kode undangan 8 digit agar rekan kerja langsung bergabung tanpa konfigurasi rumit.',
    badge: 'Setup < 2 menit tanpa konfigurasi database',
    path: 'purrific.app / workspace / setup-tim',
  },
  {
    num: 2,
    tag: '02',
    tabLabel: 'Tugaskan di Kanban Board',
    desc: 'Atur prioritas, tenggat waktu, dan delegasikan pekerjaan langsung ke anggota tim.',
    badge: 'Drag-and-drop responsif & delegasi tugas langsung',
    path: 'purrific.app / workspace / board-kanban',
  },
  {
    num: 3,
    tag: '03',
    tabLabel: 'Jadwalkan ke Kalender Harian',
    desc: 'Tugas tim muncul di sidebar kalender, siap diatur via time-blocking & sync Google Calendar.',
    badge: 'Time-blocking kalender & sinkronisasi Google Calendar 2-arah',
    path: 'purrific.app / workspace / kalender-harian',
  },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState<number>(1);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveStep((prev) => (prev % STEPS.length) + 1);
    }, STEP_INTERVAL_MS);

    return () => clearInterval(id);
  }, []);

  const currentStep = STEPS[activeStep - 1];

  return (
    <section id="cara-kerja" className="relative overflow-hidden bg-white py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1140px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-bold tracking-widest text-perrific-violet uppercase">
            Cara Kerja
          </span>
          <h2 className="mt-2 font-manrope text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] text-perrific-graphite sm:text-[38px]">
            Hanya Dalam 3 Langkah Sederhana
          </h2>
          <p className="mt-3 font-manrope text-sm leading-relaxed text-perrific-graphite/70 sm:text-base">
            Alur otomatis dari pembentukan ruang tim hingga tugas terjurnal rapi di kalender harian anggota.
          </p>
        </div>

        {/* Non-Interactive Auto-Cycling 3-Step Indicators */}
        <ol className="mx-auto mt-10 grid max-w-[1040px] grid-cols-1 gap-3.5 sm:grid-cols-3">
          {STEPS.map((s) => {
            const isActive = activeStep === s.num;
            return (
              <li
                key={s.num}
                aria-current={isActive ? 'step' : undefined}
                className={`relative overflow-hidden rounded-2xl border p-4 transition-colors duration-300 ${
                  isActive
                    ? 'border-[#0B0B0E] bg-[#0B0B0E] text-white shadow-[0_14px_34px_rgba(11,11,14,0.16)]'
                    : 'border-gray-200/90 bg-[#FAFAFA] text-perrific-graphite'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                      isActive ? 'bg-[#FF500B] text-white' : 'bg-gray-200/80 text-gray-600'
                    }`}
                  >
                    {s.tag}
                  </span>
                  <span
                    className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      isActive ? 'text-[#FF8A3D]' : 'text-gray-400'
                    }`}
                  >
                    {isActive ? 'Berjalan' : 'Tahap ' + s.tag}
                  </span>
                </div>

                <p
                  className={`mt-3 font-manrope text-sm font-extrabold leading-snug ${
                    isActive ? 'text-white' : 'text-perrific-graphite'
                  }`}
                >
                  {s.tabLabel}
                </p>
                <p
                  className={`mt-1.5 font-manrope text-xs leading-relaxed ${
                    isActive ? 'text-white/70' : 'text-perrific-graphite/60'
                  }`}
                >
                  {s.desc}
                </p>

                {/* Auto-advancing orange progress bar */}
                <div
                  className={`mt-3.5 h-1 w-full overflow-hidden rounded-full ${
                    isActive ? 'bg-white/15' : 'bg-gray-200/70'
                  }`}
                >
                  {isActive && (
                    <span
                      key={activeStep}
                      className="block h-full w-full bg-gradient-to-r from-[#FF500B] to-[#FF8A3D] animate-step-progress"
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {/* Animated Non-Interactive Workspace Showcase */}
        <div className="relative mt-8 text-left pointer-events-none select-none">
          <div className="pointer-events-none absolute -inset-4 -z-10 rounded-[40px] bg-gradient-to-tr from-[#FF500B]/10 via-amber-200/20 to-orange-200/15 blur-3xl sm:-inset-8" />

          <div className="relative mx-auto max-w-[1040px] overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-[0_24px_60px_rgba(11,11,14,0.1)]">
            {/* Obsidian Window Titlebar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0B0B0E] px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                <span className="ml-3 hidden font-mono text-[11px] text-white/55 sm:inline">
                  {currentStep.path}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Sync Aktif
              </span>
            </div>

            {/* App Layout: Left Purrific Sidebar + Right Animated Step Stage */}
            <div className="grid min-h-[410px] grid-cols-1 divide-y divide-gray-100 bg-white md:grid-cols-12 md:divide-x md:divide-y-0">
              {/* Left Sidebar */}
              <div className="flex flex-col justify-between bg-[#FBFBFB] p-3.5 md:col-span-4 lg:col-span-3">
                <div>
                  <div className="flex items-center justify-between border-b border-gray-100/80 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-500 shadow-sm">
                        <PanelLeft size={13} strokeWidth={1.5} aria-hidden="true" />
                      </div>
                      <span className="font-manrope text-xs font-bold text-perrific-graphite">
                        Purrific Workspace
                      </span>
                    </div>
                    <span className="flex h-6 w-6 items-center justify-center rounded-md text-gray-400">
                      <Archive size={13} strokeWidth={1.5} aria-hidden="true" />
                    </span>
                  </div>

                  {/* Section 1: PRIVAT */}
                  <div className="mt-3.5">
                    <div className="mb-1 flex items-center justify-between px-1">
                      <p className="font-mono text-[10px] font-bold tracking-widest text-perrific-wood uppercase">
                        PRIVAT
                      </p>
                      <span className="text-[10px] text-gray-400">▾</span>
                    </div>
                    <div className="space-y-0.5">
                      <div
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 font-manrope text-xs transition-colors ${
                          activeStep === 3
                            ? 'border border-gray-200/80 bg-white font-bold text-perrific-graphite shadow-sm'
                            : 'font-medium text-gray-600'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <Calendar
                            size={13}
                            strokeWidth={1.5}
                            aria-hidden="true"
                            className={`shrink-0 ${
                              activeStep === 3 ? 'text-perrific-violet' : 'text-gray-400'
                            }`}
                          />
                          <span>Harian</span>
                        </span>
                        {activeStep === 3 && (
                          <span className="h-1.5 w-1.5 rounded-full bg-perrific-violet" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-manrope text-xs font-medium text-gray-600">
                        <FileText
                          size={13}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className="shrink-0 text-gray-400"
                        />
                        <span>Catatan Sprint</span>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: TIM SAYA */}
                  <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between px-1">
                      <p className="font-mono text-[10px] font-bold tracking-widest text-perrific-wood uppercase">
                        TIM SAYA
                      </p>
                      <span className="text-[10px] text-gray-400">▾</span>
                    </div>

                    <div className="space-y-0.5">
                      <div
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 font-manrope text-xs transition-colors ${
                          activeStep === 1
                            ? 'border border-gray-200/80 bg-white font-bold text-perrific-graphite shadow-sm'
                            : 'bg-gray-100/90 font-bold text-perrific-graphite'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-perrific-violet/10 font-mono text-[10px] font-bold text-perrific-violet">
                            TP
                          </span>
                          <span className="truncate">Tim Produk &amp; Eng</span>
                        </span>
                        {activeStep === 1 && (
                          <span className="rounded bg-perrific-violet/10 px-1 font-mono text-[9px] font-bold text-perrific-violet">
                            Baru
                          </span>
                        )}
                      </div>

                      <div
                        className={`ml-4 flex items-center justify-between rounded-lg px-2.5 py-1.5 font-manrope text-xs transition-colors ${
                          activeStep === 2
                            ? 'border border-gray-200/80 bg-white font-bold text-perrific-graphite shadow-sm'
                            : 'font-medium text-gray-600'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          {activeStep === 2 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-perrific-violet" />
                          )}
                          <span>Board Kanban</span>
                        </span>
                        <span className="rounded bg-gray-100 px-1 font-mono text-[9px] text-gray-600">
                          Sprint 4
                        </span>
                      </div>

                      <div className="ml-4 flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-manrope text-[11px] text-gray-500">
                        <Users
                          size={12}
                          strokeWidth={1.4}
                          aria-hidden="true"
                          className="shrink-0 text-gray-400"
                        />
                        <span>4 Anggota</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* User Profile */}
                <div className="border-t border-gray-100/80 pt-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B0B0E] font-mono text-[10px] font-bold text-white">
                      VH
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-manrope text-xs font-bold leading-tight text-perrific-graphite">
                        VelHarven
                      </p>
                      <p className="flex items-center gap-1 text-[10px] font-medium leading-none text-emerald-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span>Online</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Animated Step Content */}
              <div className="flex flex-col justify-between bg-white p-5 sm:p-6 md:col-span-8 lg:col-span-9">
                <div key={activeStep} className="animate-step-panel-enter">
                  {activeStep === 1 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <span className="font-mono text-[10px] font-bold tracking-wider text-perrific-wood uppercase">
                            LANGKAH 01 · SETUP TIM
                          </span>
                          <h3 className="mt-0.5 font-manrope text-lg font-bold text-perrific-graphite">
                            Ruang Kerja: Tim Produk &amp; Engineering
                          </h3>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 animate-bento-sync-pulse">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>Siap Dipakai</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-4">
                          <span className="font-mono text-[10px] font-bold tracking-wider text-perrific-wood uppercase">
                            Kode Undangan Anggota
                          </span>
                          <div className="mt-2 flex items-center gap-2.5">
                            <span className="rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 font-mono text-xl font-extrabold tracking-wider text-perrific-graphite shadow-sm">
                              PURR-2026
                            </span>
                            <span className="rounded-md bg-perrific-violet/10 px-2.5 py-1.5 font-manrope text-xs font-bold text-perrific-violet animate-bento-sync-pulse">
                              Aktif
                            </span>
                          </div>
                          <p className="mt-2 font-manrope text-[11px] text-perrific-graphite/60">
                            Bagikan kode ini ke rekan kerjamu untuk langsung bergabung tanpa menunggu konfirmasi manual.
                          </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-4">
                          <span className="font-mono text-[10px] font-bold tracking-wider text-gray-500 uppercase">
                            Anggota Bergabung (4)
                          </span>
                          <div className="mt-2.5 space-y-2">
                            {[
                              { name: 'VelHarven', role: 'Ketua Tim / Admin', avatar: 'VH' },
                              { name: 'Sarah Amanda', role: 'Frontend Engineer', avatar: 'SA' },
                              { name: 'Budi Santoso', role: 'Backend Engineer', avatar: 'BS' },
                            ].map((m) => (
                              <div
                                key={m.avatar}
                                className="flex items-center justify-between font-manrope text-xs"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-perrific-violet text-[9px] font-bold text-white">
                                    {m.avatar}
                                  </span>
                                  <span className="font-semibold text-perrific-graphite">
                                    {m.name}
                                  </span>
                                </div>
                                <span className="text-[10px] text-gray-500">{m.role}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStep === 2 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <span className="font-mono text-[10px] font-bold tracking-wider text-perrific-wood uppercase">
                            LANGKAH 02 · KANBAN BOARD
                          </span>
                          <h3 className="mt-0.5 font-manrope text-lg font-bold text-perrific-graphite">
                            Board Kolaborasi: Sprint Peluncuran
                          </h3>
                        </div>
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-perrific-violet">
                          <Zap size={12} className="shrink-0" />
                          Terhubung ke Kalender
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="space-y-2.5 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 font-manrope text-xs font-bold text-perrific-graphite">
                              <span className="h-2 w-2 rounded-full bg-amber-400" />
                              Sedang Dikerjakan
                            </span>
                            <span className="rounded border border-gray-200 bg-white px-1.5 font-mono text-[10px] font-bold text-gray-500">
                              1
                            </span>
                          </div>

                          <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm animate-bento-kanban-shift">
                            <div className="flex items-center justify-between border-b border-gray-100 pb-1.5">
                              <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                                Prioritas Tinggi
                              </span>
                              <span className="font-mono text-[10px] font-bold text-rose-600">
                                Hari Ini, 15:00
                              </span>
                            </div>
                            <h4 className="mt-2 font-manrope text-xs font-bold leading-snug text-perrific-graphite">
                              Integrasi Google Calendar &amp; Real-time Socket
                            </h4>
                            <div className="mt-2.5 flex items-center justify-between border-t border-gray-100 pt-2 font-manrope text-[10px] text-gray-500">
                              <span>PJ: VelHarven</span>
                              <span className="inline-flex items-center gap-1 font-semibold text-perrific-violet">
                                <span>Siap Dijadwalkan</span>
                                <Zap size={11} className="shrink-0" />
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2.5 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 font-manrope text-xs font-bold text-perrific-graphite">
                              <span className="h-2 w-2 rounded-full bg-emerald-500" />
                              Selesai
                            </span>
                            <span className="rounded border border-gray-200 bg-white px-1.5 font-mono text-[10px] font-bold text-gray-500">
                              2
                            </span>
                          </div>

                          <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-2.5 opacity-80">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700">
                              Backend
                            </span>
                            <p className="font-manrope text-xs font-medium text-perrific-graphite line-through opacity-70">
                              Inisialisasi Skema Database Prisma
                            </p>
                          </div>

                          <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-2.5 opacity-80">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-700">
                              Desain
                            </span>
                            <p className="font-manrope text-xs font-medium text-perrific-graphite line-through opacity-70">
                              Penyelarasan Warna &amp; Typography
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeStep === 3 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <span className="font-mono text-[10px] font-bold tracking-wider text-perrific-wood uppercase">
                            LANGKAH 03 · KALENDER HARIAN SAYA
                          </span>
                          <h3 className="mt-0.5 font-manrope text-lg font-bold text-perrific-graphite">
                            Agenda Harian: 28 September
                          </h3>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 animate-bento-sync-pulse">
                          <CheckCircle2 size={12} className="shrink-0" />
                          Google Calendar 2-Way Sync
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50/50 p-2.5 text-xs">
                          <span className="pt-0.5 font-mono text-xs font-bold text-gray-400">
                            09:00
                          </span>
                          <div className="flex-1">
                            <p className="font-manrope font-semibold text-perrific-graphite">
                              Daily Standup Team
                            </p>
                            <span className="text-[10px] text-blue-600">Google Meet</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-perrific-violet/30 bg-white p-3 shadow-sm animate-bento-task-flow">
                          <span className="pt-0.5 font-mono text-xs font-extrabold text-perrific-violet">
                            10:00 - 12:00
                          </span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-manrope text-xs font-bold text-perrific-graphite">
                                Integrasi Google Calendar &amp; Real-time Socket
                              </h4>
                              <span className="rounded bg-perrific-violet/10 px-2 py-0.5 text-[9px] font-bold text-perrific-violet">
                                Dari Board Tim
                              </span>
                            </div>
                            <p className="mt-1 font-manrope text-[11px] text-perrific-graphite/60">
                              Slot Waktu Fokus · Dijadwalkan langsung dari drawer tugas tim
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50/50 p-2.5 text-xs">
                          <span className="pt-0.5 font-mono text-xs font-bold text-gray-400">
                            13:30
                          </span>
                          <div className="flex-1">
                            <p className="font-manrope font-semibold text-perrific-graphite">
                              Deep Focus: Review PR &amp; Deploy
                            </p>
                            <span className="text-[10px] text-amber-700">1.5 Jam</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Callout */}
                <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-center">
                  <p className="flex items-center justify-center gap-1.5 font-manrope text-xs text-perrific-graphite/70">
                    <Lightbulb
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="shrink-0 text-amber-500"
                    />
                    <span>
                      <strong className="text-perrific-graphite">Hasil:</strong> {currentStep.badge}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
