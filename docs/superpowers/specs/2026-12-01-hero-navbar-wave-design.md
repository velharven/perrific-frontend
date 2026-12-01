# Desain Ulang Hero Section & Scroll-Sync Navbar ("PURRIFIC" + Garis Gelombang Oranye Beranimasi)

**Tanggal:** 2026-12-01  
**Cakupan:** `perrific-frontend` Landing Page (`LandingPage`, `Hero`, `Navbar`, `OrangeWave`, `src/styles/index.css`)

---

## 1. Tujuan & Latar Belakang

Mengganti tampilan Hero Section landing page Purrific dari layout demo mockup UI menjadi tampilan *editorial brand wordmark* minimalis yang tegas dengan transisi garis gelombang oranye beranimasi yang "dibawa" oleh Navbar saat di-scroll:
- Hero menampilkan wordmark raksasa **`PURRIFIC`** *edge-to-edge* di atas background hitam charcoal (`#0B0B0E`), berwarna gradasi oranye (`#FF500B` → `#FF8A3D`) dengan efek *warm glow* halus di belakang huruf.
- Di bagian paling bawah `#0B0B0E` Hero terdapat **pinggiran hitam yang dipotong melengkung bergelombang** dengan **garis tipis oranye ber-glow (`~2.5–3px`, `#FF500B` → `#FF8A3D`) yang beranimasi mengalir bergelombang secara kontinu**, di atas background putih `ProblemSection`.
- `Navbar` tersinkronisasi dalam **2 tahap scroll**:
  1. **Di Hero awal**: Navbar transparan di atas `#0B0B0E`, judul `"Purrific"` tersembunyi, dan garis gelombang Navbar tersembunyi (`opacity-0`, namun tetap ter-mount agar fase animasinya terkunci dengan gelombang Hero).
  2. **Tahap 1 — Lewat wordmark `PURRIFIC`**: Judul `"Purrific"` di Navbar muncul meluncur dari kanan logo ke kiri (Navbar tetap transparan menyatu di atas area hitam Hero).
  3. **Tahap 2 — Tepi bawah `#0B0B0E` Hero menyentuh bawah Navbar**: Background Navbar mengunci ke `#0B0B0E` dan menampakkan garis gelombang oranye beranimasi yang identik & sefase, seolah pinggiran hitam bawah Hero + garis gelombang oranyenya **dibawa terus oleh Navbar** saat scroll ke section putih berikutnya.

---

## 2. Goals, Non-Goals, dan Anti-Goals

### Goals
- Menghapus seluruh demo mockup window, headline lama, deskripsi, dan tombol CTA dari `Hero.tsx`.
- Membuat `Hero` memenuhi satu layar penuh (`min-h-screen`) dengan wordmark `PURRIFIC` *edge-to-edge* dan transisi pinggiran hitam + garis gelombang oranye beranimasi di bawahnya.
- Membangun `OrangeWave` sebagai komponen gelombang garis ber-glow yang *tileable* (`200%` width, `viewBox="0 0 2880 34"`) dengan animasi kontinu `@keyframes orange-wave-flow` (`translateX(0)` → `translateX(-50%)`).
- Menyinkronkan `Navbar` dalam 2 tahap (`showBrandTitle` & `dockedWave`) lewat `IntersectionObserver` pada `wordmarkRef` dan `heroEndRef` di `LandingPage`.

### Non-Goals
- Tidak mengubah konten maupun gaya visual section setelah Hero (`ProblemSection`, `SolutionSection`, `ComparisonSection`, `HowItWorks`, `PersonaSection`, `CTASection`, `Footer`).
- Tidak menambahkan library animasi eksternal baru.
- Tidak mengubah layout/header halaman aplikasi internal (`/notes`, `/board`, `/daily`, dll.).

### Anti-Goals
- **Dilarang keras menambahkan `prefers-reduced-motion`** di CSS, komponen, maupun media query apa pun (ketentuan eksplisit pengguna).
- Tidak boleh ada 2 garis gelombang oranye yang tampil bersamaan di layar saat scroll normal (`dockedWave` baru aktif ketika tepi bawah Hero mencapai Navbar).
- Tidak boleh ada lompatan fase animasi saat gelombang Hero diserahterimakan ke Navbar.
- Tidak boleh ada *horizontal overflow* atau duplikasi label aksesibel `"PurrificPurrific"` pada tautan logo Navbar.
- Gelombang di bawah Navbar tidak boleh memblokir klik elemen di bawahnya (`pointer-events-none`).

---

## 3. Batasan Teknis (Constraints)
- Stack: React 18, TypeScript, Tailwind CSS 3 (`Space Grotesk` dan `Manrope`), Vitest + Testing Library (`jsdom`).
- **Jangan pernah tambahkan `prefers-reduced-motion`.**
- Tetap mempertahankan navigasi anchor (`#fitur`, `#perbandingan`, `#cara-kerja`, `#persona`) dan kondisi auth `useAuth()` di `Navbar.tsx`.
- Implementasi `IntersectionObserver` memiliki guard aman bila API tidak tersedia.

