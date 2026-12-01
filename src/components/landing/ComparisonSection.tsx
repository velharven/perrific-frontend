import { Check, Minus, X, Columns3, Calendar, RefreshCw, Clock, Zap, FileText } from 'lucide-react';

function StatusBadge({ type }: { type: 'supported' | 'partial' | 'unsupported' }) {
  if (type === 'supported') {
    return (
      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200/70">
        <Check size={11} strokeWidth={2.5} />
      </div>
    );
  }
  if (type === 'partial') {
    return (
      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
        <Minus size={10} strokeWidth={2.5} />
      </div>
    );
  }
  return (
    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-300">
      <X size={10} strokeWidth={2.5} />
    </div>
  );
}

const COMPARISON_ROWS = [
  {
    icon: <Columns3 size={17} strokeWidth={1.7} className="text-perrific-violet" />,
    feature: 'Manajemen Kanban Tim',
    purrificText: 'Bawaan & Real-time',
    workspace: { text: 'Perlu setup database manual', type: 'partial' as const },
    projectMgmt: { text: 'Mendukung sprint developer', type: 'supported' as const },
  },
  {
    icon: <Calendar size={17} strokeWidth={1.7} className="text-perrific-amber" />,
    feature: 'Time-Blocking Harian Pribadi',
    purrificText: 'Terintegrasi Penuh',
    workspace: { text: 'Input manual via template', type: 'partial' as const },
    projectMgmt: { text: 'Hanya level sprint tim', type: 'unsupported' as const },
  },
  {
    icon: <RefreshCw size={17} strokeWidth={1.7} className="text-emerald-500" />,
    feature: 'Penjadwalan Tugas Tim ke Kalender',
    purrificText: 'Drag & Drop + Sidebar Terpadu',
    workspace: { text: 'Tidak ada (salin manual)', type: 'unsupported' as const },
    projectMgmt: { text: 'Tidak ada kalender personal', type: 'unsupported' as const },
  },
  {
    icon: <Clock size={17} strokeWidth={1.7} className="text-blue-500" />,
    feature: 'Integrasi Google Calendar 2-Arah',
    purrificText: 'Tersedia Langsung',
    workspace: { text: 'Perlu plugin / kalender terpisah', type: 'partial' as const },
    projectMgmt: { text: 'Tidak tersedia integrasi', type: 'unsupported' as const },
  },
  {
    icon: <Zap size={17} strokeWidth={1.7} className="text-amber-500" />,
    feature: 'Setup Cepat Tanpa Rumus (< 2 Menit)',
    purrificText: '< 2 Menit Siap Pakai',
    workspace: { text: '1 – 2 jam menyusun struktur', type: 'partial' as const },
    projectMgmt: { text: 'Konfigurasi scrum cukup rumit', type: 'partial' as const },
  },
  {
    icon: <FileText size={17} strokeWidth={1.7} className="text-rose-500" />,
    feature: 'Catatan & Dokumen Terpadu',
    purrificText: 'Block Editor & Tabel',
    workspace: { text: 'Dukungan blok sangat kaya', type: 'supported' as const },
    projectMgmt: { text: 'Hanya modul wiki proyek', type: 'partial' as const },
  },
];

