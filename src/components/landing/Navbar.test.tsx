import { createRef } from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './Navbar';

const mockUseAuth = vi.fn();

vi.mock('@/store/auth', () => ({
  useAuth: () => mockUseAuth(),
}));

describe('Navbar', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('uses #0B0B0E backdrop with hidden Purrific wordmark when showBrandTitle=false', () => {
    mockUseAuth.mockReturnValue({ user: null });
    const headerRef = createRef<HTMLElement>();
    const { container } = render(
      <MemoryRouter>
        <Navbar headerRef={headerRef} />
      </MemoryRouter>
    );

    const header = container.querySelector('header');
    expect(headerRef.current).toBe(header);
    expect(header?.className).toContain('fixed');
    expect(header?.className).toContain('bg-[#0B0B0E]');
    expect(header?.className).toContain('animate-navbar-enter');

    expect(screen.getByRole('link', { name: 'Purrific' })).toBeTruthy();

    const brandText = screen.getByTestId('navbar-brand-text');
    expect(brandText.getAttribute('aria-hidden')).toBe('true');
    expect(brandText.className).toContain('opacity-0');
    expect(brandText.className).toContain('translate-x-6');
    expect(brandText.className).toContain('max-w-0');
    expect(brandText.className).toContain('overflow-hidden');
    expect(brandText.className).toContain('pointer-events-none');

    expect(screen.getByRole('link', { name: /Masuk/i })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Coba Gratis/i })).toBeTruthy();
  });

  it('slides Purrific wordmark in from right to left when showBrandTitle=true without duplicating link name', () => {
    mockUseAuth.mockReturnValue({ user: null });
    render(
      <MemoryRouter>
        <Navbar showBrandTitle={true} />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Purrific' })).toBeTruthy();

    const brandText = screen.getByTestId('navbar-brand-text');
    expect(brandText.getAttribute('aria-hidden')).toBe('false');
    expect(brandText.className).toContain('opacity-100');
    expect(brandText.className).toContain('translate-x-0');
  });

  it('renders Buka Ruang Kerja button when user is authenticated', () => {
    mockUseAuth.mockReturnValue({ user: { id: 'u1', name: 'Vel' } });
    render(
      <MemoryRouter>
        <Navbar showBrandTitle={true} />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Buka Ruang Kerja/i })).toBeTruthy();
  });
});
