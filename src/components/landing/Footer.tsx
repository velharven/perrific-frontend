import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="overflow-hidden border-t border-gray-200/80 bg-white">
      <div className="mx-auto max-w-[1140px] px-4 pt-12 pb-6 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.7fr_0.7fr_0.8fr]">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/Purrific.svg"
                alt="Purrific"
                width="32"
                height="32"
                className="h-8 w-8 shrink-0"
              />
              <span className="font-space-grotesk text-[18px] font-extrabold tracking-[-0.03em] text-perrific-graphite">
                Purrific
              </span>
            </div>

            <p className="mt-3 max-w-[34ch] font-manrope text-sm leading-relaxed text-perrific-graphite/60">
              Board tim yang langsung jadi harimu.
              <br />
              Ringan, tanpa setup 2 jam — untuk tim 3–6 orang.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Google Calendar 2-Way Sync Aktif
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0E] px-4 py-2 font-manrope text-xs font-semibold text-white transition hover:bg-black"
              >
                Coba Gratis
                <ChevronRight size={12} strokeWidth={1.8} />
              </Link>
              <a
                href="#fitur"
                className="inline-flex items-center rounded-full border border-gray-200 bg-white px-4 py-2 font-manrope text-xs font-medium text-perrific-graphite transition hover:bg-gray-50"
              >
                Lihat Fitur
              </a>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              PRODUK
            </p>
            <ul className="mt-4 space-y-2.5 font-manrope text-sm">
              <li>
                <a
                  href="#fitur"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Fitur
                </a>
              </li>
              <li>
                <a
                  href="#perbandingan"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Perbandingan
                </a>
              </li>
              <li>
                <a
                  href="#cara-kerja"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Cara kerja
                </a>
              </li>
              <li>
                <a
                  href="#persona"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Untuk siapa
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              AKSES
            </p>
            <ul className="mt-4 space-y-2.5 font-manrope text-sm">
              <li>
                <Link
                  to="/register"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Daftar
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Masuk
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] font-bold tracking-widest text-gray-400 uppercase">
              LEGAL &amp; INFO
            </p>
            <ul className="mt-4 space-y-2.5 font-manrope text-sm">
              <li>
                <Link
                  to="/privacy"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-perrific-graphite/70 transition hover:text-perrific-violet"
                >
                  Syarat &amp; Ketentuan
                </Link>
              </li>
              <li className="pt-1 font-mono text-xs text-gray-400">© 2026 Purrific</li>
            </ul>
          </div>
        </div>

        {/* Subtle Editorial Brand Watermark */}
        <div className="mt-10 pt-4">
          <p
            data-testid="footer-watermark"
            aria-hidden="true"
            className="select-none text-center font-space-grotesk text-[16vw] font-bold leading-[0.82] tracking-[-0.04em] text-gray-900/[0.045] sm:text-[13vw]"
          >
            PURRIFIC
          </p>
        </div>
      </div>
    </footer>
  );
}
