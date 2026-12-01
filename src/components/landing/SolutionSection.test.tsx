import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import SolutionSection from './SolutionSection';

describe('SolutionSection', () => {
  afterEach(cleanup);

  it('renders #fitur asymmetric bento grid on white with featured #0B0B0E card and animated micro-UI demos', () => {
    const { container } = render(<SolutionSection />);

    const section = container.querySelector('#fitur');
    expect(section).toBeTruthy();
    expect(section?.className).toContain('bg-white');

    const featuredCard = container.querySelector('[data-testid="bento-featured-card"]');
    expect(featuredCard?.className).toContain('bg-[#0B0B0E]');
    expect(featuredCard?.className).toContain('lg:col-span-7');

    expect(screen.getByRole('heading', { level: 3, name: /Integrasi Tugas ke Kalender/i })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: /Kanban Board Tim/i })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: /Google Calendar & Pengingat/i })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: /Kalender Harian & Catatan Terpadu/i })).toBeTruthy();

    expect(container.querySelector('.animate-bento-task-flow')).toBeTruthy();
    expect(container.querySelector('.animate-bento-kanban-shift')).toBeTruthy();
    expect(container.querySelector('.animate-bento-sync-pulse')).toBeTruthy();
    const timelineScan = container.querySelector('.animate-bento-timeline-scan');
    expect(timelineScan).toBeTruthy();
    expect(timelineScan?.getAttribute('aria-hidden')).toBe('true');
    expect(timelineScan?.textContent).toBe('');

    expect(container.innerHTML).not.toContain('shadow-2xs');
    expect(container.innerHTML).not.toContain('shadow-xs');

    expect(container.querySelectorAll('button')).toHaveLength(0);
  });
});
