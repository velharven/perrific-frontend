# Landing Sections Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove `ProblemSection` ("Kenapa beralih ke Purrific?") and redesign `SolutionSection` (`#fitur`), `ComparisonSection` (`#perbandingan`), `HowItWorks` (`#cara-kerja`), `PersonaSection` (`#persona`), `CTASection`, and `Footer` into an Editorial Hybrid (`#FFFFFF` + `#0B0B0E` + `#FF500B`) landing experience with pure CSS animated Bento micro-UIs, a non-interactive auto-cycling workflow demo, and a clean white `Footer` without an orange top divider.

**Architecture:** Append lightweight GPU-friendly `@keyframes` to `src/styles/index.css` for the Bento micro-UI loops and storyboard progress/panel transitions without adding external animation libraries. Keep `ComparisonSection` as a single responsive DOM tree to preserve `getByText(...)` uniqueness, replace interactive tab buttons in `HowItWorks` with a `4200ms` timer-driven auto-cycling storyboard, upgrade `PersonaSection` and `CTASection` with `#0B0B0E` highlights on `#FFFFFF`/`#FAFAFA`, and strip the orange top bar and internal `PRD v1.0` text from the white `Footer`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS 3, Lucide React, React Router `Link`, Vitest, Testing Library (`@testing-library/react`).

**Spec:** `perrific-frontend/docs/superpowers/specs/2026-12-02-landing-sections-redesign-design.md`

## Global Constraints
- **NEVER add `prefers-reduced-motion`** anywhere in CSS, components, or media queries.
- Remove `ProblemSection.tsx` and its usage in `LandingPage.tsx`; keep `Hero.tsx`, `Navbar.tsx`, and `OrangeWave.tsx` untouched.
- Keep `id="fitur"`, `id="perbandingan"`, `id="cara-kerja"`, and `id="persona"` intact.
- `ComparisonSection`: never mention `"Notion"` or `"Taiga"`, keep `<h2>` matching `/Purrific vs\./i`, and keep `'PURRIFIC'`, `'WORKSPACE DOKUMEN'`, and `'PROJECT MANAGEMENT'` as unique single-DOM text elements.
- `HowItWorks`: zero interactive `<button>` elements; auto-cycle steps `1 -> 2 -> 3 -> 1` every `4200ms`.
- `Footer`: pure `#FFFFFF` background, NO orange top border/divider (`bg-perrific-wood` removed), remove `"PRD v1.0 — 3 Agu 2026"`, keep `/privacy` (`Kebijakan Privasi`) and `/terms` (`Syarat & Ketentuan`), and mark the decorative `PURRIFIC` bottom watermark `aria-hidden="true"`.
- All checks must pass from `perrific-frontend`: `npm test`, `npm run typecheck`, `npm run build`.

## Review Focus
1. Single-DOM uniqueness in `ComparisonSection`: verify `screen.getByText('PURRIFIC')`, `'WORKSPACE DOKUMEN'`, and `'PROJECT MANAGEMENT'` each match exactly 1 node even with mobile-responsive styling.
2. Timer cleanup in `HowItWorks`: verify `clearInterval` prevents post-unmount timer leaks or warnings under `vi.useFakeTimers()`.
3. Heading & landmark hygiene on `LandingPage`: verify `Footer`'s decorative `PURRIFIC` watermark is `aria-hidden="true"` and not an `<h1>`, so `LandingPage` exposes only 1 `<h1>` (`PURRIFIC` in `Hero`).
4. Seamless Hero-to-Fitur transition: verify `ProblemSection` is deleted and `SolutionSection` (`#fitur`) uses `bg-white` directly below the white-bottom `OrangeWave`.
5. Anchor navigation integrity: verify `LandingPage` renders all 4 section IDs (`fitur`, `perbandingan`, `cara-kerja`, `persona`) and `Footer` links `/privacy` and `/terms`.

---

### Task 1: Remove `ProblemSection` & Add Landing Redesign Keyframes

**Files:**
- Delete: `perrific-frontend/src/components/landing/ProblemSection.tsx`
- Modify: `perrific-frontend/src/pages/LandingPage.tsx`
- Modify: `perrific-frontend/src/styles/index.css`
- Modify: `perrific-frontend/src/pages/LandingPage.test.tsx`

