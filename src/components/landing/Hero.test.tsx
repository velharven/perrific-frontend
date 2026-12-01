import { createRef } from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import Hero from './Hero';

describe('Hero', () => {
  afterEach(cleanup);

  it('renders top-down black backdrop curtain, white-to-black PURRIFIC wordmark, and staggered 3-second tagline', () => {
    const wordmarkRef = createRef<HTMLDivElement>();
    const { container } = render(<Hero wordmarkRef={wordmarkRef} />);

    const section = container.querySelector('section');
    expect(section?.className).toContain('bg-white');
    expect(section?.className).toContain('min-h-[calc(var(--app-vh,100vh)-26px)]');

    const backdrop = screen.getByTestId('hero-backdrop');
    expect(backdrop.className).toContain('bg-[#0B0B0E]');
    expect(backdrop.className).toContain('animate-hero-curtain');

    const contentStack = container.querySelector('[data-testid="hero-content-stack"]');
    expect(contentStack?.className).toContain('-translate-y-');

    const heading = screen.getByRole('heading', { level: 1, name: 'PURRIFIC' });
    expect(heading).toBeTruthy();

    expect(wordmarkRef.current).toBeTruthy();
    expect(wordmarkRef.current?.getAttribute('data-testid')).toBe('hero-wordmark');
    expect(wordmarkRef.current?.className).toContain('animate-hero-title');

    const svg = container.querySelector('[data-testid="hero-wordmark"] svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 1000 230');

    const gradient = svg?.querySelector('linearGradient');
    expect(gradient?.getAttribute('x1')).toBe('0%');
    expect(gradient?.getAttribute('y1')).toBe('0%');
    expect(gradient?.getAttribute('x2')).toBe('0%');
    expect(gradient?.getAttribute('y2')).toBe('100%');

    const stopColors = Array.from(svg?.querySelectorAll('stop') ?? []).map((el) =>
      el.getAttribute('stop-color')
    );
    expect(stopColors[0]).toBe('#FFFFFF');
    expect(stopColors[stopColors.length - 1]).toBe('#0B0B0E');

    const svgText = container.querySelector('[data-testid="hero-wordmark"] svg text');
    expect(svgText?.textContent).toBe('PURRIFIC');
    expect(svgText?.getAttribute('lengthAdjust')).toBe('spacing');
    expect((svgText as SVGTextElement | null)?.style.fontSize).toBe('220px');

    const tagline = screen.getByTestId('hero-tagline');
    expect(tagline.className).toContain('animate-hero-subtitle');
    expect(tagline.textContent).toMatch(/Kanban/i);
    expect(tagline.textContent).toMatch(/jadwal harianmu/i);
    expect(tagline.textContent).toMatch(/Google Calendar/i);

    expect(screen.queryByText(/Atur Timmu/i)).toBeNull();
    expect(screen.queryByText(/Mulai Gratis/i)).toBeNull();
    expect(screen.queryByText(/Lihat Cara Kerja/i)).toBeNull();
    expect(screen.queryByText(/Sprint Peluncuran Purrific/i)).toBeNull();
  });
});
