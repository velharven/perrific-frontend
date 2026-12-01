import { render, screen, act, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import HowItWorks from './HowItWorks';

describe('HowItWorks', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders non-interactive storyboard with zero buttons and auto-cycles steps every 4200ms', () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(globalThis, 'clearInterval');
    const { container, unmount } = render(<HowItWorks />);

    expect(container.querySelector('#cara-kerja')).toBeTruthy();
    expect(container.querySelectorAll('button')).toHaveLength(0);
    expect(container.innerHTML).not.toContain('shadow-2xs');
    expect(container.innerHTML).not.toContain('shadow-xs');
    expect(container.innerHTML).not.toContain('py-0.2');

    expect(screen.getByText(/LANGKAH 01 · SETUP TIM/i)).toBeTruthy();
    expect(container.querySelector('.animate-step-progress')).toBeTruthy();
    expect(container.querySelector('.animate-step-panel-enter')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(4200);
    });
    expect(screen.getByText(/LANGKAH 02 · KANBAN BOARD/i)).toBeTruthy();
    expect(container.innerHTML).not.toContain('py-0.2');

    act(() => {
      vi.advanceTimersByTime(4200);
    });
    expect(screen.getByText(/LANGKAH 03 · KALENDER HARIAN SAYA/i)).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(4200);
    });
    expect(screen.getByText(/LANGKAH 01 · SETUP TIM/i)).toBeTruthy();

    unmount();
    expect(clearSpy).toHaveBeenCalled();
  });
});