export default function ComparisonSection() {
  return (
    <section
      id="perbandingan"
      className="border-y border-gray-200/70 bg-[#FAFAFA] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <span className="font-mono text-xs font-bold tracking-widest text-perrific-violet uppercase">
            Perbandingan
          </span>
          <h2 className="mt-2 font-manrope text-[28px] font-extrabold tracking-[-0.03em] text-perrific-graphite sm:text-[38px]">
            Purrific vs. Solusi Lainnya
          </h2>
          <p className="mt-3 font-manrope text-sm text-perrific-graphite/65 sm:text-base">
            Lihat mengapa tim kecil berpindah dari alat serba manual dan papan sprint yang berat ke satu alur terpadu.
          </p>
        </div>

        {/* Single-DOM Responsive Matrix: stacked cards on mobile, 4-column obsidian-pillar matrix on desktop */}
        <div className="space-y-4 lg:space-y-0">
          {/* Desktop Column Headers */}
          <div className="hidden lg:grid lg:grid-cols-[1.25fr_1.2fr_1fr_1fr] lg:items-end">
            <div className="px-5 pb-3 font-mono text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              FITUR UTAMA
            </div>
            <div
              data-testid="comparison-purrific-pillar"
              className="rounded-t-2xl border border-b-0 border-[#FF500B]/35 bg-[#0B0B0E] px-5 py-4 text-center shadow-[0_-8px_30px_rgba(255,80,11,0.08)]"
            >
              <span className="font-mono text-xs font-extrabold tracking-widest text-[#FF8A3D] uppercase">
                PURRIFIC
              </span>
            </div>
            <div className="px-5 pb-3 font-mono text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              WORKSPACE DOKUMEN
            </div>
            <div className="px-5 pb-3 font-mono text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              PROJECT MANAGEMENT
            </div>
          </div>

          {/* Rows */}
          <div className="space-y-4 lg:space-y-0 lg:overflow-hidden lg:rounded-b-2xl lg:rounded-tl-2xl lg:rounded-tr-2xl">
            {COMPARISON_ROWS.map((row, idx) => {
              const isLast = idx === COMPARISON_ROWS.length - 1;
              return (
                <div
                  key={row.feature}
                  className="grid grid-cols-1 gap-2.5 rounded-2xl border border-gray-200/90 bg-white p-4 shadow-[0_6px_20px_rgba(11,11,14,0.03)] lg:grid-cols-[1.25fr_1.2fr_1fr_1fr] lg:items-stretch lg:gap-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
                >
                  {/* Feature Cell */}
                  <div
                    className={`flex items-center gap-3 pb-1 lg:border-l lg:border-gray-200/80 lg:bg-white lg:px-5 lg:py-4 ${
                      idx === 0 ? 'lg:rounded-tl-2xl lg:border-t' : ''
                    } ${
                      isLast
                        ? 'lg:rounded-bl-2xl lg:border-b'
                        : 'lg:border-b lg:border-b-gray-100'
                    }`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200/80 bg-[#FAFAFA]">
                      {row.icon}
                    </div>
                    <span className="font-manrope text-[14px] font-bold leading-snug text-perrific-graphite">
                      {row.feature}
                    </span>
                  </div>

                  {/* Purrific Cell */}
                  <div
                    data-label="Purrific"
                    className={`rounded-xl bg-[#0B0B0E] px-4 py-3 text-white before:mb-1 before:block before:font-mono before:text-[10px] before:font-bold before:tracking-wider before:text-[#FF8A3D] before:uppercase before:content-[attr(data-label)] lg:flex lg:items-center lg:justify-between lg:rounded-none lg:border-x lg:border-[#FF500B]/35 lg:px-5 lg:py-4 lg:before:hidden ${
                      isLast
                        ? 'lg:rounded-b-2xl lg:border-b lg:border-b-[#FF500B]/35'
                        : 'lg:border-b lg:border-b-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 lg:w-full">
                      <span className="font-manrope text-xs font-bold leading-tight text-white sm:text-[13px]">
                        {row.purrificText}
                      </span>
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FF500B] text-white">
                        <Check size={13} strokeWidth={2.5} />
                      </div>
                    </div>
                  </div>

                  {/* Workspace Dokumen Cell */}
                  <div
                    data-label="Workspace Dokumen"
                    className={`rounded-xl bg-[#FAFAFA] px-3.5 py-2.5 before:mb-1 before:block before:font-mono before:text-[10px] before:font-bold before:tracking-wider before:text-gray-400 before:uppercase before:content-[attr(data-label)] lg:flex lg:items-center lg:justify-between lg:rounded-none lg:bg-white lg:px-5 lg:py-4 lg:before:hidden ${
                      idx === 0 ? 'lg:border-t lg:border-t-gray-200/80' : ''
                    } ${
                      isLast
                        ? 'lg:border-b lg:border-b-gray-200/80'
                        : 'lg:border-b lg:border-b-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 lg:w-full">
                      <span className="font-manrope text-xs leading-relaxed text-gray-500">
                        {row.workspace.text}
                      </span>
                      <StatusBadge type={row.workspace.type} />
                    </div>
                  </div>

                  {/* Project Management Cell */}
                  <div
                    data-label="Project Management"
                    className={`rounded-xl bg-[#FAFAFA] px-3.5 py-2.5 before:mb-1 before:block before:font-mono before:text-[10px] before:font-bold before:tracking-wider before:text-gray-400 before:uppercase before:content-[attr(data-label)] lg:flex lg:items-center lg:justify-between lg:rounded-none lg:border-r lg:border-gray-200/80 lg:bg-white lg:px-5 lg:py-4 lg:before:hidden ${
                      idx === 0 ? 'lg:rounded-tr-2xl lg:border-t lg:border-t-gray-200/80' : ''
                    } ${
                      isLast
                        ? 'lg:rounded-br-2xl lg:border-b lg:border-b-gray-200/80'
                        : 'lg:border-b lg:border-b-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 lg:w-full">
                      <span className="font-manrope text-xs leading-relaxed text-gray-500">
                        {row.projectMgmt.text}
                      </span>
                      <StatusBadge type={row.projectMgmt.type} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
