import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import OrangeWave from './OrangeWave';

describe('OrangeWave', () => {
  afterEach(cleanup);

  it('renders a seamless animated #0B0B0E wave edge with glowing orange stroke, style forwarding, and unique SVG IDs', () => {
    const { container } = render(
      <div>
        <OrangeWave variant="hero" className="sticky z-30" style={{ top: '63px' }} />
        <OrangeWave variant="navbar" visible={false} />
      </div>
    );

    const wrappers = container.querySelectorAll('[data-wave-variant]');
    expect(wrappers).toHaveLength(2);

    expect(wrappers[0].getAttribute('data-wave-variant')).toBe('hero');
    expect(wrappers[0].getAttribute('data-wave-visible')).toBe('true');
    expect(wrappers[0].className).toContain('opacity-100');
    expect(wrappers[0].className).toContain('pointer-events-none');
    expect(wrappers[0].className).toContain('sticky');
    expect((wrappers[0] as HTMLElement).style.top).toBe('63px');
    expect(wrappers[0].getAttribute('aria-hidden')).toBe('true');

    expect(wrappers[1].getAttribute('data-wave-variant')).toBe('navbar');
    expect(wrappers[1].getAttribute('data-wave-visible')).toBe('false');
    expect(wrappers[1].className).toContain('opacity-0');
    expect(wrappers[1].className).toContain('pointer-events-none');
    expect(wrappers[1].getAttribute('aria-hidden')).toBe('true');

    const animatedTracks = container.querySelectorAll('.animate-orange-wave');
    expect(animatedTracks).toHaveLength(2);
    animatedTracks.forEach((track) => {
      expect(track.className).toContain('w-[200%]');
    });

    const blackFills = Array.from(container.querySelectorAll('path[fill="#0B0B0E"]'));
    expect(blackFills).toHaveLength(2);

    const gradients = Array.from(container.querySelectorAll('linearGradient')).map((el) =>
      el.getAttribute('id')
    );
    expect(gradients).toHaveLength(2);
    expect(new Set(gradients).size).toBe(2);

    const filters = Array.from(container.querySelectorAll('filter')).map((el) =>
      el.getAttribute('id')
    );
    expect(filters).toHaveLength(2);
    expect(new Set(filters).size).toBe(2);

    const stopColors = Array.from(container.querySelectorAll('stop')).map((el) =>
      el.getAttribute('stop-color')
    );
    expect(stopColors).toContain('#FF500B');
    expect(stopColors).toContain('#FF8A3D');
  });
});