**Interfaces:**
- Produces CSS utility classes in `src/styles/index.css`: `.animate-bento-task-flow`, `.animate-bento-kanban-shift`, `.animate-bento-sync-pulse`, `.animate-bento-timeline-scan`, `.animate-step-progress`, `.animate-step-panel-enter`.

- [ ] **Step 1: Add failing test assertions in `perrific-frontend/src/pages/LandingPage.test.tsx`**

Add a test verifying `"Kenapa Beralih Ke"` is absent, all 4 anchor section IDs (`fitur`, `perbandingan`, `cara-kerja`, `persona`) render, and only 1 `<h1>` exists across `LandingPage`:

```tsx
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
```

- [ ] **Step 2: Run `LandingPage.test.tsx` to verify it fails**

Run (from `perrific-frontend`): `npx vitest run src/pages/LandingPage.test.tsx`
Expected: FAIL (`screen.queryByText(/Kenapa Beralih Ke/i)` is not null because `ProblemSection` is still rendered).

- [ ] **Step 3: Remove `ProblemSection.tsx`, update `LandingPage.tsx`, and append CSS keyframes to `src/styles/index.css`**

- Delete `perrific-frontend/src/components/landing/ProblemSection.tsx`.
- In `perrific-frontend/src/pages/LandingPage.tsx`, remove `import ProblemSection ...` and `<ProblemSection />`.
- Append `.animate-bento-task-flow`, `.animate-bento-kanban-shift`, `.animate-bento-sync-pulse`, `.animate-bento-timeline-scan`, `.animate-step-progress` (`4.2s linear forwards`), and `.animate-step-panel-enter` (`0.4s cubic-bezier(0.22, 1, 0.36, 1) both`) to `src/styles/index.css` without `prefers-reduced-motion`.

- [ ] **Step 4: Run `LandingPage.test.tsx` to verify it passes**

Run (from `perrific-frontend`): `npx vitest run src/pages/LandingPage.test.tsx`
Expected: PASS (all tests in `LandingPage.test.tsx` pass).

---

### Task 2: Redesign `SolutionSection` (`#fitur`) as Asymmetric Bento Grid

**Files:**
- Modify: `perrific-frontend/src/components/landing/SolutionSection.tsx`
- Create: `perrific-frontend/src/components/landing/SolutionSection.test.tsx`

**Interfaces:**
- Consumes: `.animate-bento-task-flow`, `.animate-bento-kanban-shift`, `.animate-bento-sync-pulse`, `.animate-bento-timeline-scan` from `src/styles/index.css`.

- [ ] **Step 1: Write the failing test in `perrific-frontend/src/components/landing/SolutionSection.test.tsx`**

```tsx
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
    expect(container.querySelector('.animate-bento-timeline-scan')).toBeTruthy();

    expect(container.querySelectorAll('button')).toHaveLength(0);
  });
});
```

- [ ] **Step 2: Run `SolutionSection.test.tsx` to verify it fails**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/SolutionSection.test.tsx`
Expected: FAIL (`bg-perrific-paper`, missing `bento-featured-card` and `.animate-bento-*`).

- [ ] **Step 3: Implement asymmetric Bento Grid in `perrific-frontend/src/components/landing/SolutionSection.tsx`**

Implement `SolutionSection` with `<section id="fitur" className="bg-white py-20 sm:py-24">`, asymmetric 12-column Bento grid (`lg:col-span-7` featured `#0B0B0E` card + `lg:col-span-5` Kanban card + `lg:col-span-5` Google Calendar/Reminder card + `lg:col-span-7` `#FAFAFA` Daily Calendar & Block Notes card), each embedding a non-interactive CSS-animated mini UI preview using `.animate-bento-*`.

- [ ] **Step 4: Run `SolutionSection.test.tsx` to verify it passes**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/SolutionSection.test.tsx`
Expected: PASS (1 passed).

---

### Task 3: Redesign `ComparisonSection` (`#perbandingan`) with Single-DOM Obsidian Pillar

**Files:**
- Modify: `perrific-frontend/src/components/landing/ComparisonSection.tsx`
- Modify: `perrific-frontend/src/components/landing/ComparisonSection.test.tsx`

**Interfaces:**
- Preserves test contract: `id="perbandingan"`, `<h2 ...>Purrific vs. Solusi Lainnya</h2>`, single `'PURRIFIC'`, `'WORKSPACE DOKUMEN'`, `'PROJECT MANAGEMENT'`, zero `"Notion"` or `"Taiga"`.