---

## 4. Pendekatan yang Dipilih

**Pendekatan 1: Tileable `200%` SVG Wave (`translateX`) + Phase-Locked Handoff + Dual `IntersectionObserver`**
- Kurva gelombang periodik C1-kontinu di `viewBox="0 0 2880 34"` (4 siklus gelombang identik; separuh kiri `[0, 1440]` identik dengan `[1440, 2880]` baik posisi, kemiringan nol di puncak, maupun warna gradasi `#FF500B` ↔ `#FF8A3D`).
- Di atas kurva diisi `#0B0B0E`; tepat di kurva digambar garis glow oranye (`strokeWidth="7"` blur lembut + `strokeWidth="2.5"` garis inti tajam `#FF500B` → `#FF8A3D`); di bawah kurva transparan.
- `OrangeWave` di Hero dan Navbar keduanya ter-mount sejak render awal dengan animasi CSS `.animate-orange-wave` yang identik, sehingga gelombangnya **100% sefase** saat `dockedWave` beralih dari `false` (`opacity-0`) ke `true` (`opacity-100`).

---

## 5. Rancangan Komponen

### A. `src/styles/index.css`
- Menambahkan `@keyframes orange-wave-flow` (`0% { transform: translateX(0); } 100% { transform: translateX(-50%); }`) dan kelas `.animate-orange-wave` (`animation: orange-wave-flow 10s linear infinite; will-change: transform;`).
- Tidak menambahkan aturan `prefers-reduced-motion`.

### B. `src/components/landing/OrangeWave.tsx`
- Props: `variant: 'hero' | 'navbar'`, `visible?: boolean` (default `true`), `className?: string`.
- Wrapper luar: `pointer-events-none w-full overflow-hidden leading-none`, `aria-hidden="true"`, `data-wave-variant={variant}`, `data-wave-visible={String(visible)}`, dengan `opacity-100` saat `visible === true` atau `opacity-0` saat `visible === false`.
- Kontainer animasi dalam: `w-[200%] animate-orange-wave` berisi `<svg viewBox="0 0 2880 34" preserveAspectRatio="none" className="block h-[26px] w-full sm:h-[32px]">`.
- Menggunakan `useId()` untuk ID unik `<linearGradient>` dan `<filter>` glow (`feGaussianBlur stdDeviation="3"`).

### C. `src/components/landing/Hero.tsx`
- Props: `wordmarkRef?: RefObject<HTMLDivElement>`, `heroEndRef?: RefObject<HTMLDivElement>`.
- `<section className="relative flex min-h-screen flex-col overflow-hidden bg-white">`
- Kontainer atas `flex-1 flex flex-col items-center justify-center bg-[#0B0B0E] pt-16 pb-10 relative`:
  - Ambient warm glow radial di belakang huruf.
  - `<div ref={wordmarkRef} data-testid="hero-wordmark">` membungkus `<h1 className="sr-only">PURRIFIC</h1>` dan SVG edge-to-edge (`viewBox="0 0 1000 230"`, `fontSize: 220px`, `lengthAdjust="spacing"`).
- Sentinel `<div ref={heroEndRef} data-testid="hero-end-sentinel" aria-hidden="true" className="pointer-events-none h-px w-full bg-[#0B0B0E]" />` tepat di perbatasan bawah area `#0B0B0E`, diikuti `<OrangeWave variant="hero" className="-mt-px" />` yang tepi bawahnya transparan di atas background `bg-white` milik `<section>` (langsung menyambung ke `ProblemSection`).

### D. `src/components/landing/Navbar.tsx`
- Props: `showBrandTitle?: boolean` (default `false`), `dockedWave?: boolean` (default `false`).
- `<header className={\`fixed top-0 inset-x-0 z-40 w-full \${dockedWave ? 'bg-[#0B0B0E]' : 'bg-transparent transition-colors duration-200'}\`}>`
- `<img src="/Purrific.svg" alt={showBrandTitle ? '' : 'Purrific'} ... />` agar label aksesibel tautan selalu `"Purrific"` tanpa duplikasi.
- `navbar-brand-text` meluncur masuk dari kanan ke kiri ketika `showBrandTitle === true`.
- `<OrangeWave variant="navbar" visible={dockedWave} className="absolute inset-x-0 top-full -mt-px" />` selalu ter-mount agar fase animasi terkunci dengan gelombang Hero.

### E. `src/pages/LandingPage.tsx`
- Mengelola `showBrandTitle` (mengamati `heroWordmarkRef`, `rootMargin: '-60px 0px 0px 0px'`) dan `dockedWave` (mengamati `heroEndRef`, `rootMargin: '-60px 0px 0px 0px'`, membaca entry terbaru `entries[entries.length - 1]` dan memverifikasi `boundingClientRect.top <= 60` saat `!isIntersecting`).
