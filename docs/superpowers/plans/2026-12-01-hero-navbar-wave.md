# Hero Section & Scroll-Sync Navbar (Animated Wave Line Handoff) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update `OrangeWave`, `Hero`, `Navbar`, `LandingPage`, and `index.css` so the Hero ends in an animated glowing orange wave line along its `#0B0B0E` bottom edge, and scrolling triggers a 2-stage Navbar handoff: first sliding `"Purrific"` in right-to-left past the Hero wordmark, then docking `#0B0B0E` + the phase-locked animated orange wave line onto the Navbar when the Hero bottom reaches it.

**Architecture:** `src/styles/index.css` defines a seamless `-50%` horizontal loop keyframe (`.animate-orange-wave`). `OrangeWave` renders a `200%`-wide (`viewBox="0 0 2880 34"`) C1-continuous SVG with `#0B0B0E` fill above the curve, glowing orange stroke (`#FF500B` → `#FF8A3D`) along the curve, and transparent below. `Navbar` keeps `OrangeWave` (`variant="navbar"`) mounted (`opacity-0` until `dockedWave`) so its wave phase stays locked with `Hero`. `LandingPage` uses two guarded `IntersectionObserver`s on `heroWordmarkRef` and `heroEndRef`.

**Tech Stack:** React 18, TypeScript, Tailwind CSS 3, Vite, Vitest, Testing Library, Lucide React.

**Spec:** `perrific-frontend/docs/superpowers/specs/2026-12-01-hero-navbar-wave-design.md`

## Global Constraints
- **NEVER add `prefers-reduced-motion`** anywhere in CSS, components, or media queries.
- Black surface color: `#0B0B0E`. Orange line gradient: `#FF500B` ↔ `#FF8A3D`.
- Wave is a glowing thin orange line (`~2.5px` core + soft orange glow) along the curved `#0B0B0E` bottom edge, NOT a thick gradient fill block.
- Two-stage Navbar scroll: Stage 1 (`showBrandTitle`) on wordmark exit; Stage 2 (`dockedWave`) when Hero bottom edge meets Navbar bottom (`y <= 60px`).
- All checks must pass from `perrific-frontend`: `npm test`, `npm run typecheck`, `npm run build`.

## Review Focus
1. Phase-locked handoff: `OrangeWave` (`variant="navbar"`) stays mounted with `pointer-events-none` and `opacity-0` (`data-wave-visible="false"`) when `dockedWave={false}`, and `opacity-100` (`data-wave-visible="true"`) when `dockedWave={true}`.
2. Distinct gradient and filter IDs when both `Hero` and `Navbar` mount `OrangeWave` on `LandingPage`.
3. Batched `IntersectionObserver` entries: both observers read `entries[entries.length - 1]`.
4. `dockedWave` only activates when `heroEndRef` exits upward (`!latest.isIntersecting && latest.boundingClientRect.top <= 60`), not if below the viewport.
5. Zero `prefers-reduced-motion` anywhere in `perrific-frontend/src`.

---

### Task 1: Keyframes in `index.css` & Animated Glowing Line `OrangeWave`

**Files:**
- Modify: `perrific-frontend/src/styles/index.css` (append animation)
- Modify: `perrific-frontend/src/components/landing/OrangeWave.tsx`
- Modify: `perrific-frontend/src/components/landing/OrangeWave.test.tsx`

- [ ] **Step 1: Update `OrangeWave.test.tsx` for glowing line stroke, `200%` animated wrapper, and `visible` prop (RED)**
- [ ] **Step 2: Run `OrangeWave.test.tsx` and confirm it fails**
- [ ] **Step 3: Add `.animate-orange-wave` to `index.css` and update `OrangeWave.tsx` with tileable `2880x34` `#0B0B0E` fill + glowing orange stroke (`#FF500B` ↔ `#FF8A3D`)**
- [ ] **Step 4: Run `OrangeWave.test.tsx` and confirm PASS**

### Task 2: `Hero` Bottom Edge Sentinel & White Transition

**Files:**
- Modify: `perrific-frontend/src/components/landing/Hero.tsx`
- Modify: `perrific-frontend/src/components/landing/Hero.test.tsx`

- [ ] **Step 1: Update `Hero.test.tsx` to assert `heroEndRef` sentinel (`data-testid="hero-end-sentinel"`), `bg-[#0B0B0E]` upper area, and `bg-white` outer section landing cleanly on `OrangeWave` (RED)**
- [ ] **Step 2: Run `Hero.test.tsx` and confirm it fails**
- [ ] **Step 3: Update `Hero.tsx` to accept `heroEndRef` and place the sentinel + `<OrangeWave variant="hero" className="-mt-px" />` over `bg-white` section base**
- [ ] **Step 4: Run `Hero.test.tsx` and confirm PASS**

### Task 3: Two-Stage `Navbar` (`showBrandTitle` & `dockedWave`)

**Files:**
- Modify: `perrific-frontend/src/components/landing/Navbar.tsx`
- Modify: `perrific-frontend/src/components/landing/Navbar.test.tsx`

- [ ] **Step 1: Update `Navbar.test.tsx` covering Stage 0 (`false/false`), Stage 1 (`true/false`: title slides in while header stays transparent & wave `data-wave-visible="false"`), and Stage 2 (`true/true`: header `#0B0B0E` & wave `data-wave-visible="true"`) (RED)**
- [ ] **Step 2: Run `Navbar.test.tsx` and confirm it fails**
- [ ] **Step 3: Update `Navbar.tsx` with `{ showBrandTitle = false, dockedWave = false }` and always-mounted phase-locked `<OrangeWave variant="navbar" visible={dockedWave} />`**
- [ ] **Step 4: Run `Navbar.test.tsx` and confirm PASS**

### Task 4: Dual `IntersectionObserver` in `LandingPage` & Full Verification

**Files:**
- Modify: `perrific-frontend/src/pages/LandingPage.tsx`
- Modify: `perrific-frontend/src/pages/LandingPage.test.tsx`

- [ ] **Step 1: Update `LandingPage.test.tsx` to test both observers (`hero-wordmark` -> `showBrandTitle`; `hero-end-sentinel` upward exit -> `dockedWave`), batched entries, unique gradient/filter IDs, and missing `IntersectionObserver` fallback (RED)**
- [ ] **Step 2: Run `LandingPage.test.tsx` and confirm it fails**
- [ ] **Step 3: Update `LandingPage.tsx` with `showBrandTitle` + `dockedWave` state and two `IntersectionObserver` effects**
- [ ] **Step 4: Run `npm run typecheck`, `npm run build`, `npm test`, and `Select-String` for `prefers-reduced-motion`**
