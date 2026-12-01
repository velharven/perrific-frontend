import { Link } from 'react-router-dom';
import { ChevronRight, Check } from 'lucide-react';

export default function CTASection() {
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
        <div
          data-testid="cta-obsidian-card"
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0B0B0E] p-8 text-center text-white shadow-[0_24px_60px_rgba(11,11,14,0.18)] sm:p-12 lg:p-16"
        >
          {/* Warm Obsidian Orange Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[440px] max-w-full -translate-x-1/2 rounded-full bg-gradient-to-b from-[#FF500B]/30 via-[#FF8A3D]/15 to-transparent blur-3xl"
          />

          <span className="relative z-10 font-mono text-xs font-bold tracking-widest text-[#FF8A3D] uppercase">
            Mulai Sekarang
          </span>

          <h2 className="relative z-10 mx-auto mt-2.5 max-w-[18ch] font-manrope text-[28px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-[38px]">
            Siap Menghubungkan Tim &amp; Harimu?
          </h2>
          <p className="relative z-10 mx-auto mt-3.5 max-w-[46ch] font-manrope text-sm leading-relaxed text-white/70 sm:text-base">
            Mulai dari satu board tim gratis tanpa kartu kredit. Buat pekerjaan tim lebih terkoordinasi dan kalender harianmu selalu rapi.
          </p>

          <div className="relative z-10 mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 rounded-full bg-[#FF500B] px-8 py-3.5 font-manrope text-sm font-semibold text-white shadow-[0_6px_24px_rgba(255,80,11,0.35)] transition-all hover:bg-[#E64D0A] active:scale-[0.98]"
            >
              Coba Gratis Sekarang
              <ChevronRight
                size={16}
                strokeWidth={1.8}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 font-manrope text-sm font-medium text-white transition-all hover:bg-white/15 active:scale-[0.98]"
            >
              Sudah Punya Akun? Masuk
            </Link>
          </div>

          <div className="relative z-10 mt-7 flex flex-wrap items-center justify-center gap-4 font-mono text-xs text-white/60">
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} strokeWidth={2.2} className="text-emerald-400" />
              Tanpa kartu kredit
            </span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} strokeWidth={2.2} className="text-emerald-400" />
              Siap dalam 2 menit
            </span>
            <span className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Check size={13} strokeWidth={2.2} className="text-emerald-400" />
              Batal kapan saja
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
