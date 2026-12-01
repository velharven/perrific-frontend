import { type CSSProperties, useId } from 'react';

export interface OrangeWaveProps {
  variant: 'hero' | 'navbar';
  visible?: boolean;
  className?: string;
  style?: CSSProperties;
}

const WAVE_STROKE_PATH =
  'M0,6 C180,6 180,22 360,22 C540,22 540,6 720,6 C900,6 900,22 1080,22 C1260,22 1260,6 1440,6 C1620,6 1620,22 1800,22 C1980,22 1980,6 2160,6 C2340,6 2340,22 2520,22 C2700,22 2700,6 2880,6';

const BLACK_FILL_PATH = `${WAVE_STROKE_PATH} L2880,0 L0,0 Z`;

/**
 * Seamless tileable `#0B0B0E` bottom wave border accented by a thin glowing
 * animated orange line (`#FF500B` <-> `#FF8A3D`), shared identically by the
 * Hero bottom edge and the scroll-docked Navbar so handoff stays phase-locked.
 */
export default function OrangeWave({
  variant,
  visible = true,
  className,
  style,
}: OrangeWaveProps) {
  const uid = useId().replace(/:/g, '');
  const strokeGradId = `orange-wave-stroke-${variant}-${uid}`;
  const glowFilterId = `orange-wave-glow-${variant}-${uid}`;

  return (
    <div
      data-wave-variant={variant}
      data-wave-visible={String(visible)}
      aria-hidden="true"
      style={style}
      className={`pointer-events-none w-full overflow-hidden leading-none ${
        visible ? 'opacity-100' : 'opacity-0'
      } ${className ?? ''}`}
    >
      <div className="w-[200%] animate-orange-wave">
        <svg
          viewBox="0 0 2880 34"
          preserveAspectRatio="none"
          className="block h-[26px] w-full sm:h-[32px]"
        >
          <defs>
            <linearGradient id={strokeGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF500B" />
              <stop offset="25%" stopColor="#FF8A3D" />
              <stop offset="50%" stopColor="#FF500B" />
              <stop offset="75%" stopColor="#FF8A3D" />
              <stop offset="100%" stopColor="#FF500B" />
            </linearGradient>
            <filter id={glowFilterId} x="-2%" y="-80%" width="104%" height="260%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
          </defs>

          <path d={BLACK_FILL_PATH} fill="#0B0B0E" />
          <path
            d={WAVE_STROKE_PATH}
            fill="none"
            stroke={`url(#${strokeGradId})`}
            strokeWidth="7"
            strokeOpacity="0.55"
            filter={`url(#${glowFilterId})`}
          />
          <path
            d={WAVE_STROKE_PATH}
            fill="none"
            stroke={`url(#${strokeGradId})`}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
