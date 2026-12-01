import { type RefObject, useId } from 'react';

export interface HeroProps {
  wordmarkRef?: RefObject<HTMLDivElement>;
}

/**
 * Full-viewport minimalist hero with a staggered entrance sequence:
 * 1. Top-down `#0B0B0E` backdrop curtain reveal
 * 2. Upward-offset edge-to-edge white-to-black PURRIFIC wordmark
 * 3. Scannable 3-second tagline below the wordmark
 */
export default function Hero({ wordmarkRef }: HeroProps) {
  const uid = useId().replace(/:/g, '');
  const wordmarkGradId = `hero-purrific-gradient-${uid}`;

  return (
    <section className="relative flex min-h-[calc(var(--app-vh,100vh)-26px)] flex-col items-center justify-center overflow-hidden bg-white pt-16 pb-10 sm:min-h-[calc(var(--app-vh,100vh)-32px)]">
      {/* Top-down animated black backdrop curtain */}
      <div
        data-testid="hero-backdrop"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#0B0B0E] animate-hero-curtain"
      />

      {/* Subtle atmospheric glow behind the hero content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[42%] h-64 w-[88vw] max-w-[1200px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-white/[0.06] via-[#FF500B]/[0.09] to-transparent blur-3xl animate-hero-glow"
      />

      <div
        data-testid="hero-content-stack"
        className="relative z-10 flex w-full -translate-y-4 flex-col items-center sm:-translate-y-8"
      >
        <div
          ref={wordmarkRef}
          data-testid="hero-wordmark"
          className="w-full px-2 sm:px-4 animate-hero-title"
        >
          <h1 className="sr-only">PURRIFIC</h1>
          <svg
            viewBox="0 0 1000 230"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
            className="block h-auto w-full select-none"
          >
            <defs>
              <linearGradient id={wordmarkGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="42%" stopColor="#F4F4F5" />
                <stop offset="78%" stopColor="#3F3F46" />
                <stop offset="100%" stopColor="#0B0B0E" />
              </linearGradient>
            </defs>
            <text
              x="500"
              y="184"
              textAnchor="middle"
              textLength="970"
              lengthAdjust="spacing"
              fill={`url(#${wordmarkGradId})`}
              style={{
                fontFamily: '"Space Grotesk", system-ui, sans-serif',
                fontSize: '220px',
                fontWeight: 700,
                letterSpacing: '-0.03em',
              }}
            >
              PURRIFIC
            </text>
          </svg>
        </div>

        <p
          data-testid="hero-tagline"
          className="mx-auto mt-3 max-w-[46ch] px-4 text-center font-manrope text-[15px] font-medium leading-relaxed text-white/75 sm:mt-4 sm:text-[18px] lg:text-[20px] animate-hero-subtitle"
        >
          <span className="font-semibold text-white">Board tugas Kanban tim</span> yang
          langsung jadi <span className="font-semibold text-white">jadwal harianmu</span> —
          atur time-blocking &amp; sinkron otomatis ke Google Calendar.
        </p>
      </div>
    </section>
  );
}
