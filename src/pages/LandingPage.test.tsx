import { render, screen, act, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LandingPage from './LandingPage';

vi.mock('@/store/auth', () => ({
  useAuth: () => ({ user: null }),
}));

describe('LandingPage sticky wave and brand title scroll synchronization', () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver;

  afterEach(() => {
    cleanup();
    globalThis.IntersectionObserver = originalIntersectionObserver;
    vi.restoreAllMocks();
  });

  it('mounts a single sticky OrangeWave pinned under Navbar and toggles brand title when hero wordmark exits upward', () => {
    let observerCallback: IntersectionObserverCallback | null = null;
    const observeMock = vi.fn();
    const disconnectMock = vi.fn();

    globalThis.IntersectionObserver = vi.fn((cb: IntersectionObserverCallback) => {
      observerCallback = cb;
      return {
        observe: observeMock,
        disconnect: disconnectMock,
        unobserve: vi.fn(),
        takeRecords: vi.fn(() => []),
        root: null,
        rootMargin: '',
        thresholds: [],
      };
    }) as unknown as typeof IntersectionObserver;

    const { container, unmount } = render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    const waves = container.querySelectorAll('[data-wave-variant]');
    expect(waves).toHaveLength(1);
    expect(waves[0].className).toContain('sticky');
    expect(waves[0].className).toContain('z-30');
    expect(waves[0].className).toContain('pointer-events-none');
    expect(waves[0].className).toContain('animate-hero-wave-enter');

    const heroWordmark = screen.getByTestId('hero-wordmark');
    expect(observeMock).toHaveBeenCalledWith(heroWordmark);

    const brandText = screen.getByTestId('navbar-brand-text');
    expect(brandText.getAttribute('aria-hidden')).toBe('true');

    // Non-intersecting below viewport must NOT trigger title
    act(() => {
      observerCallback?.(
        [
          {
            isIntersecting: false,
            target: heroWordmark,
            boundingClientRect: { top: 900 },
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      );
    });
    expect(brandText.getAttribute('aria-hidden')).toBe('true');

    // Batched upward exit shows brand title
    act(() => {
      observerCallback?.(
        [
          {
            isIntersecting: true,
            target: heroWordmark,
            boundingClientRect: { top: 100 },
          } as unknown as IntersectionObserverEntry,
          {
            isIntersecting: false,
            target: heroWordmark,
            boundingClientRect: { top: -120 },
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      );
    });
    expect(brandText.getAttribute('aria-hidden')).toBe('false');

    // Re-entering hides brand title again
    act(() => {
      observerCallback?.(
        [
          {
            isIntersecting: true,
            target: heroWordmark,
            boundingClientRect: { top: 160 },
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver
      );
    });
    expect(brandText.getAttribute('aria-hidden')).toBe('true');

    unmount();
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });

  it('does not crash when IntersectionObserver is unavailable', () => {
    // @ts-expect-error testing missing IntersectionObserver fallback
    globalThis.IntersectionObserver = undefined;

    const { container } = render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(screen.getByTestId('navbar-brand-text').getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelectorAll('[data-wave-variant]')).toHaveLength(1);
  });

  it('omits ProblemSection, keeps all four section anchors, and exposes a single h1', () => {
    const { container } = render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(screen.queryByText(/Kenapa Beralih Ke/i)).toBeNull();
    expect(container.querySelector('#fitur')).toBeTruthy();
    expect(container.querySelector('#perbandingan')).toBeTruthy();
    expect(container.querySelector('#cara-kerja')).toBeTruthy();
    expect(container.querySelector('#persona')).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });
});
