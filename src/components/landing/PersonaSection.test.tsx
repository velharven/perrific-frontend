import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import PersonaSection from './PersonaSection';

describe('PersonaSection', () => {
  afterEach(cleanup);

  it('renders editorial role cards with #0B0B0E spotlight card, scenario chips, and no interactive buttons', () => {
    const { container } = render(<PersonaSection />);

    const section = container.querySelector('#persona');
    expect(section).toBeTruthy();
    expect(section?.className).toContain('bg-[#FAFAFA]');
    expect(container.querySelectorAll('button')).toHaveLength(0);

    expect(screen.getByText('KETUA TIM / PM')).toBeTruthy();
    expect(screen.getByText('ANGGOTA TIM')).toBeTruthy();
    expect(screen.getByText('TIM 3–6 ORANG')).toBeTruthy();

    const spotlightCard = container.querySelector('[data-testid="persona-spotlight-card"]');
    expect(spotlightCard?.className).toContain('bg-[#0B0B0E]');
    expect(spotlightCard?.innerHTML).not.toContain('border-current/10');
    expect(spotlightCard?.innerHTML).toContain('border-white/10');

    expect(screen.getByText('0 pesan tanya status')).toBeTruthy();
    expect(screen.getByText('Drag → 10:00–12:00')).toBeTruthy();
    expect(screen.getByText('Aktif < 2 menit')).toBeTruthy();
  });
});
