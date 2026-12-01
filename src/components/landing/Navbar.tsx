import { type RefObject } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import { ChevronRight, ArrowRight } from 'lucide-react';

export interface NavbarProps {
  headerRef?: RefObject<HTMLElement>;
  showBrandTitle?: boolean;
}

const NAV_ITEMS = [
  { href: '#fitur', label: 'Fitur' },
  { href: '#perbandingan', label: 'Perbandingan' },
  { href: '#cara-kerja', label: 'Cara kerja' },
  { href: '#persona', label: 'Untuk siapa' },
];

/**
 * Fixed `#0B0B0E` landing navigation bar that blends seamlessly with the Hero
 * backdrop at the top of the page, slides "Purrific" in right-to-left once
 * the Hero wordmark exits, and catches the sticky animated orange wave below it.
 */
export default function Navbar({
  headerRef,
  showBrandTitle = false,
}: NavbarProps) {
  const { user } = useAuth();

  return (
    <header
      ref={headerRef}
      className="fixed top-0 inset-x-0 z-40 w-full bg-[#0B0B0E] animate-navbar-enter"
    >
      <div className="relative mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center">
          <img
            src="/Purrific.svg"
            alt={showBrandTitle ? '' : 'Purrific'}
            width="36"
            height="36"
            className="h-9 w-9 shrink-0"
          />
          <span
            data-testid="navbar-brand-text"
            aria-hidden={!showBrandTitle}
            className={`inline-block overflow-hidden whitespace-nowrap transition-[max-width,margin,opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              showBrandTitle
                ? 'ml-3 max-w-[80px] opacity-100 translate-x-0'
                : 'ml-0 max-w-0 opacity-0 translate-x-6 pointer-events-none'
            }`}
          >
            <span className="font-space-grotesk text-[17px] font-extrabold tracking-[-0.03em] text-white">
              Purrific
            </span>
          </span>
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 font-manrope text-[14px] font-medium text-white/80 lg:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1.5 transition-colors hover:bg-white hover:text-[#0B0B0E]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <Link
              to="/notes"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2.5 font-manrope text-sm font-semibold text-[#0B0B0E] shadow-[0_2px_10px_rgba(0,0,0,0.28)] transition-colors hover:bg-perrific-paper sm:px-5"
            >
              Buka Ruang Kerja
              <ChevronRight size={14} strokeWidth={1.8} className="opacity-80" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-full border border-white/25 bg-white/5 px-5 py-2.5 font-manrope text-sm font-medium text-white transition-colors hover:bg-white/15 sm:inline-flex"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-perrific-violet px-5 py-2.5 font-manrope text-sm font-semibold text-white transition-colors hover:bg-[#E64D0A]"
              >
                Coba Gratis
                <ArrowRight size={14} strokeWidth={1.8} />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
