import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import CTASection from './CTASection';

describe('CTASection', () => {
  afterEach(cleanup);

  it('renders obsidian #0B0B0E floating card over white section with register/login links and trust items', () => {
    const { container } = render(
      <MemoryRouter>
        <CTASection />
      </MemoryRouter>
    );

    const section = container.querySelector('section');
    expect(section?.className).toContain('bg-white');

    const ctaCard = container.querySelector('[data-testid="cta-obsidian-card"]');
    expect(ctaCard?.className).toContain('bg-[#0B0B0E]');

    expect(screen.getByRole('link', { name: /Coba Gratis Sekarang/i }).getAttribute('href')).toBe('/register');
    expect(screen.getByRole('link', { name: /Sudah Punya Akun\? Masuk/i }).getAttribute('href')).toBe('/login');

    expect(screen.getByText('Tanpa kartu kredit')).toBeTruthy();
    expect(screen.getByText('Siap dalam 2 menit')).toBeTruthy();
    expect(screen.getByText('Batal kapan saja')).toBeTruthy();
  });
});
