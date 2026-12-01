import { Eye, CalendarClock, Rocket, Check } from 'lucide-react';

const PERSONAS = [
  {
    role: 'KETUA TIM / PM',
    chip: '0 pesan tanya status',
    title: 'Tidak Perlu Lagi Menagih Manual',
    desc: 'Pantau perkembangan board dan tenggat proyek secara real-time tanpa mengganggu fokus tim.',
    bullets: [
      'Visibilitas progres Kanban langsung per anggota',
      'Alur persetujuan & catatan rapat di satu ruang',
    ],
    icon: Eye,
    spotlight: false,
  },
  {
    role: 'ANGGOTA TIM',
    chip: 'Drag → 10:00–12:00',
    title: 'Buka Laptop, Rencanakan Hari dengan Mudah',
    desc: 'Tugas tim langsung hadir di sidebar kalender untuk dijadwalkan ke linimasa waktu kerjamu.',
    bullets: [
      'Time-blocking harian pribadi tanpa salin-tempel',
      'Sinkronisasi 2-arah otomatis ke Google Calendar',
    ],
    icon: CalendarClock,
    spotlight: true,
  },
  {
    role: 'TIM 3–6 ORANG',
    chip: 'Aktif < 2 menit',
    title: 'Tanpa Setup Berjam-jam',
    desc: 'Ideal untuk tim produk ramping, startup awal, maupun kelompok proyek yang ingin langsung bekerja.',
    bullets: [
      'Masuk instan lewat kode undangan 8 digit',
      'Ringan tanpa konfigurasi database atau rumus',
    ],
    icon: Rocket,
    spotlight: false,
  },
];

export default function PersonaSection() {
  return (
    <section
      id="persona"
      className="border-t border-gray-200/70 bg-[#FAFAFA] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-bold tracking-widest text-perrific-violet uppercase">
            Untuk Siapa
          </span>
          <h2 className="mt-2 font-manrope text-[28px] font-extrabold tracking-[-0.03em] text-perrific-graphite sm:text-[38px]">
            Didesain Untuk Tim Yang Ingin Gerak Cepat
          </h2>
          <p className="mt-3 font-manrope text-sm text-perrific-graphite/65 sm:text-base">
            Setiap peran mendapat alur kerja yang ringan, jelas, dan langsung terhubung ke jadwal harian.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PERSONAS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                data-testid={item.spotlight ? 'persona-spotlight-card' : undefined}
                className={`relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 sm:p-7 ${
                  item.spotlight
                    ? 'border-[#FF500B]/30 bg-[#0B0B0E] text-white shadow-[0_20px_50px_rgba(11,11,14,0.18)]'
                    : 'border-gray-200/90 bg-white text-perrific-graphite shadow-[0_8px_28px_rgba(11,11,14,0.03)]'
                }`}
              >
                {item.spotlight && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#FF500B]/20 blur-3xl"
                  />
                )}

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider uppercase ${
                        item.spotlight
                          ? 'border-white/15 bg-white/10 text-[#FF8A3D]'
                          : 'border-gray-200 bg-[#FAFAFA] text-perrific-graphite/80'
                      }`}
                    >
                      {item.role}
                    </span>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                        item.spotlight
                          ? 'border-white/15 bg-white/10 text-[#FF8A3D]'
                          : 'border-gray-200 bg-[#FAFAFA] text-perrific-graphite'
                      }`}
                    >
                      <Icon size={17} strokeWidth={1.7} />
                    </div>
                  </div>

                  <h3
                    className={`mt-5 font-manrope text-lg font-extrabold leading-snug ${
                      item.spotlight ? 'text-white' : 'text-perrific-graphite'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`mt-2 font-manrope text-xs leading-relaxed sm:text-[13px] ${
                      item.spotlight ? 'text-white/70' : 'text-perrific-graphite/65'
                    }`}
                  >
                    {item.desc}
                  </p>

                  <ul
                    className={`mt-5 space-y-2 border-t pt-4 ${
                      item.spotlight ? 'border-white/10' : 'border-gray-200/80'
                    }`}
                  >
                    {item.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2 font-manrope text-xs">
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                            item.spotlight
                              ? 'bg-[#FF500B]/20 text-[#FF8A3D]'
                              : 'bg-emerald-50 text-emerald-600'
                          }`}
                        >
                          <Check size={10} strokeWidth={2.5} />
                        </span>
                        <span className={item.spotlight ? 'text-white/85' : 'text-perrific-graphite/80'}>
                          {bullet}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 mt-6">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                      item.spotlight
                        ? 'border border-[#FF500B]/35 bg-[#FF500B]/15 text-[#FF8A3D]'
                        : 'border border-gray-200 bg-[#FAFAFA] text-perrific-graphite/75'
                    }`}
                  >
                    {item.chip}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