- [ ] **Step 1: Extend `perrific-frontend/src/components/landing/ComparisonSection.test.tsx`**

Keep all existing assertions verbatim and add checks for `#perbandingan`, the highlighted `#0B0B0E` `PURRIFIC` pillar container, and all 6 feature labels rendered without horizontal-only table wrapping:

```tsx
    expect(document.querySelector('#perbandingan')).toBeTruthy();
    const purrificColumn = document.querySelector('[data-testid="comparison-purrific-pillar"]');
    expect(purrificColumn?.className).toContain('bg-[#0B0B0E]');
    expect(screen.getByText(/Manajemen Kanban Tim/i)).toBeTruthy();
    expect(screen.getByText(/Integrasi Google Calendar 2-Arah/i)).toBeTruthy();
```

- [ ] **Step 2: Run `ComparisonSection.test.tsx` to verify the new assertion fails**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/ComparisonSection.test.tsx`
Expected: FAIL (`comparison-purrific-pillar` missing).

- [ ] **Step 3: Implement single-DOM responsive Editorial Hybrid comparison in `perrific-frontend/src/components/landing/ComparisonSection.tsx`**

Refactor `ComparisonSection` onto `bg-[#FAFAFA] border-y border-gray-200/70 py-20 sm:py-24`:
- Use CSS Grid (`grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1.2fr_1fr_1fr]`) or unified single-DOM responsive cards/columns where `'PURRIFIC'` (`data-testid="comparison-purrific-pillar"` with `bg-[#0B0B0E] text-white border border-[#FF500B]/40`), `'WORKSPACE DOKUMEN'`, and `'PROJECT MANAGEMENT'` appear once each in the DOM, with mobile sub-labels (`lg:hidden`) kept separate from those 3 unique header labels.

- [ ] **Step 4: Run `ComparisonSection.test.tsx` to verify it passes**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/ComparisonSection.test.tsx`
Expected: PASS (1 passed).

---

### Task 4: Redesign `HowItWorks` (`#cara-kerja`) as Non-Interactive Auto-Cycling Storyboard

**Files:**
- Modify: `perrific-frontend/src/components/landing/HowItWorks.tsx`
- Create: `perrific-frontend/src/components/landing/HowItWorks.test.tsx`

**Interfaces:**
- Consumes: `.animate-step-progress`, `.animate-step-panel-enter` from `src/styles/index.css`.

- [ ] **Step 1: Write the failing test in `perrific-frontend/src/components/landing/HowItWorks.test.tsx`**

```tsx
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

    expect(screen.getByText(/LANGKAH 01 · SETUP TIM/i)).toBeTruthy();
    expect(container.querySelector('.animate-step-progress')).toBeTruthy();
    expect(container.querySelector('.animate-step-panel-enter')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(4200);
    });
    expect(screen.getByText(/LANGKAH 02 · KANBAN BOARD/i)).toBeTruthy();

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
```

- [ ] **Step 2: Run `HowItWorks.test.tsx` to verify it fails**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/HowItWorks.test.tsx`
Expected: FAIL (`HowItWorks` still renders 3 interactive `<button>` tabs and lacks auto-cycling timer).

- [ ] **Step 3: Implement auto-cycling non-interactive `HowItWorks` in `perrific-frontend/src/components/landing/HowItWorks.tsx`**

- Replace `<button>` step tabs with non-interactive `<ol>` step cards (`01`, `02`, `03`), showing an active `.animate-step-progress` bar (`key={activeStep}`) and `#FF500B` highlight on the current step.
- Add `useEffect(() => { const id = setInterval(() => setActiveStep((prev) => (prev % 3) + 1), 4200); return () => clearInterval(id); }, []);`.
- Style the workspace window header in `#0B0B0E` with clean live sync indicator and animate step views using `key={activeStep}` + `.animate-step-panel-enter` plus internal animated highlights per step.

- [ ] **Step 4: Run `HowItWorks.test.tsx` to verify it passes**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/HowItWorks.test.tsx`
Expected: PASS (1 passed).

---

### Task 5: Redesign `PersonaSection` (`#persona`) & Obsidian `CTASection`

**Files:**
- Modify: `perrific-frontend/src/components/landing/PersonaSection.tsx`
- Modify: `perrific-frontend/src/components/landing/CTASection.tsx`
- Create: `perrific-frontend/src/components/landing/PersonaSection.test.tsx`
- Create: `perrific-frontend/src/components/landing/CTASection.test.tsx`

- [ ] **Step 1: Write failing tests in `PersonaSection.test.tsx` and `CTASection.test.tsx`**

- `PersonaSection.test.tsx`: assert `id="persona"`, `bg-[#FAFAFA]`, 3 role cards (`KETUA TIM / PM`, `ANGGOTA TIM` with `bg-[#0B0B0E]`, `TIM 3–6 ORANG`), scenario chips (`0 pesan tanya status`, `Drag → 10:00–12:00`, `Aktif < 2 menit`), and zero `<button>` elements.
- `CTASection.test.tsx`: render in `<MemoryRouter>`, assert obsidian card `bg-[#0B0B0E]` on `bg-white` section, links `/register` (`Coba Gratis Sekarang`) and `/login` (`Sudah Punya Akun? Masuk`), and 3 trust markers.

- [ ] **Step 2: Run both tests to verify they fail**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/PersonaSection.test.tsx src/components/landing/CTASection.test.tsx`
Expected: FAIL (old `bg-perrific-paper` / `bg-perrific-graphite` classes and missing scenario chips / obsidian CTA card).

- [ ] **Step 3: Implement redesigned `PersonaSection.tsx` and `CTASection.tsx`**

Update `PersonaSection.tsx` (`bg-[#FAFAFA] border-t border-gray-200/70`, white cards flanking `#0B0B0E` center spotlight card with `#FF500B` accents, scenario chips, and 2 concise bullet highlights per card) and `CTASection.tsx` (`bg-white` section holding `#0B0B0E` floating card with warm orange radial glow, `#FF500B` primary button, and dark secondary button).

- [ ] **Step 4: Run both tests to verify they pass**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/PersonaSection.test.tsx src/components/landing/CTASection.test.tsx`
Expected: PASS (2 passed).

---

### Task 6: Redesign Clean White `Footer` & Run Full Verification

**Files:**
- Modify: `perrific-frontend/src/components/landing/Footer.tsx`
- Create: `perrific-frontend/src/components/landing/Footer.test.tsx`

- [ ] **Step 1: Write the failing test in `perrific-frontend/src/components/landing/Footer.test.tsx`**

```tsx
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
```

- [ ] **Step 2: Run `Footer.test.tsx` to verify it fails**

Run (from `perrific-frontend`): `npx vitest run src/components/landing/Footer.test.tsx`
Expected: FAIL (`.bg-perrific-wood` orange bar and `PRD v1.0` are still present, `footer-watermark` missing).

- [ ] **Step 3: Implement clean white `Footer` in `perrific-frontend/src/components/landing/Footer.tsx`**

Update `Footer.tsx`:
- `<footer className="border-t border-gray-200/80 bg-white">` with NO orange divider bar (`h-1 bg-perrific-wood` removed).
- Left brand block: logo + `"Purrific"`, tagline, status pill (`Google Calendar 2-Way Sync Aktif`), and CTA links (`Coba Gratis` `/register`, `Lihat Fitur` `#fitur`).
- Right 3 columns (`PRODUK`, `AKSES`, `LEGAL & INFO`) preserving `#fitur`, `#perbandingan`, `#cara-kerja`, `#persona`, `/register`, `/login`, `/dashboard`, `/privacy`, `/terms`, and `© 2026 Purrific` (no `PRD v1.0`).
- Bottom subtle decorative watermark `<p data-testid="footer-watermark" aria-hidden="true" className="...">PURRIFIC</p>`.

- [ ] **Step 4: Run full verification suite**

Run (from `perrific-frontend`):
- `npx vitest run src/components/landing/Footer.test.tsx src/pages/LegalPages.test.tsx` -> Expected: PASS.
- `npm run typecheck` -> Expected: exits with code 0.
- `npm run build` -> Expected: `tsc -b && vite build` succeeds cleanly.
- `npm test` -> Expected: ALL test files pass (0 failures).
- `Select-String -Path src/components/landing/*.tsx,src/pages/LandingPage.tsx,src/styles/index.css -Pattern "prefers-reduced-motion"` -> Expected: 0 matches.
- `Select-String -Path src/components/landing/ComparisonSection.tsx -Pattern "Notion|Taiga"` -> Expected: 0 matches.
