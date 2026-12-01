import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Footer from './Footer';

describe('Footer', () => {
  afterEach(cleanup);

  it('renders clean white footer without orange divider bar or internal PRD label, keeping legal links and decorative watermark', () => {
    const { container } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    const footer = container.querySelector('footer');
    expect(footer?.className).toContain('bg-white');
    expect(container.querySelector('.bg-perrific-wood')).toBeNull();
    expect(screen.queryByText(/PRD v1\.0/i)).toBeNull();

    expect(screen.getByText(/Google Calendar 2-Way Sync Aktif/i)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Kebijakan Privasi/i }).getAttribute('href')).toBe('/privacy');
    expect(screen.getByRole('link', { name: /Syarat & Ketentuan/i }).getAttribute('href')).toBe('/terms');

    const watermark = container.querySelector('[data-testid="footer-watermark"]');
    expect(watermark?.textContent).toBe('PURRIFIC');
    expect(watermark?.getAttribute('aria-hidden')).toBe('true');
  });
});
