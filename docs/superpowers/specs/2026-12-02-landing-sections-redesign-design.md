# Desain Redesign Section Landing Page (Fitur, Perbandingan, Cara Kerja, Untuk Siapa, CTA, Footer)

**Tanggal:** 2026-12-02  
**Cakupan:** `perrific-frontend` Landing Page (`LandingPage`, penghapusan `ProblemSection`, serta redesign `SolutionSection`, `ComparisonSection`, `HowItWorks`, `PersonaSection`, `CTASection`, `Footer`, dan keyframes pendukung di `src/styles/index.css`)

---

## 1. Tujuan & Latar Belakang

Menyelaraskan seluruh bagian landing page di bawah Hero agar membentuk pengalaman SaaS modern berkarakter **Editorial Hybrid** (berlandaskan referensi Linear, Raycast, Notion Calendar, dan Bento Grid modern), sekaligus menghapus section `"Kenapa beralih ke Purrific?"` (`ProblemSection`) yang kini sudah terjawab oleh tagline Hero:
- Alur langsung mengalir dari gelombang oranye Hero ke **`#fitur`** di atas kanvas putih bersih (`#FFFFFF`) yang lapang.
- Kartu unggulan, frame demo, dan CTA memakai permukaan obsidian **`#0B0B0E`** beraksen **`#FF500B` / `#FF8A3D`** dan border tipis `1px` agar menyatu harmonis dengan Hero.
- Demo proyek pada **`#cara-kerja`** dan kartu **`#fitur`** bersifat **non-interaktif dan beranimasi otomatis** (*show, don't tell*), tanpa perlu klik pengguna.
- **`Footer`** tampil bersih di atas background putih (`#FFFFFF`) tanpa garis pembatas oranye di bagian atas.

---

## 2. Goals, Non-Goals, dan Anti-Goals

### Goals
- Menghapus `ProblemSection.tsx` beserta import dan pemanggilannya di `LandingPage.tsx`.
- Meredesain `SolutionSection` (`#fitur`) menjadi **Asymmetric Bento Grid** dengan 1 kartu utama `#0B0B0E` + 3 kartu putih/terang yang masing-masing menampilkan preview micro-UI beranimasi CSS otomatis.
- Meredesain `ComparisonSection` (`#perbandingan`) dengan pilar **`PURRIFIC`** `#0B0B0E` + aksen `#FF500B` yang kontras melawan kolom `WORKSPACE DOKUMEN` dan `PROJECT MANAGEMENT` yang redup, menggunakan **struktur DOM tunggal responsif** (stacked di mobile, matriks di desktop).
- Meredesain `HowItWorks` (`#cara-kerja`) menjadi **Auto-Cycling 3-Step Storyboard (Non-Interaktif)** yang memutar langkah `01 → 02 → 03` otomatis setiap `4200ms` dengan progress bar oranye, menggantikan tombol tab klik interaktif.
- Meredesain `PersonaSection` (`#persona`) menjadi 3 kartu peran editorial (`KETUA TIM / PM`, sorotan tengah `#0B0B0E` untuk `ANGGOTA TIM`, dan `TIM 3–6 ORANG`) lengkap dengan 2 poin hasil konkret dan chip skenario ringkas.
- Menyelaraskan `CTASection` menjadi kartu obsidian `#0B0B0E` mengambang dengan *warm orange glow* di atas background putih.
- Meredesain `Footer` menjadi Editorial White Footer (`bg-white`, **tanpa garis oranye atas**), mempertahankan kolom navigasi & legal, badge status sinkronisasi, serta watermark tipografi besar `PURRIFIC` yang halus di bagian bawah.

### Non-Goals
- Tidak mengubah `Hero.tsx`, `Navbar.tsx`, `OrangeWave.tsx`, atau mekanisme sticky wave pada `LandingPage.tsx`.
- Tidak memasang library animasi eksternal (`framer-motion`, GSAP, dll.).
- Tidak mengubah halaman aplikasi internal (`/notes`, `/board`, `/daily`, `/privacy`, `/terms`).

### Anti-Goals
- **Dilarang keras menambahkan `prefers-reduced-motion`** di CSS, komponen, maupun media query apa pun (ketentuan eksplisit pengguna).
- Tidak boleh menyebut nama merek kompetitor (`Notion`, `Taiga`, dll.) di `ComparisonSection` atau section mana pun.
- Tidak boleh menduplikasi node teks `'PURRIFIC'`, `'WORKSPACE DOKUMEN'`, atau `'PROJECT MANAGEMENT'` di dalam `ComparisonSection` agar `screen.getByText(...)` di `ComparisonSection.test.tsx` tetap unik (jangan buat dua tabel terpisah desktop + mobile).
- Tidak boleh menggunakan `<button>` atau tab klik interaktif untuk berpindah langkah di `HowItWorks`.
- Tidak boleh ada garis oranye pembatas atas maupun background gelap di `Footer`.
- Tidak boleh menghapus tautan `/privacy` (`Kebijakan Privasi`) dan `/terms` (`Syarat & Ketentuan`) di `Footer`, serta `id="fitur"`, `id="perbandingan"`, `id="cara-kerja"`, `id="persona"`.

---

## 3. Batasan Teknis & Kontrak Test yang Harus Dijaga

- **Stack**: React 18, TypeScript, Tailwind CSS 3 (`Space Grotesk`, `Manrope`, `JetBrains Mono`), Lucide React, React Router `Link`, Vitest + Testing Library (`jsdom`).
- **`ComparisonSection.test.tsx`**:
  - Zero kemunculan `/notion/i` dan `/taiga/i`.
  - Heading level 2 cocok dengan `/Purrific vs\./i`.
  - `getByText('PURRIFIC')`, `getByText('WORKSPACE DOKUMEN')`, `getByText('PROJECT MANAGEMENT')` masing-masing menemukan tepat 1 elemen.
- **`LegalPages.test.tsx`**:
  - `Footer` memiliki link `/privacy` (`/Kebijakan Privasi/i`) dan `/terms` (`/Syarat & Ketentuan/i`).
- **Aksesibilitas landmark & heading**:
  - `Hero` adalah satu-satunya `<h1>` pada `LandingPage`; watermark `PURRIFIC` di `Footer` harus memakai `aria-hidden="true"` dan elemen non-heading (`<p>`/`<div>`).
  - Animasi loop CSS murni memakai `@keyframes` di `src/styles/index.css` tanpa `prefers-reduced-motion`.

---

## 4. Pendekatan yang Dipilih

**Pendekatan 1: Pure CSS `@keyframes` Micro-Demos + Timer-Driven Storyboard (`HowItWorks`)**
- Seluruh animasi kartu Bento `SolutionSection` dan bar progres `HowItWorks` berjalan lewat `@keyframes` CSS di `src/styles/index.css` sehingga mulus di GPU dan tidak memicu re-render React berulang.
- `HowItWorks` hanya memakai satu `useEffect` `setInterval(..., 4200)` (dengan cleanup `clearInterval`) untuk memutar `activeStep` (`1 → 2 → 3 → 1`), tanpa kontrol klik tab.
- **Alasan penolakan Pendekatan 2 (`framer-motion`)**: Menambah dependensi eksternal dan ukuran bundle JS untuk efek yang sepenuhnya dapat dicapai dengan CSS keyframes + timer sederhana.

---

## 5. Rancangan Detail Per Komponen

### A. Penghapusan `ProblemSection` & Pembaruan `LandingPage.tsx`
- Hapus file `src/components/landing/ProblemSection.tsx`.
- Di `src/pages/LandingPage.tsx`: hapus import dan render `<ProblemSection />`. Urutan `<main className="contents">` menjadi:
  `<Hero />` → `<OrangeWave />` → `<SolutionSection />` → `<ComparisonSection />` → `<HowItWorks />` → `<PersonaSection />` → `<CTASection />`, lalu `<Footer />`.

### B. `src/components/landing/SolutionSection.tsx` (`id="fitur"`)
- Background section: `bg-white py-20 sm:py-24` (menyambung mulus dengan warna putih di bawah gelombang Hero).
- Header section: eyebrow mono oranye (`FITUR UTAMA`), heading `h2` (`Semua Yang Dibutuhkan, Tanpa Kerumitan.`), subjudul singkat.
- **Asymmetric Bento Grid** (`grid grid-cols-1 gap-4 lg:grid-cols-12`):
  1. **Kartu 1 — Unggulan Besar (`lg:col-span-7`, `bg-[#0B0B0E] text-white border border-white/10`)**: *Integrasi Tugas ke Kalender*
     - Menampilkan micro-UI animasi otomatis CSS (`.animate-bento-task-flow`): daftar tugas sidebar tim (`Integrasi G-Cal`) secara halus meluncur/highlight masuk ke blok jam `10:00–12:00` di mini kalender harian beserta pulse indicator `"Tersinkron ke Harian"`.
  2. **Kartu 2 (`lg:col-span-5`, `bg-white border border-gray-200/90`)**: *Kanban Board Tim*
     - Menampilkan 2 mini kolom (`Dikerjakan` → `Selesai`) dengan animasi halus perpindahan kartu/indikator progres (`.animate-bento-kanban-shift`).
  3. **Kartu 3 (`lg:col-span-5`, `bg-white border border-gray-200/90`)**: *Google Calendar & Pengingat*
     - Menampilkan micro-UI status sync 2-arah Google Calendar + kartu notifikasi deadline yang muncul/berdenyut lembut (`.animate-bento-sync-pulse`).
  4. **Kartu 4 (`lg:col-span-7`, `bg-[#FAFAFA] border border-gray-200/90`)**: *Kalender Harian & Catatan Terpadu*
     - Menampilkan split mini *block editor* + slot linimasa jam harian (`.animate-bento-timeline-scan`) dengan tag waktu `09:00` / `13:30`.

### C. `src/components/landing/ComparisonSection.tsx` (`id="perbandingan"`)
- Background section: `bg-[#FAFAFA] border-y border-gray-200/70 py-20 sm:py-24`.
- Header: `<h2>Purrific vs. Solusi Lainnya</h2>` + subjudul singkat.
- **Single-DOM Responsive Matrix** (menjaga hanya 1 elemen untuk masing-masing header `'PURRIFIC'`, `'WORKSPACE DOKUMEN'`, dan `'PROJECT MANAGEMENT'`):
  - Memakai layout grid responsif yang di mobile (`< lg`) menyusun 6 baris fitur sebagai kartu vertikal rapi (tanpa horizontal scroll bar atau overflow), dan di desktop (`lg:grid-cols-[1.25fr_1.2fr_1fr_1fr]`) menampilkan baris sejajar dengan kolom **`PURRIFIC`** yang di-highlight obsidian **`#0B0B0E`** + border/badge **`#FF500B`** + ikon centang oranye/emerald, sementara kolom **`WORKSPACE DOKUMEN`** & **`PROJECT MANAGEMENT`** menggunakan teks abu-abu redup (`text-gray-500`) dan ikon status netral.
  - Tetap mempertahankan 6 fitur inti dan aturan ketat tanpa kata `Notion` atau `Taiga`.

### D. `src/components/landing/HowItWorks.tsx` (`id="cara-kerja"`)
- Background section: `bg-white py-20 sm:py-24`.
- Menghapus seluruh `<button>` tab klik. Menggantinya dengan **3 Step Indicator Non-Interaktif** (`<div>` / `<ol><li>`) bertajuk:
  - `01` — `Buat Ruang Kerja & Undang Tim`
  - `02` — `Tugaskan di Kanban Board`
  - `03` — `Jadwalkan ke Kalender Harian`
- `useEffect` menjalankan `setInterval` setiap `4200ms` untuk mengganti `activeStep` (`1 → 2 → 3 → 1`) dengan cleanup `clearInterval`.
- Step yang sedang aktif menampilkan *progress bar* oranye yang mengisi dari `0% → 100%` selama `4.2s` (`.animate-step-progress` di `index.css` dengan `key={activeStep}` agar reset bersih setiap pergantian step!).
- Jendela workspace mockup di bawahnya menggunakan frame modern obsidian-header / bersih dengan konten yang beranimasi masuk halus saat step berganti (`.animate-step-panel-enter`) + animasi internal per langkah (Langkah 01: badge kode `PURR-2026` & daftar anggota muncul bertahap; Langkah 02: kartu Kanban sprint berpindah/tersorot; Langkah 03: tugas board masuk ke slot `10:00 - 12:00` & indikator `Google Calendar 2-Way Sync`).

### E. `src/components/landing/PersonaSection.tsx` (`id="persona"`)
- Background section: `bg-[#FAFAFA] border-t border-gray-200/70 py-20 sm:py-24`.
- 3 kartu peran editorial dalam `grid gap-5 md:grid-cols-3`:
  1. `KETUA TIM / PM` (kartu putih border `gray-200`, chip skenario `"0 pesan tanya status"`, 2 poin hasil singkat).
  2. `ANGGOTA TIM` (kartu sorotan tengah **`bg-[#0B0B0E] text-white`** dengan border tipis `white/15` + aksen glow oranye halus, chip skenario `"Drag → 10:00–12:00"`, 2 poin hasil singkat).
  3. `TIM 3–6 ORANG` (kartu putih border `gray-200`, chip skenario `"Aktif < 2 menit"`, 2 poin hasil singkat).

### F. `src/components/landing/CTASection.tsx`
- Background section: `bg-white py-20 sm:py-24`.
- Kartu utama diubah menjadi **Obsidian Floating Card** (`rounded-3xl bg-[#0B0B0E] text-white border border-white/10`) dengan radial glow oranye hangat (`#FF500B` / `#FF8A3D`), tombol primer `bg-[#FF500B] hover:bg-[#E64D0A] text-white` (`Coba Gratis Sekarang` → `/register`), tombol sekunder gelap (`border-white/20 bg-white/5 text-white hover:bg-white/15` → `Sudah Punya Akun? Masuk` → `/login`), serta 3 trust item di bawah (`Tanpa kartu kredit · Siap dalam 2 menit · Batal kapan saja`).

### G. `src/components/landing/Footer.tsx`
- Root `<footer className="bg-white border-t border-gray-200/80">` — **tanpa garis oranye pembatas** di bagian atas (`h-1 bg-perrific-wood` dihapus).
- Kolom kiri: Logo `/Purrific.svg` + `"Purrific"`, deskripsi singkat, badge status (`Google Calendar 2-Way Sync Aktif`), dan tombol mini (`Coba Gratis` `/register`, `Lihat Fitur` `#fitur`).
- 3 kolom kanan (`PRODUK`, `AKSES`, `LEGAL & INFO`): mempertahankan link `/privacy` (`Kebijakan Privasi`), `/terms` (`Syarat & Ketentuan`), `/login`, `/register`, `/dashboard`, serta anchor `#fitur`, `#perbandingan`, `#cara-kerja`, `#persona`. Menghapus teks internal `"PRD v1.0 — 3 Agu 2026"`.
- Bagian paling bawah Footer: baris copyright `© 2026 Purrific` + watermark tipografi besar `PURRIFIC` (`aria-hidden="true"`, warna abu-abu sangat halus `text-gray-900/[0.045]`, edge-to-edge/terpusat) di atas background putih.

---

## 6. Yang Diserahkan ke Implementer (Builder)
- Pengaturan durasi, kurva easing, dan koordinat persis animasi micro-UI CSS pada `src/styles/index.css` untuk `.animate-bento-*`, `.animate-step-progress`, dan `.animate-step-panel-enter`.
- Penulisan dan pembaruan unit test Vitest + Testing Library untuk setiap komponen yang diubah (`SolutionSection.test.tsx`, `ComparisonSection.test.tsx`, `HowItWorks.test.tsx`, `PersonaSection.test.tsx`, `CTASection.test.tsx`, `Footer.test.tsx` / `LegalPages.test.tsx`, dan `LandingPage.test.tsx`).
