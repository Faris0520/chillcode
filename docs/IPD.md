---
title: "Implementation Plan Documentation (IPD) ChillCode"
subtitle: "Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis"
author: "Kelompok 7, Informatika Universitas Jambi: Novindra Augustiar (F1E324002), M. Faris Daffarindra (F1E324003), Diky Bintang Pamungkas (F1E324025)"
date: "1 November 2026"
lang: id-ID
---

# Identitas Dokumen

| Atribut | Nilai |
|---------|-------------------------------------------------------------------------------------------|
| Nama dokumen | Implementation Plan Documentation (IPD) ChillCode |
| Versi | 1.0 |
| Tanggal | 1 November 2026 (minggu ke-2 Siklus 1) |
| Penulis | Tim Kelompok 7 (Novindra Augustiar, M. Faris Daffarindra, Diky Bintang Pamungkas) |
| Produk | ChillCode, chillcode.web.id |
| Metode | Scrumban, 4 siklus dua mingguan mulai Sabtu 24 Oktober 2026, kapasitas 240 PH |
| Status backlog | Issue GitHub #2 sampai #34 di `Faris0520/chillcode` dibaca 1 November 2026: #2 sudah *closed*, #3 sampai #34 *open*, belum ada assignee kecuali #2 (`Faris0520`). Backlog yang sama dicerminkan di Plane dan Jira (proyek CHILL); dokumen ini memakai nomor GitHub (nomor GitHub = nomor dokumen + 1) |

Penanda: **Asumsi** (keputusan penulis karena sumber tidak menyebutkan), **Perlu dikonfirmasi** (perbedaan antarsumber atau belum disepakati), **Usulan** (rekomendasi baru di luar issue).

# 1. Tujuan, Ruang Lingkup, dan Referensi

## 1.1 Tujuan

IPD menerjemahkan backlog dan rancangan teknis ChillCode menjadi rencana kerja yang dapat dieksekusi: urutan pekerjaan per siklus, pembagian beban, langkah implementasi tiap modul, aturan Git, strategi pengujian, deployment, evaluasi pengguna, dan pengendalian risiko sampai rilis `v1.0.0` pada akhir Siklus 4 (18 Desember 2026).

## 1.2 Ruang lingkup

MVP sesuai proposal: registrasi/login/logout; satu jalur Python dasar 4 unit x 3 pelajaran (12 materi) yang dibuka berurutan; pelajaran 5-10 menit dengan sekitar 8 soal; 4 tipe soal (`multiple_choice`, `arrange_code`, `fill_blank`, `find_bug`); terjemahan bertingkat per unit (Unit 1 penuh, Unit 2-3 sebagian dengan tombol "Lihat terjemahan", Unit 4 minimal) dan pencatatan pembukaan manual; kamus global sekitar 40 istilah dan kamus pribadi; review Leitner 5 kotak; XP, level, target harian, streak, 8 lencana; dashboard dan profil; panel admin Filament (unit, materi, soal, istilah, statistik ringkas); deployment VPS dengan HTTPS; evaluasi pengguna 7 hari.

Di luar cakupan: REST API publik, code runner, OAuth, pembayaran, aplikasi native, leaderboard, placement test, notifikasi, streak freeze, CI/CD otomatis, Docker.

## 1.3 Referensi

| Kode | Dokumen | Lokasi |
|------|--------------------------------------------------------|--------------------------------------|
| R1 | Proposal UTS RPL Kelompok 7 ChillCode | `docs/UTS_RPL_R001_Kelompok 7_ChillCode.pdf` (repo) |
| R2 | PRD ChillCode (versi file saat ini; FR-01 sampai FR-19, NFR, BR-01 sampai BR-12, WBS, jadwal, risiko) | `docs/PRD.md` (repo) |
| R3 | Backend Schema Documentation (BSD) ChillCode v1.0 | `BSD_ChillCode.docx` (berkas pendamping) |
| R4 | Issue GitHub #2 sampai #34 (spesifikasi teknis, acceptance criteria, estimasi) | `github.com/Faris0520/chillcode/issues` |
| R5 | Panduan UTS RPL | `PANDUAN.md` (repo) |
| R6 | Panduan kontribusi (branch, commit, PR, DoD) | `CONTRIBUTING.md` di `main` (aturan acuan di issue #2; perbedaan konvensi dicatat di 8.1) |

Catatan: stack final yang dipakai PRD, IPD, dan BSD adalah Laravel 12 + Inertia.js + React (TypeScript `.tsx`) sesuai issue #3 dan isi repo, dengan rute `/learn`, `/lessons/{lesson}`, `/dictionary`. Untuk detail teknis (nama tabel, kolom, route, service), issue GitHub dan BSD adalah acuan.

# 2. Ringkasan Stack dan Struktur Direktori

## 2.1 Stack final

| Lapisan | Teknologi | Catatan |
|---------------|------------------------------------------------------------------|-------------------------|
| Backend | Laravel (PHP), arsitektur *layered monolith* MVC + service layer | Controller tipis, aturan bisnis di `app/Services` |
| UI pengguna | Inertia.js + React (Vite, TypeScript `.tsx`/`.ts`; tipe props Inertia di `resources/js/types`), Tailwind CSS (+ `@tailwindcss/forms`, `@tailwindcss/typography`), `tightenco/ziggy` (helper `route()`), `axios`, `@dnd-kit/core` + `@dnd-kit/sortable` | Mobile-first, lebar minimum 360 px |
| Panel admin | Filament 5 (`filament/filament:^5.0`), panel `admin` di `/admin` | Livewire hanya dependensi internal Filament |
| Database | MySQL 8 (produksi/lokal), SQLite in-memory (test) | `APP_TIMEZONE=Asia/Jakarta` |
| Infrastruktur | VPS Ubuntu LTS, Nginx, PHP-FPM, HTTPS Let's Encrypt, cron backup DB mingguan | Domain chillcode.web.id |
| Kualitas | PHPUnit/Pest, Laravel Pint, ESLint + Prettier, Vitest + React Testing Library (opsional) | Tanpa CI/CD otomatis |

Tidak ada REST API publik: endpoint JSON untuk sesi interaktif berada di `routes/web.php` (session + CSRF). Tidak ada code runner, OAuth, atau pembayaran.

## 2.2 Struktur direktori repo

```text
chillcode/
|-- app/
|   |-- Console/Commands/ExportEvaluation.php        # php artisan evaluation:export (#32)
|   |-- Enums/LessonStatus.php                     # locked | unlocked | passed (#11)
|   |-- Filament/
|   |   |-- Resources/
|   |   |   |-- UnitResource.php                   # (#7)
|   |   |   |-- LessonResource.php                 # (#7)
|   |   |   |   `-- RelationManagers/
|   |   |   |       |-- QuestionsRelationManager.php   # (#7)
|   |   |   |       `-- TermsRelationManager.php      # (#8)
|   |   |   `-- TermResource.php                # (#8)
|   |   `-- Widgets/StatsSummary.php, HardestLessons.php   # (#27)
|   |-- Http/
|   |   |-- Controllers/
|   |   |   |-- Auth/...                           # dari starter kit (#5)
|   |   |   |-- LearnController.php              # (#11)
|   |   |   |-- LessonController.php               # (#12)
|   |   |   |-- LessonAttemptController.php      # (#12, #15)
|   |   |   |-- DictionaryController.php                # (#19)
|   |   |   |-- ReviewController.php               # (#21)
|   |   |   |-- DashboardController.php            # (#25)
|   |   |   |-- ProfileController.php              # (#25)
|   |   |   `-- PasswordController.php             # (#25)
|   |   |-- Middleware/HandleInertiaRequests.php, EnsureLearner.php   # (#3, #5)
|   |   |-- Requests/AnswerQuestionRequest.php, ...     # (#12)
|   |   `-- Resources/QuestionResource.php       # tanpa answer_key (#12)
|   |-- Models/User, Unit, Lesson, Question, LessonAttempt, AnswerAttempt,
|   |          Term, UserTerm, ReviewSession, DailyActivity, Badge, UserBadge
|   |          (+ ReviewAnswer, TranslationLog: usulan BSD)
|   |-- Policies/LessonAttemptPolicy.php, ReviewSessionPolicy.php
|   `-- Services/AnswerChecker, CheckResult, LessonCompletionService, CompletionResult,
|                XpService, StreakService, LeitnerService, BadgeService, ProgressService,
|                TranslationService, AdminStatisticsService
|-- bootstrap/app.php                              # alias middleware 'learner', grup web
|-- database/
|   |-- factories/  migrations/
|   `-- seeders/DatabaseSeeder, AdminSeeder, UnitSeeder, BadgeSeeder, SampleContentSeeder,
|               ContentSeeder, Content/Unit1Seeder ... Unit4Seeder
|-- docs/PRD.md, arsitektur.md, konten/, review/, testing/, evaluasi/, deployment/, panduan/
|-- resources/
|   |-- css/app.css
|   |-- views/app.blade.php                        # @vite, @inertia, @routes
|   `-- js/
|       |-- app.tsx                                # createInertiaApp, resolver ./pages/**/*.tsx
|       |-- types/index.ts                         # interface SharedData, User, props halaman
|       |-- layouts/AppLayout.tsx, GuestLayout.tsx
|       |-- components/BottomNav, Button, Card, Pill, ProgressBar, Toast, Modal, CodeBlock,
|       |              Translation, BadgeGrid (.tsx)
|       |   `-- Question/QuestionRenderer, MultipleChoice, ArrangeCode, FillBlank, FindBug (.tsx)
|       `-- pages/auth/login, auth/register, Learn/Map, Lessons/Show, Dictionary/Index,
|                 Review/Index, Dashboard, Profile/Edit, UiPreview (.tsx)
|-- routes/web.php                                 # semua route; routes/api.php tidak dipakai
|-- tests/Unit/  tests/Feature/  tests/Feature/Filament/
|-- .github/ISSUE_TEMPLATE/feature.md, bug.md, pull_request_template.md
|-- CONTRIBUTING.md  README.md  PANDUAN.md  deploy.sh  .env.example
`-- composer.json  package.json  vite.config.js  phpunit.xml
```

# 3. Prasyarat dan Setup Lingkungan Lokal

## 3.1 Versi perangkat (sesuaikan dengan versi yang dipakai)

Keputusan: Laravel 12 (sesuai `composer.json` di repo: `laravel/framework ^12.0`, `php ^8.2`). PHP mengikuti kebutuhan Laravel 12, minimal 8.2. Filament memakai versi stabil 5.x yang kompatibel dengan Laravel 12 (dokumentasi resmi Filament 5: PHP 8.2+, Laravel v11.28+, Tailwind CSS v4.1+).

| Perangkat | Versi yang wajar | Status |
|-----------|-------------------------------------------------------------|-----------------------------|
| PHP | Sesuai kebutuhan Laravel 12, minimal 8.2; ekstensi `mbstring`, `pdo_mysql`, `pdo_sqlite`, `intl`, `bcmath`, `xml`, `zip`, `gd`, `curl` | Samakan versi lokal dan server |
| Composer | 2.x | Sesuaikan |
| Laravel | 12.x | Final |
| Filament | 5.x (`composer require filament/filament:"^5.0"`) | Final; belum terpasang di `composer.json` |
| Node.js / npm | Node 22 LTS atau 24 LTS, npm 10+ | Sesuaikan |
| MySQL | 8.0 atau 8.4 LTS | Sesuaikan |
| Git | 2.4x+ | - |
| Browser uji | Chrome (termasuk Chrome Android), Firefox, Safari, Edge: dua versi terbaru (NFR-07) | - |

Catatan starter kit dan TypeScript: repo memakai starter kit React resmi Laravel dengan TypeScript (68 file `.tsx` di `resources/js`, folder huruf kecil `pages/`, `layouts/`, `components/`). Konvensi: semua halaman dan komponen baru ditulis `.tsx` (utilitas `.ts`); props halaman Inertia dan shared props diberi `interface`/`type` di `resources/js/types` dan dibaca dengan `usePage<SharedData>()`; payload soal/jawaban diberi tipe union per `type`. Test komponen frontend (Vitest + React Testing Library) bersifat opsional dan belum terpasang di `package.json`.

## 3.2 Langkah instalasi lokal

```bash
git clone git@github.com:Faris0520/chillcode.git
cd chillcode
composer install
npm install
cp .env.example .env            # isi DB_USERNAME, DB_PASSWORD, ADMIN_EMAIL, ADMIN_PASSWORD lokal
php artisan key:generate
mysql -u root -p -e "CREATE DATABASE chillcode CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate --seed       # AdminSeeder, UnitSeeder, BadgeSeeder, ContentSeeder (+SampleContentSeeder di local)
npm run dev                      # Vite dev server
php artisan serve                # http://localhost:8000
php artisan test                 # SQLite in-memory
```

Verifikasi (#3): halaman Inertia awal tampil, `/admin/login` dapat dibuka, `npm run build` tanpa error, `php artisan test` lulus.

## 3.3 Contoh `.env` (tanpa rahasia)

```dotenv
APP_NAME=ChillCode
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000
APP_TIMEZONE=Asia/Jakarta
APP_LOCALE=id
APP_FALLBACK_LOCALE=en

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=chillcode
DB_USERNAME=
DB_PASSWORD=

SESSION_DRIVER=database
CACHE_STORE=database
QUEUE_CONNECTION=sync
LOG_CHANNEL=daily

ADMIN_EMAIL=
ADMIN_PASSWORD=

VITE_APP_NAME="${APP_NAME}"
```

Pastikan `config/app.php` membaca `APP_TIMEZONE`; bila tidak, set `'timezone' => 'Asia/Jakarta'`. File `.env` tidak pernah di-commit; `.env.example` tidak boleh berisi kredensial.

# 4. Rencana Implementasi per Siklus

## 4.1 Kalender siklus

Satu minggu dihitung Sabtu sampai Jumat. 24 Oktober 2026 jatuh pada hari Sabtu (diverifikasi).

| Siklus | Minggu | Periode | Review dan retrospektif | Fokus | Milestone |
|-------------|--------------|---------------|-------------|-------------------------|---------------------------|
| 1 Fondasi | 1-2 | Sabtu 24 Okt - Jumat 6 Nov 2026 | Jumat 6 Nov (#10) | Repo, setup Laravel, skema, auth, layout, admin awal, konten awal | M1: login berfungsi; admin dapat memasukkan unit, pelajaran, dan istilah |
| 2 Alur Pembelajaran | 3-4 | Sabtu 7 Nov - Jumat 20 Nov 2026 | Jumat 20 Nov (#18) | Peta belajar, LessonPlayer, 4 tipe soal, penilaian, terjemahan, kelulusan | M2: learner menuntaskan satu pelajaran dari awal sampai akhir |
| 3 Fitur dan Deployment | 5-6 | Sabtu 21 Nov - Jumat 4 Des 2026 | Jumat 4 Des (#29) | Kamus, Leitner, XP, streak, lencana, dashboard, konten lengkap, test, VPS | M3: MVP lengkap di VPS dengan HTTPS; **feature freeze akhir minggu 6 (Jumat 4 Des)** |
| 4 Pengujian dan Evaluasi | 7-8 | Sabtu 5 Des - Jumat 18 Des 2026 | Jumat 18 Des (tanpa issue) | Black-box, perbaikan bug, evaluasi 7 hari, analisis, dokumentasi | M4: laporan evaluasi, dokumentasi, tag `v1.0.0` |

&nbsp;

![Gambar 1. Jadwal implementasi (Gantt)](diagram/gantt.png){width=16.5cm}

## 4.2 Sumber estimasi dan pemilik

Estimasi PH diambil dari field **Estimate** pada issue GitHub. Owner diambil dari tabel WBS PRD (A1 backend/domain, A2 frontend pengguna, A3 admin/konten/QA/evaluasi), karena issue #3 sampai #34 belum memiliki assignee. Pemetaan A1/A2/A3 ke nama anggota belum tercantum di sumber mana pun. **Perlu dikonfirmasi.**

Rekonsiliasi angka issue dengan WBS:

- Issue retro "3 jam tim" dihitung 3 PH per siklus (1 PH per orang), sehingga 4 sesi = 12 PH bersama (WBS 1.1.2). Siklus 4 belum memiliki issue retro.
- Issue #7 (6 PH) mencakup resource unit/materi (WBS 1.6.1, 6 PH) **dan** relation manager soal; WBS menganggarkan resource soal terpisah (1.6.2, 8 PH) tanpa issue sendiri. IPD menghitung #7 = 6 + 8 PH.
- Issue #26 dan #33 belum memiliki estimasi ("perlu disepakati"). Dari WBS 1.6.5 (penulisan konten 20 PH) dikurangi #9 (6) dan #17 (8), #26 = **6 PH**. WBS 1.7.4 (evaluasi 8 PH) sudah habis untuk #32, sehingga #33 tidak punya anggaran tersendiri dan diambil dari buffer. **Perlu dikonfirmasi.**
- Issue #28 (12 PH) = WBS 1.7.1 unit/feature test (6) + 1.7.3 deployment VPS (6).
- Issue #31 memakai buffer 28 PH.

## 4.3 Siklus 1: Fondasi (24 Okt - 6 Nov 2026)

Tujuan: fondasi teknis dan data siap dipakai semua fitur; admin dapat mengisi konten; konten Unit 1 mulai ditulis.

| Urutan | Issue | Judul | PH | Owner | WBS | Status 1 Nov |
|--------|-------|-----------------------------------------------|--------|-----------------|------------|---------|
| 1 | #2 | Setup repository dan workflow tim | 4 | A3 (assignee GitHub: Faris0520) | 1.1.1 | Closed |
| 2 | #3 | Setup proyek Laravel dan dependensi | 6 | A1 | 1.2.1 | Open |
| 3 | #4 | Buat migration, model, relasi, dan seeder | 8 | A1 | 1.2.2 | Open |
| 4 | #6 | Buat layout dan komponen UI mobile-first | 8 | A2 | 1.2.4 | Open |
| 5 | #5 | Implementasi registrasi, login, logout, dan role | 6 | A1 | 1.2.3 | Open |
| 6 | #7 | Buat resource admin untuk unit dan pelajaran (termasuk relation manager soal) | 6 + 8 | A3 | 1.6.1 + 1.6.2 | Open |
| 7 | #8 | Buat resource admin untuk istilah IT | 4 | A3 | 1.6.3 | Open |
| 8 | #9 | Mulai menyusun konten pembelajaran | 6 | A3 | 1.6.5 (sebagian) | Open |
| 9 | #10 | Review dan retrospektif siklus 1 | 3 | Semua | 1.1.2 | Open |
| | | **Subtotal Siklus 1** | **59** | | | |

Urutan pengerjaan: #3 -> #4 (skema menjadi kontrak bersama, mengacu BSD) -> #5 dan #6 paralel -> #7 -> #8; #9 dapat dimulai setelah format soal di #4 disepakati. Status 1 November 2026: hanya #2 yang selesai, sehingga #3 dan #4 harus diselesaikan paling lambat Selasa 3 November agar #5, #6, #7 tidak tertahan.

## 4.4 Siklus 2: Alur Pembelajaran (7 - 20 Nov 2026)

Tujuan: satu pelajaran dapat dituntaskan end-to-end: peta belajar -> materi -> 4 tipe soal -> soal salah diulang -> ringkasan kelulusan -> materi berikutnya terbuka; terjemahan bertingkat aktif.

| Urutan | Issue | Judul | PH | Owner | WBS |
|--------|-------|----------------------------------------------------------|--------|-------|---------------|
| 1 | #14 | Implementasikan AnswerChecker (`AnswerChecker`) dan unit test | 8 | A1 | 1.3.4 |
| 2 | #11 | Buat peta belajar dan penguncian konten | 6 | A2 | 1.3.1 |
| 3 | #13 | Buat komponen UI empat tipe soal | 14 | A2 | 1.3.3 |
| 4 | #12 | Implementasikan LessonPlayer (`Lessons/Show`) | 10 | A2 | 1.3.2 |
| 5 | #16 | Buat LessonCompletionService (`LessonCompletionService`) | 6 | A1 | 1.3.6 |
| 6 | #15 | Implementasikan bantuan terjemahan bertingkat | 5 | A2 | 1.3.5 |
| 7 | #17 | Lanjutkan penulisan materi, soal, dan istilah (Unit 1-2) | 8 | A3 | 1.6.5 (sebagian) |
| 8 | #18 | Review dan retrospektif siklus 2 | 3 | Semua | 1.1.2 |
| | | **Subtotal Siklus 2** | **60** | | |

Urutan: #14 dan #11 paralel di awal; #13 (prototipe `ArrangeCode` dengan @dnd-kit diuji di ponsel 360 px sedini mungkin); #12 dirakit dengan stub `LessonCompletionService`; #16 menggantikan stub; #15 setelah #12/#13 stabil; #17 berjalan sepanjang siklus.

## 4.5 Siklus 3: Fitur Lengkap dan Deployment (21 Nov - 4 Des 2026)

Tujuan: seluruh fitur MVP selesai, konten lengkap, test service utama lulus, aplikasi live di VPS dengan HTTPS dan backup; feature freeze Jumat 4 Desember.

| Urutan | Issue | Judul | PH | Owner | WBS |
|--------|-------|-----------------------------------------------------|------------|-------|--------------|
| 1 | #20 | Implementasikan LeitnerService | 8 | A1 | 1.4.2 |
| 2 | #19 | Buat kamus global dan penyimpanan istilah pribadi | 6 | A2 | 1.4.1 |
| 3 | #22 | Implementasikan XpService dan level pengguna | 4 | A1 | 1.5.1 |
| 4 | #21 | Buat UI sesi review istilah | 6 | A2 | 1.4.3 |
| 5 | #23 | Implementasikan target harian dan streak | 6 | A1 | 1.5.2 |
| 6 | #24 | Implementasikan BadgeService dan delapan lencana | 6 | A1 | 1.5.3 |
| 7 | #25 | Buat dashboard progres dan profil learner | 8 | A2 | 1.5.4 |
| 8 | #26 | Lengkapi konten empat unit dan dua belas pelajaran | 6 (turunan WBS) | A3 | 1.6.5 (sisa) |
| 9 | #27 | Buat statistik ringkas admin (prioritas Low/Could) | 5 | A3 | 1.6.4 |
| 10 | #28 | Unit/feature test dan deployment VPS | 12 | A1 | 1.7.1 + 1.7.3 |
| 11 | #29 | Review dan retrospektif siklus 3 | 3 | Semua | 1.1.2 |
| | | **Subtotal Siklus 3** | **70** | | |

Urutan: #20 dan #22 lebih dulu (service murni, cepat diuji); #19 -> #21; #23 -> #24 -> #25; #26 berjalan paralel; #28 bagian deployment dimulai paling lambat awal minggu 6 (Sabtu 28 Nov) agar server siap sebelum freeze; #27 dikerjakan terakhir dan menjadi kandidat pertama untuk ditunda.

## 4.6 Siklus 4: Pengujian dan Evaluasi (5 - 18 Des 2026)

Tujuan: verifikasi FR-01 sampai FR-19, perbaikan bug tanpa fitur baru, evaluasi pengguna 7 hari, analisis, dokumentasi, rilis `v1.0.0`.

| Urutan | Issue | Judul | PH | Owner | WBS |
|--------|----------|----------------------------------------|-------------------|-------------------|--------|
| 1 | #30 | Jalankan black-box testing FR-01 sampai FR-19 | 8 | A3 | 1.7.2 |
| 2 | #31 | Perbaiki bug dan lakukan regression testing | dari buffer 28 | Semua (terutama A1, A2) | buffer |
| 3 | #32 | Jalankan evaluasi pengguna selama tujuh hari | 8 | A3 | 1.7.4 |
| 4 | #33 | Analisis hasil evaluasi dan susun laporan | belum diestimasi (dari buffer) | A3 (+ dukungan anggota lain) | 1.7.4 |
| 5 | #34 | Finalisasi dokumentasi dan panduan penggunaan | 4 | A3 | 1.1.3 |
| 6 | (tanpa issue) | Review dan retrospektif siklus 4 | 3 | Semua | 1.1.2 |
| | | **Subtotal Siklus 4 (di luar buffer)** | **23** | | |

**Total pekerjaan: 59 + 60 + 70 + 23 = 212 PH; buffer 28 PH; kapasitas 240 PH.** Usulan: buat issue "Review dan retrospektif siklus 4" agar backlog lengkap (**Usulan**, tidak mengubah GitHub dari dokumen ini).

# 5. Graf Dependensi dan Jalur Kritis

Dependensi diambil dari bagian "Dependensi" tiap issue. Dependensi melingkar #12 dan #16 (dikerjakan paralel dengan stub) dipecah menjadi #16 bergantung pada #12. Node merah adalah jalur kritis.

![Gambar 2. Graf dependensi issue #2 sampai #34](diagram/dependensi.png){height=20cm}

**Jalur kritis** (rantai dependensi terpanjang berdasarkan PH, total 107 PH ditambah 7 hari kalender observasi evaluasi):

#2 -> #3 -> #4 -> #13 -> #12 -> #16 -> #19 -> #21 -> #23 -> #24 -> #28 -> #29 -> #30 -> #31 -> #32 -> #33 -> #34

Implikasi:

- #4 (skema) dan #13 (UI soal, 14 PH, terbesar) menentukan kapan alur belajar bisa didemokan. Prototipe `ArrangeCode` dengan @dnd-kit perlu dimulai di akhir Siklus 1.
- #16 menjadi gerbang semua fitur gamifikasi dan kamus otomatis.
- #28 (deployment) adalah gerbang evaluasi pengguna; keterlambatan di sini langsung menggeser #32 yang durasinya tetap 7 hari + 2 hari tes.
- Jalur paralel konten (#9 -> #17 -> #26 -> #32) tidak kritis secara PH, tetapi menjadi kritis bila penulisan 96 soal terlambat (risiko R1).

# 6. Pembagian Peran dan Beban per Anggota

## 6.1 Peran

| Kode | Peran | Fokus | Nama anggota |
|------|-------------------|--------------------------------------------------------------|---------------|
| A1 | Backend dan domain logic | Setup, skema, auth, service domain (penilaian, kelulusan, Leitner, XP, streak, lencana), test service, deployment | Perlu dikonfirmasi |
| A2 | Frontend pengguna | Layout, peta belajar, LessonPlayer, 4 komponen soal, terjemahan, kamus, review, dashboard/profil | Perlu dikonfirmasi |
| A3 | Admin, konten, QA, evaluasi | Workflow repo, Filament, penulisan konten, statistik, black-box, evaluasi, dokumentasi | Perlu dikonfirmasi |

Anggota: Novindra Augustiar (F1E324002), M. Faris Daffarindra (F1E324003), Diky Bintang Pamungkas (F1E324025).

## 6.2 Total beban (verifikasi dari issue)

| Anggota | Issue | Total PH issue | WBS PRD | Selisih |
|-----------|-------------------------------------------------------------|-----------|------|---------------|
| A1 | #3 (6), #4 (8), #5 (6), #14 (8), #16 (6), #20 (8), #22 (4), #23 (6), #24 (6), #28 (12) | **70** | 70 | 0 |
| A2 | #6 (8), #11 (6), #12 (10), #13 (14), #15 (5), #19 (6), #21 (6), #25 (8) | **63** | 63 | 0 |
| A3 | #2 (4), #7 (6 + 8 resource soal), #8 (4), #9 (6), #17 (8), #26 (6), #27 (5), #30 (8), #32 (8), #34 (4), #33 (0) | **67** | 67 | 0 (setelah rekonsiliasi 4.2) |
| Bersama | #10, #18, #29 (3 + 3 + 3) + retro Siklus 4 (3, tanpa issue) | **12** | 12 | 0 |
| **Total** | | **212** | 212 | |

Dengan bagian retro 4 PH per orang, beban per orang menjadi A1 74, A2 67, A3 71 PH (sesuai PRD 8.4). Kapasitas per orang 80 PH (10 jam x 8 minggu); sisa per orang ditambah buffer bersama dipakai untuk #31 dan #33.

## 6.3 Beban per siklus dan usulan penyeimbangan

Kapasitas per orang per siklus 20 PH (termasuk 1 PH retro). Distribusi baseline menurut siklus issue:

| Anggota | Siklus 1 | Siklus 2 | Siklus 3 | Siklus 4 | Total |
|---------------|-----------------|-----------------|------------------|---------------------|-------------|
| A1 | 20 | 14 | **36** | 0 (+#31) | 70 |
| A2 | 8 | **35** | 20 | 0 (+#31) | 63 |
| A3 | **28** | 8 | 11 | 20 | 67 |

Ada tiga titik kelebihan beban (tebal). Usulan penyeimbangan (tidak mengubah total pekerjaan):

1. A2 memulai #11 (6 PH) dan spike `ArrangeCode` dari #13 (sekitar 6 PH) pada minggu 2 Siklus 1 setelah #4 dan #6 tersedia -> A2: 20 / 23 / 20.
2. A1 menarik #20 `LeitnerService` (hanya bergantung pada #4) ke Siklus 2 -> A1 Siklus 2: 22.
3. Bagian deployment #28 (provisioning VPS, Nginx, PHP-FPM, certbot, cron backup, sekitar 6 PH) dikerjakan A3 pada Siklus 2-3, A1 tetap memegang bagian test (6 PH) -> A1: 20 / 22 / 22; sekaligus memitigasi risiko "VPS belum siap".
4. Relation manager soal di #7 (8 PH) diselesaikan A3 pada awal Siklus 2 (soal baru dibutuhkan untuk #17) -> A3: 20 / 20 / 13 / 20.

Hasil usulan: A1 64, A2 63, A3 73, bersama 12 (total tetap 212). A1 dan A2 tetap memiliki kapasitas di Siklus 4 untuk #31. **Usulan, perlu disepakati pada review Siklus 1 (#10).**

# 7. Rencana Implementasi per Modul

Setiap modul mengikuti kontrak data dan route di BSD. Nama file dan class diambil dari issue; yang tidak disebut issue ditandai **Asumsi**.

## 7.1 Modul Fondasi (#3, #4, #5, #6)

| Langkah | Pekerjaan | File/class utama | Issue | Owner |
|---------|--------------------------------------------------|-------------------------------------------|-------|-------|
| 1 | Inisialisasi Laravel 12 + Inertia React (TypeScript `.tsx`), Ziggy, Filament 5 panel `admin` di `/admin`, Tailwind, @dnd-kit, axios | `composer.json`, `package.json`, `resources/views/app.blade.php`, `resources/js/app.tsx`, `vite.config.js`, `app/Providers/Filament/AdminPanelProvider.php` | #3 | A1 |
| 2 | Struktur folder `app/Services`, `app/Http/Requests`, `resources/js/{pages,components,layouts,types}`, `tests/{Unit,Feature}`; `phpunit.xml` SQLite in-memory; `APP_TIMEZONE=Asia/Jakarta` | `config/app.php`, `phpunit.xml` | #3 | A1 |
| 3 | 13 migration inti sesuai urutan BSD bagian 10 (+ 2 tabel usulan bila disetujui), model + relasi + cast JSON, factory | `database/migrations/*`, `app/Models/{User,Unit,Lesson,Question,LessonAttempt,AnswerAttempt,Term,UserTerm,ReviewSession,DailyActivity,Badge,UserBadge}.php` | #4 | A1 |
| 4 | Seeder `AdminSeeder` (env `ADMIN_EMAIL`/`ADMIN_PASSWORD`), `UnitSeeder` (4 unit dengan tingkat terjemahan), `BadgeSeeder` (8 lencana), `SampleContentSeeder` | `database/seeders/*` | #4 | A1 |
| 5 | Auth starter kit, middleware `learner` dan gate panel admin (`User::canAccessPanel()`), redirect sesuai role, throttle login | `app/Http/Middleware/EnsureLearner.php` (nama **Asumsi**), `app/Models/User.php`, `resources/js/pages/auth/{login,register}.tsx` | #5 | A1 |
| 6 | `AppLayout` + `BottomNav` 5 item, `GuestLayout`, komponen dasar (`Card`, `ProgressBar`, `Pill`, `CodeBlock`, tombol), shared props `auth.user` dan `reviewDue` lewat `HandleInertiaRequests` | `resources/js/layouts/*`, `resources/js/components/*`, `app/Http/Middleware/HandleInertiaRequests.php`, `pages/UiPreview.tsx` (local) | #6 | A2 |

Urutan: 1 -> 2 -> 3 -> 4 -> (5 dan 6 paralel).

DoD modul: `php artisan migrate:fresh --seed` berhasil di MySQL dan SQLite; `SchemaTest` dan `AuthTest` lulus (registrasi, email duplikat, password < 8 ditolak, learner 403 di `/admin`); `npm run build` tanpa error; layout diperiksa di lebar 360 px.

## 7.2 Modul Belajar (#11, #12, #13, #14, #15, #16)

| Langkah | Pekerjaan | File/class utama | Issue | Owner |
|---------|---------------------------------------------|------------------------------------------|-------|-------------|
| 1 | Penilai deterministik 4 tipe soal (normalisasi spasi/huruf untuk fill_blank sesuai payload BSD bagian 6) | `app/Services/AnswerChecker.php`, `tests/Unit/AnswerCheckerTest.php` | #14 | A1 |
| 2 | `ProgressService` (status materi, `canAccess`, `nextLesson`) dan halaman peta | `app/Services/ProgressService.php`, `LearnController`, `pages/Learn/Map.tsx`, `tests/Unit/ProgressServiceTest.php`, `tests/Feature/LearnTest.php` | #11 | A2 (service dapat dipasangkan dengan A1) |
| 3 | Empat komponen soal + `QuestionRenderer`; `ArrangeCode` dengan @dnd-kit (pointer + touch) dan fallback tombol naik/turun | `resources/js/components/Question/{MultipleChoice,ArrangeCode,FillBlank,FindBug,QuestionRenderer}.tsx` | #13 | A2 |
| 4 | LessonPlayer: tahap materi -> soal -> ringkasan; antrian ulangan sekali; route `lessons.show`, `lessons.start`, `attempts.answer`; `QuestionResource` tanpa `answer_key` | `LessonController`, `LessonAttemptController`, `App\Http\Resources\QuestionResource`, `pages/Lessons/Show.tsx`, `tests/Feature/LessonPlayerTest.php` | #12 | A2 |
| 5 | `LessonCompletionService::complete()` dalam `DB::transaction`, idempoten, `PASSING_THRESHOLD = 70`; route `attempts.complete` | `app/Services/LessonCompletionService.php`, `tests/Unit/LessonCompletionServiceTest.php` | #16 | A1 |
| 6 | Terjemahan bertingkat: `TranslationService`, komponen `Translation.tsx`, route `attempts.translation` (+ `translation_logs` bila disetujui) | `app/Services/TranslationService.php`, `components/Translation.tsx`, `tests/Unit/TranslationServiceTest.php`, `tests/Feature/TieredTranslationTest.php` | #15 | A2 |

Urutan: 1 dan 2 paralel -> 3 -> 4 (dengan stub completion) -> 5 -> 6.

DoD modul: learner baru menuntaskan Materi 1 Unit 1 di ponsel 360 px; 6/8 lulus, 5/8 tidak lulus; soal salah muncul ulang tepat sekali; materi terkunci lewat URL diarahkan ke `/learn`; props dan JSON tidak memuat `answer_key`; umpan balik jawaban < 1 detik (NFR); semua test modul lulus.

## 7.3 Modul Kamus dan Leitner (#19, #20, #21)

| Langkah | Pekerjaan | File/class utama | Issue | Owner |
|---------|--------------------------------------------------------|----------------------------------|---------|-------|
| 1 | `LeitnerService`: `add`, `due` (maks 10), `dueCount`, `recordAnswer`; `INTERVAL = [1, 2, 4, 7, 14]` | `app/Services/LeitnerService.php`, `tests/Unit/LeitnerServiceTest.php` | #20 | A1 |
| 2 | Hook ke `LessonCompletionService` (istilah materi lulus masuk kamus, sumber `lesson`) | `LessonCompletionService` | #16/#20 | A1 |
| 3 | Kamus global dan pribadi: cari dengan debounce 300 ms, tab "Semua"/"Kamus Saya", simpan/hapus manual | `DictionaryController`, `pages/Dictionary/Index.tsx`, `tests/Feature/DictionaryTest.php` | #19 | A2 |
| 4 | Sesi review: kartu balik, "Saya tahu"/"Belum hafal", progres x/10, route `review.start`/`review.answer`/`review.complete` (+ `review_answers` bila disetujui) | `ReviewController`, `pages/Review/Index.tsx`, `tests/Feature/ReviewSessionTest.php` | #21 | A2 |

Urutan: 1 -> 2 -> 3 -> 4. DoD: transisi kotak sesuai BR-09 teruji dengan waktu dibekukan (`Carbon::setTestNow` / `travelTo`); simpan dua kali tidak menduplikasi; istilah `lesson` tidak dapat dihapus (403); review +10 XP sekali; badge `reviewDue` di BottomNav akurat.

## 7.4 Modul Gamifikasi dan Dashboard (#22, #23, #24, #25)

| Langkah | Pekerjaan | File/class utama | Issue | Owner |
|---------|-------------------------------------------|-------------------------------------------------|-------|-------|
| 1 | XP dan level: 20 / +2 per benar / +10 sempurna / 5 lulus ulang / 10 review; `level = floor(xp/100) + 1` | `app/Services/XpService.php`, `tests/Unit/XpServiceTest.php` | #22 | A1 |
| 2 | Target harian (dihitung dari pelajaran lulus saja) dan streak WIB, `effectiveStreak()` | `app/Services/StreakService.php`, `tests/Unit/StreakServiceTest.php` | #23 | A1 |
| 3 | Delapan lencana tanpa duplikasi, `new_badges` di respons | `app/Services/BadgeService.php`, `tests/Unit/BadgeServiceTest.php` | #24 | A1 |
| 4 | Dashboard (progres, XP/level, streak + riwayat 7 hari, lencana, indikator bahasa BR-12) dan profil (nama, target harian, password) | `DashboardController`, `ProfileController`, `PasswordController`, `pages/Dashboard.tsx`, `pages/Profile/Edit.tsx`, `tests/Feature/{DashboardTest,ProfileTest}.php` | #25 | A2 |

Urutan: 1 -> 2 -> 3 -> 4. DoD: 8/8 pada lulus pertama memberi +46 XP; streak diuji lintas tengah malam WIB; lencana tidak diberikan dua kali; dashboard tanpa N+1 (diperiksa dengan query log/Debugbar lokal); tampilan 360 px.

## 7.5 Modul Admin dan Konten (#7, #8, #9, #17, #26, #27)

| Langkah | Pekerjaan | File/class utama | Issue | Owner |
|---------|-------------------------------------|--------------------------------------------------|--------|-------|
| 1 | `UnitResource`, `LessonResource` (reorderable, filter unit) | `app/Filament/Resources/UnitResource.php`, `LessonResource.php`, `tests/Feature/Filament/{UnitResourceTest,LessonResourceTest}.php` | #7 | A3 |
| 2 | `QuestionsRelationManager` dengan field `answer_key` dinamis per tipe (format BSD bagian 6) | `LessonResource/RelationManagers/QuestionsRelationManager.php` | #7 (WBS 1.6.2) | A3 |
| 3 | `TermResource` + `TermsRelationManager` (attach/detach) | `app/Filament/Resources/TermResource.php`, `tests/Feature/Filament/TermResourceTest.php` | #8 | A3 |
| 4 | Penulisan konten: 4 unit x 3 materi, 8 soal per materi (96 soal, 2 per tipe), istilah per materi | Data lewat panel admin; cadangan seeder konten (**Asumsi**: `database/seeders/ContentSeeder.php` agar konten dapat dipulihkan) | #9, #17, #26 | A3 |
| 5 | Widget `StatsSummary` dan `HardestLessons` | `app/Filament/Widgets/*`, `app/Services/AdminStatisticsService.php`, `tests/Unit/AdminStatisticsServiceTest.php` | #27 | A3 |

Urutan: 1 -> 2 -> 3 -> 4 (berkelanjutan sampai Siklus 3) -> 5. DoD: admin CRUD lengkap, learner ditolak; tiap soal diuji dengan menjawabnya di LessonPlayer; konten ditinjau anggota lain (ketepatan Python dan istilah); widget menampilkan angka yang cocok dengan query manual.

## 7.6 Modul Pengujian, Deployment, dan Evaluasi (#28, #30, #31, #32, #33, #34)

| Langkah | Pekerjaan | Artefak | Issue | Owner |
|---------|----------------------------------|---------------------------------------------|-------|--------------|
| 1 | Melengkapi 7 unit test service + feature test end-to-end; cakupan service >= 80% | `tests/Unit/*`, `tests/Feature/*` | #28 | A1 |
| 2 | Provisioning VPS, Nginx, PHP-FPM, MySQL, HTTPS, `deploy.sh`, backup + uji restore | `deploy.sh`, `docs/deployment/nginx.conf`, `docs/deployment/README.md` (**Asumsi** nama) | #28 | A1 (usulan: A3 untuk bagian server) |
| 3 | Black-box FR-01..FR-19 di produksi | `docs/testing/black-box.md` | #30 | A3 |
| 4 | Perbaikan bug + regression | Branch `fix/*`, test reproduksi | #31 | Semua |
| 5 | Evaluasi 7 hari dan ekspor anonim | `docs/evaluasi/*`, command `php artisan evaluation:export` (`app/Console/Commands/ExportEvaluation.php`, nama class **Asumsi**) | #32 | A3 (command oleh A1) |
| 6 | Analisis dan laporan | `docs/evaluasi/laporan.md`, `docs/evaluasi/analisis/` | #33 | A3 |
| 7 | README, panduan learner/admin, `docs/arsitektur.md`, tag `v1.0.0` | `README.md`, `docs/panduan/*`, `docs/arsitektur.md` | #34 | A3 |

Catatan: command `evaluation:export` disebut di #32 tetapi pekerjaan kodenya tidak dianggarkan di issue mana pun (perkiraan 2-3 PH dari buffer). **Perlu dikonfirmasi** siapa yang mengerjakan dan kapan (harus siap sebelum Hari 8 evaluasi).

# 8. Strategi Git dan Definition of Done

## 8.1 Sumber aturan

Aturan acuan adalah yang disepakati di issue #2 (closed). Di branch `main` sudah ada `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/`, `.github/pull_request_template.md`, dan `.github/workflows/` (`lint.yml`, `tests.yml`). Isi `CONTRIBUTING.md` di repo memakai konvensi berbeda dari #2 (`feat/<n>-desc`, `feat(scope): ...`, `Refs #n`, squash merge, DoD 5 butir), dan proteksi branch `main` belum aktif. Penyelarasan **menunggu keputusan Faris**; sementara IPD mengikuti issue #2.

| Aspek | Aturan (issue #2) | `CONTRIBUTING.md` di `main` |
|----------|------------------------------------------------------------|--------------------------------|
| Branch utama | `main` dilindungi: wajib PR + minimal 1 approval, tanpa push langsung | Sama (tidak bertentangan) |
| Nama branch | `feature/<nomor-issue>-<slug>`, `fix/<nomor-issue>-<slug>`, `docs/<nomor-issue>-<slug>` | `feat/<n>-desc` |
| Commit | Conventional Commits + nomor issue: `feat: tambah LeitnerService (#20)`; tipe `feat`, `fix`, `test`, `docs`, `chore`, `refactor` | `feat(scope): ...` |
| Merge | Tidak disebut | Squash merge (**Usulan** dipakai agar riwayat `main` satu commit per issue) |
| Template | `.github/ISSUE_TEMPLATE/feature.md`, `bug.md`, `.github/pull_request_template.md` | - |
| Label | `backend`, `frontend`, `feature`, `testing`, `content`, `documentation`, `deployment` (+ `bug` dari #29) | - |

## 8.2 Alur kerja per issue

1. Pindahkan kartu `Ready` -> `In Progress` (WIP maksimal 2 per orang); tetapkan assignee di GitHub.
2. `git switch -c feature/20-leitner-service` dari `main` terbaru.
3. Commit kecil dengan format Conventional Commits dan nomor issue.
4. Buka PR: ringkasan, `Closes #20`, cara uji, screenshot 360 px untuk UI, checklist DoD; kartu ke `Review`.
5. Reviewer (anggota lain) memeriksa kode, menjalankan `php artisan test` dan `npm run build` secara lokal.
6. Setelah 1 approval, merge ke `main`, hapus branch; kartu ke `Done`.
7. Migration yang sudah di-merge tidak diedit; perubahan skema memakai migration baru.

## 8.3 Definition of Done (dari issue)

Sebuah issue dianggap selesai bila keenam butir berikut terpenuhi:

1. Kriteria penerimaan issue terpenuhi.
2. Kode sudah melalui review anggota lain.
3. Unit test ditambahkan untuk service atau aturan bisnis yang relevan.
4. Tampilan diuji pada lebar layar 360 px jika issue berkaitan dengan UI.
5. Perubahan sudah di-merge ke branch utama.
6. Dokumentasi diperbarui jika diperlukan.

Tambahan IPD (**Usulan**): `php artisan test` dan `npm run build` lulus sebelum merge; tidak ada secret di diff; setelah feature freeze hanya PR berlabel `bug` yang disetujui yang boleh di-merge.

# 9. Rencana Pengujian

## 9.1 Lapisan pengujian

| Lapisan | Alat | Cakupan | Kapan | Penanggung jawab |
|------------|----------------------------|--------------------------------------------|--------------|---------------|
| Unit test | PHPUnit (`php artisan test`), SQLite in-memory, `travelTo()` untuk waktu | `AnswerChecker`, `LessonCompletionService`, `XpService`, `StreakService`, `LeitnerService`, `BadgeService`, `ProgressService` (wajib, #28), `TranslationService`, `AdminStatisticsService` | Bersamaan dengan issue service (DoD butir 3) | Pemilik issue |
| Feature test | `assertInertia()` untuk halaman, `assertJson()`/`assertStatus()` untuk endpoint axios, helper test Filament | `AuthTest`, `SchemaTest`, `LearnTest`, `LessonPlayerTest`, `TieredTranslationTest`, `DictionaryTest`, `ReviewSessionTest`, `DashboardTest`, `ProfileTest`, `Filament/*ResourceTest`, alur end-to-end | Bersamaan dengan issue fitur; dilengkapi di #28 | Pemilik issue |
| Uji UI manual | Ponsel Android 360 px + DevTools (360 x 800) | Tiap PR UI menyertakan screenshot 360 px | Saat review PR | Reviewer |
| Black-box | `docs/testing/black-box.md` (`TC-FRxx-nn`) | FR-01 sampai FR-19, peran Guest/Learner/Admin | Siklus 4, minggu 7 (#30) | A3 |
| Regression | `php artisan test` penuh + ulang TC terkait + alur end-to-end | Setelah tiap merge perbaikan | Siklus 4 (#31) | Pemilik perbaikan |
| NFR | Lihat 9.4 | NFR-01, 02, 03, 05, 07 | Minggu 6-7 | A3 (pengukuran), A1 (server) |

Target cakupan service >= 80% (`php artisan test --coverage` bila PCOV/Xdebug tersedia, #28).

## 9.2 Contoh feature test Inertia

```php
public function test_learning_map_for_new_learner(): void
{
    $this->seed([UnitSeeder::class, SampleContentSeeder::class]);
    $user = User::factory()->create(['role' => 'learner']);

    $this->actingAs($user)->get(route('learn'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('Learn/Map')
            ->has('units', 4)
            ->where('units.0.lessons.0.status', 'unlocked'));
}
```

## 9.3 Rencana black-box FR-01 sampai FR-19

Minimal 1 test case positif dan 1 negatif per FR, dijalankan di server produksi dengan satu ponsel Android 360 px dan satu browser desktop (#30).

| FR | Prioritas | Contoh kasus positif | Contoh kasus negatif |
|-------|-----------|----------------------------------------------|-------------------------------------------|
| FR-01 | M | Registrasi nama, email baru, password 8 karakter | Password < 8 atau email duplikat ditolak |
| FR-02 | M | Learner login -> `/learn`; admin -> `/admin` | Learner membuka `/admin` -> 403 |
| FR-03 | M | User baru: hanya materi 1 Unit 1 terbuka | Materi terkunci dibuka lewat URL -> kembali ke `/learn` |
| FR-04 | M | Materi, contoh kode, dan soal tampil | Respons soal tidak memuat `answer_key` |
| FR-05 | M | 4 tipe soal dinilai benar beserta penjelasan | Soal salah diulang tepat sekali; jawaban ketiga ditolak (422) |
| FR-06 | M | Unit 1 penuh, Unit 2-3 tombol "Lihat terjemahan", Unit 4 minimal | Unit 4 tidak menerima `content_translation`; pembukaan manual tercatat |
| FR-07 | M | 6/8 lulus, materi berikutnya terbuka | 5/8 tidak lulus, 0 XP, materi berikutnya tetap terkunci |
| FR-08 | M | Istilah materi masuk kamus saat lulus | Tidak lulus: istilah tidak ditambahkan |
| FR-09 | S | Cari istilah dan simpan manual | Simpan dua kali tidak menduplikasi; hapus istilah `lesson` ditolak |
| FR-10 | M | Sesi review maks 10 istilah jatuh tempo | Tidak ada jatuh tempo -> pesan kosong; jawaban ganda ditolak |
| FR-11 | M | Lulus pertama 8/8 -> +46 XP; level naik di 100 XP | Pengulangan lulus +5, tidak lulus 0 |
| FR-12 | M | Pelajaran lulus mencapai target harian -> streak +1 (review saja tidak menambah streak) | Melewatkan satu hari -> streak tampil 0 |
| FR-13 | S | Lencana `hello_world` setelah materi pertama lulus | Lencana tidak diberikan dua kali |
| FR-14 | M | Dashboard menampilkan progres, istilah, XP, streak, lencana, riwayat 7 hari | User baru: semua nilai nol tanpa error |
| FR-15 | M | Admin membuat unit/materi dan mengubah urutan | Urutan duplikat atau judul kosong ditolak |
| FR-16 | M | Admin membuat soal 4 tipe dengan kunci dan penjelasan EN/ID | Kunci jawaban tidak sesuai format tipe ditolak |
| FR-17 | M | Admin membuat istilah dan menautkannya ke materi | Istilah duplikat ditolak |
| FR-18 | C | Widget statistik menampilkan jumlah learner dan 5 materi tersulit | Materi < 3 percobaan tidak masuk daftar |
| FR-19 | C | Ubah nama dan password | Password lama salah ditolak |

Kriteria: semua FR Must (15 FR) lulus. FR Should dan Could yang gagal dicatat sebagai bug sesuai prioritas.

## 9.4 Pengujian NFR

| NFR | Target | Cara uji | Kondisi dicatat |
|--------|--------------------------|----------------------------------------------|------------------------|
| NFR-01 | Halaman learner dapat dipakai di lebar 360 px tanpa scroll horizontal | Ponsel Android 360 px + Chrome DevTools 360 x 800 untuk `/learn`, `/lessons/{id}`, `/dictionary`, `/review`, `/dashboard`, `/profile`, login, register | Model ponsel, versi browser |
| NFR-02 | Halaman termuat < 3 detik pada 4G; umpan balik jawaban < 1 detik | Chrome DevTools throttling "Fast 4G" (atau 4G nyata), cold load `/learn` dan `/lessons/{id}` 5 kali (median); waktu `POST attempts.answer` di tab Network | Throttling, lokasi server, waktu uji |
| NFR-03 | Password hash, CSRF, admin hanya role admin | Feature test + cek manual POST tanpa token -> 419 | - |
| NFR-04 | Data pribadi hanya nama dan email | Tinjau skema dan ekspor evaluasi (kode anonim) | - |
| NFR-05 | Backup otomatis dan HTTPS | `curl -I http://...` redirect ke HTTPS; cek file backup terbaru; uji restore | Tanggal uji restore |
| NFR-06 | Aturan bisnis di service + unit test | Daftar test di 9.1 lulus | - |
| NFR-07 | Dua versi terbaru Chrome, Firefox, Safari, Edge, Chrome Android | Smoke test alur end-to-end per browser | Versi browser; Safari bergantung perangkat Apple yang tersedia (**Perlu dikonfirmasi**) |

# 10. Rencana Deployment

## 10.1 Target lingkungan

| Item | Rencana | Status |
|-----------|------------------------------------------------------------------|-------------------------|
| Server | VPS Ubuntu LTS (#28) | Penyedia, spesifikasi, dan biaya **Perlu dikonfirmasi** |
| Web server | Nginx, root `public/`, `try_files $uri $uri/ /index.php?$query_string` | Rencana |
| PHP | PHP-FPM sesuai kebutuhan Laravel 12 (minimal 8.2), ekstensi `mbstring`, `pdo_mysql`, `intl`, `bcmath`, `xml`, `zip`, `gd`; versi sama dengan lokal | Rencana |
| Database | MySQL 8, user DB khusus dengan privilege hanya ke DB `chillcode` | Rencana |
| Aset | Node LTS hanya untuk `npm ci && npm run build` (Vite) | Rencana |
| Domain | Belum tercantum di sumber | **Perlu dikonfirmasi** |
| HTTPS | Let's Encrypt `certbot --nginx`, redirect HTTP -> HTTPS, perpanjangan otomatis | Rencana |
| Queue worker | Tidak diperlukan pada MVP (tidak ada job asinkron di issue); `QUEUE_CONNECTION=sync` | **Asumsi** |
| Scheduler | Cron backup database (10.4) | Rencana |
| Batas waktu | Hosting siap paling lambat Siklus 3 (PRD); target IPD: server dasar siap Jumat 27 Nov, aplikasi live Rabu 2 Des 2026 | Usulan |

## 10.2 Langkah provisioning (sekali)

1. Buat user non-root dengan sudo, aktifkan SSH key, nonaktifkan login password root, firewall `ufw` (22, 80, 443).
2. Instal Nginx, PHP-FPM + ekstensi, MySQL 8, Composer, Node LTS, Git, certbot.
3. Buat database `chillcode` dan user DB khusus (password disimpan di password manager tim, tidak di repo atau dokumen).
4. Clone repo ke `/var/www/chillcode` (**Asumsi** path), atur owner `www-data` untuk `storage/` dan `bootstrap/cache/`.
5. Buat `.env` produksi di server: `APP_ENV=production`, `APP_DEBUG=false`, `APP_TIMEZONE=Asia/Jakarta`, `APP_URL=https://<domain>`, kredensial DB, `ADMIN_EMAIL`/`ADMIN_PASSWORD`; jalankan `php artisan key:generate`.
6. Pasang konfigurasi Nginx dari `docs/deployment/nginx.conf`, uji `nginx -t`, reload.
7. Jalankan `certbot --nginx -d <domain>`; pastikan redirect HTTP -> HTTPS.
8. Deploy pertama dengan `deploy.sh`, lalu `php artisan db:seed --force` (admin, unit, lencana).
9. Pasang cron backup dan uji restore ke database uji.

Contoh blok server Nginx (domain dan versi PHP adalah placeholder):

```nginx
server {
    listen 80;
    server_name <domain>;
    root /var/www/chillcode/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php<versi>-fpm.sock;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

## 10.3 Skrip deploy (#28)

```bash
#!/usr/bin/env bash
set -euo pipefail
cd /var/www/chillcode
php artisan down
git pull --ff-only origin main
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan optimize
php artisan filament:optimize
sudo systemctl reload php<versi>-fpm
php artisan up
```

`php artisan down`/`up` adalah tambahan IPD (**Usulan**) agar pengguna tidak melihat error saat migrasi.

## 10.4 Backup

| Aspek | Rencana |
|------------|----------------------------------------------------------------------------------------|
| Perintah | `mysqldump --single-transaction chillcode` terkompresi gzip ke `/var/backups/chillcode/chillcode-YYYYMMDD.sql.gz` |
| Jadwal | Cron **mingguan** (NFR-05, issue #28): `0 2 * * 0` (Minggu 02:00 WIB). Sama dengan 2.1 |
| Kredensial | Dibaca dari file opsi MySQL dengan izin 600 milik user cron, tidak ditulis di crontab |
| Retensi | 4-8 salinan mingguan terakhir (**Usulan**, disepakati tim); salinan lebih lama dihapus otomatis (mis. `find ... -mtime +56 -delete`) |
| Uji restore | Minimal sekali sebelum go-live ke database uji (acceptance #28) |
| Salinan luar server | Tidak disebut di sumber; disarankan menyalin backup mingguan ke penyimpanan lain milik tim. **Perlu dikonfirmasi** |

## 10.5 Checklist go-live (target Rabu 2 Des 2026)

- [ ] `php artisan test` lulus di commit yang di-deploy; `npm run build` sukses.
- [ ] HTTPS valid, HTTP mengarah ke HTTPS.
- [ ] `APP_DEBUG=false`: error tidak menampilkan stack trace.
- [ ] `/learn` dan `/admin` dapat diakses; learner ditolak di `/admin`.
- [ ] Akun admin produksi dibuat dari env, password kuat, tidak dibagikan di chat atau repo.
- [ ] Seluruh konten 4 unit, 12 materi, 96 soal, istilah tersedia dan sudah ditinjau silang.
- [ ] Alur end-to-end di ponsel 360 px: registrasi -> materi 1 -> lulus -> XP/streak/lencana -> kamus -> review.
- [ ] Backup pertama tercipta dan restore diuji.
- [ ] `docs/deployment/` diperbarui.
- [ ] Smoke test FR Must selesai (Kamis-Jumat 3-4 Des) sebelum review #29.

## 10.6 Rollback

1. Masuk maintenance: `php artisan down`.
2. Kembali ke commit atau tag sebelumnya: `git checkout <tag-sebelumnya>`, lalu jalankan langkah build `deploy.sh` tanpa `git pull`.
3. Bila rilis berisi migration: jalankan `php artisan migrate:rollback --step=<n>` hanya bila migration memiliki `down()` yang aman; bila data berisiko, restore dari backup terbaru ke database lalu deploy ulang versi lama.
4. `php artisan optimize` dan reload PHP-FPM, `php artisan up`.
5. Catat insiden di issue `bug` dan di notulen siklus.

Pencegahan: beri tag setiap rilis yang di-deploy ke produksi (mis. `v0.3.0` pada akhir Siklus 3, **Usulan**); backup manual sebelum deploy yang berisi migration.

# 11. Rencana Evaluasi Pengguna

## 11.1 Desain

| Aspek | Rencana | Sumber |
|------------|----------------------------------------------------------------------|------------------|
| Peserta | 10-15 pemula Python sesuai persona (usia sekitar 16-25 tahun, belum atau < 3 bulan belajar coding); jumlah aktual dicatat | PRD 10, #32 |
| Pre-test | 15 soal pilihan ganda: bagian A 8 soal konsep Python, bagian B 7 soal istilah/kalimat dokumentasi | PRD 10 (#32 menyebut 15-20 soal) |
| Perlakuan | Memakai ChillCode 7 hari, anjuran minimal 1 pelajaran atau 1 sesi review per hari | #32 |
| Post-test | Soal setara dengan urutan berbeda | PRD 10 |
| Usability | SUS 10 item Likert 1-5 Bahasa Indonesia | #32 |
| Data penggunaan | `php artisan evaluation:export` -> CSV anonim (P01, P02, ...) di `storage/app/evaluation/`, tidak di-commit | #32 |
| Etika | Lembar persetujuan; data pribadi hanya nama dan email | #32, NFR-04 |

## 11.2 Jadwal usulan

| Tanggal (2026) | Kegiatan | Issue |
|--------------------------|----------------------------------------------------------------|---------|
| Sabtu 21 Nov - Jumat 4 Des | Rekrutmen peserta (mulai minggu 5), susun instrumen, uji coba instrumen ke 1-2 orang | #32 |
| Rabu 2 Des | Aplikasi live di produksi | #28 |
| Kamis-Jumat 3-4 Des | Smoke test FR Must; review siklus 3 dan feature freeze | #29 |
| Sabtu 5 Des (Hari 0) | Pre-test + onboarding (registrasi di produksi) | #32 |
| Minggu 6 - Sabtu 12 Des (Hari 1-7) | Penggunaan 7 hari; pengingat harian; black-box (#30) dan perbaikan bug (#31) berjalan paralel tanpa fitur baru | #30, #31, #32 |
| Minggu 13 Des (Hari 8) | Post-test + SUS; ekspor data penggunaan | #32 |
| Senin 14 - Kamis 17 Des | Analisis dan laporan | #33 |
| Jumat 18 Des | Finalisasi dokumentasi, tag `v1.0.0`, review dan retrospektif siklus 4 | #34 |

Alternatif bila peserta belum cukup atau server belum stabil: Hari 0 Senin 7 Des, Hari 8 Selasa 15 Des, analisis 15-17 Des (waktu analisis menyempit). **Perlu dikonfirmasi.**

Risiko jadwal: evaluasi berjalan bersamaan dengan black-box dan perbaikan bug. Aturan: deploy perbaikan selama Hari 1-7 hanya untuk bug Kritis/Tinggi, di luar jam pemakaian puncak, dan dicatat di log evaluasi.

## 11.3 Analisis (#33)

- Pre/post: rata-rata, median, gain per peserta, N-gain `(post - pre) / (maks - pre)`; paired t-test atau Wilcoxon bila tidak normal atau N kecil.
- Target PRD: rata-rata post-test bagian A dan B masing-masing naik >= 20% dibanding pre-test (G-01, G-02).
- SUS: item ganjil `skor - 1`, item genap `5 - skor`, jumlah x 2,5; target rata-rata >= 68 (G-03).
- Data penggunaan: materi lulus, akurasi percobaan pertama, frekuensi buka terjemahan per tingkat, sesi review, streak.
- Laporan menyebut keterbatasan: sampel kecil, 7 hari, tanpa kelompok kontrol; tidak mengklaim dampak yang belum terbukti.
- Perhitungan SUS dan N-gain diperiksa ulang anggota lain pada minimal 3 responden; skrip di `docs/evaluasi/analisis/`.

# 12. Manajemen Risiko

## 12.1 Daftar risiko

Skala: Kemungkinan (K) dan Dampak (D) 1 rendah - 3 tinggi; Skor = K x D.

| ID | Risiko | K | D | Skor | Pemicu/indikator | Mitigasi | Pemilik |
|-----|-------------------------|---|---|------|-----------------|-------------------------------------------|----------|
| R1 | Penulisan sekitar 96 soal lebih lama dari perkiraan | 3 | 3 | 9 | Akhir Siklus 2 < 48 soal (Unit 1-2) masuk admin | Mulai di Siklus 1 (#9); template per tipe; review silang; seeder konten sebagai cadangan; anggota lain membantu menulis soal saat beban turun | A3 |
| R2 | Drag-and-drop menyusun kode bermasalah di ponsel | 2 | 2 | 4 | Spike `ArrangeCode` gagal di ponsel 360 px | Prototipe @dnd-kit (sensor touch) di akhir Siklus 1/awal Siklus 2; fallback tombol naik/turun wajib ada (#13). PRD dan issue memakai @dnd-kit | A2 |
| R3 | Anggota berhalangan (ujian, sakit) | 2 | 3 | 6 | Kartu tidak bergerak > 3 hari | Buffer 28 PH; code review silang agar setiap modul dipahami 2 orang; kurangi fitur Could lebih dahulu | Semua |
| R4 | VPS belum siap pada minggu 6 | 2 | 3 | 6 | Server belum tersedia Jumat 27 Nov | Provisioning dimulai Siklus 2 (usulan 6.3); tentukan alternatif hosting PHP sejak awal; uji deploy ke server staging sedini mungkin | A1 (usulan A3) |
| R5 | Peserta evaluasi kurang dari target | 2 | 2 | 4 | < 10 pendaftar pada Jumat 4 Des | Rekrut mulai minggu 5 (21 Nov) dari lingkungan kampus/komunitas; jadwal alternatif Hari 0 = 7 Des; laporkan jumlah aktual | A3 |
| R6 | Latar belakang hanya bukti sekunder; sampel evaluasi kecil | 3 | 1 | 3 | Pertanyaan penguji tentang urgensi/generalisasi | Wawancara/observasi singkat; tulis keterbatasan; klaim proporsional (#33) | A3 |
| R7 | Materi/terjemahan kurang tepat | 2 | 3 | 6 | Temuan reviewer atau peserta | Tinjauan silang konten; uji coba setiap soal di LessonPlayer sebelum rilis | A3 + reviewer |
| R8 | Ketidakcocokan versi (PHP server di bawah kebutuhan Laravel 12/Filament 5, atau versi lokal dan server berbeda) | 2 | 2 | 4 | `composer install` gagal di server | Kunci versi di `composer.json` dan samakan PHP lokal dan server (bagian 3) | A1 |
| R9 | Evaluasi bertabrakan dengan perbaikan bug | 2 | 2 | 4 | Deploy saat peserta aktif menyebabkan error | Aturan deploy selama Hari 1-7 (11.2); backup sebelum deploy | A1 |
| R10 | Status awal terlambat: per 1 Nov hanya #2 selesai | 3 | 2 | 6 | #3/#4 belum di-merge Selasa 3 Nov | Prioritaskan #3 dan #4; A2 dan A3 menyiapkan UI statis dan draf konten paralel | A1 |

R1-R7 berasal dari PRD bagian 11. R8-R10 adalah tambahan IPD (**Usulan**).

## 12.2 Aturan buffer dan pemangkasan ruang lingkup

- Buffer 28 PH dipakai untuk #31 (perbaikan bug dan regression), #33 (analisis; belum diestimasi), command `evaluation:export`, dan retro Siklus 4 bila belum dihitung.
- Bila sisa buffer < 10 PH sebelum Siklus 4 atau sebuah issue Must terancam terlambat, tunda dalam urutan: (1) FR-18 statistik admin (#27, Could, Priority Low), (2) FR-19 ubah nama/password di profil (Could, bagian #25), (3) Vitest opsional, (4) polesan animasi UI. FR Should (FR-09 simpan manual, FR-13 lencana) hanya ditunda dengan persetujuan tim pada review siklus.
- Fitur yang ditunda dicatat sebagai rekomendasi lanjutan di laporan #33.

# 13. Kriteria Selesai dan Penerimaan MVP

## 13.1 Definition of Done per issue

Mengikuti 6 butir DoD issue (8.3).

## 13.2 Kriteria penerimaan per milestone

| Milestone | Tanggal | Kriteria penerimaan |
|---------------|---------|----------------------------------------------------------------------------|
| M1 Fondasi | Jumat 6 Nov | #3-#8 merge; registrasi/login/role berfungsi; admin CRUD unit, materi, soal, istilah; `migrate:fresh --seed` sukses; draf konten Unit 1 dimulai |
| M2 Alur belajar | Jumat 20 Nov | Learner menuntaskan satu materi end-to-end di ponsel 360 px; 4 tipe soal dinilai server; ulang soal salah sekali; terjemahan bertingkat; materi berikutnya terbuka; Unit 1-2 berisi konten |
| M3 Fitur lengkap dan deployment | Jumat 4 Des | Kamus, Leitner, XP/level, streak, lencana, dashboard selesai; 12 materi dan sekitar 96 soal; unit test service wajib lulus; aplikasi live dengan HTTPS dan backup; feature freeze |
| M4 Pengujian dan evaluasi | Jumat 18 Des | Laporan black-box; bug Kritis tertutup; evaluasi 7 hari selesai; laporan analisis; dokumentasi lengkap; tag `v1.0.0` |

## 13.3 Kriteria penerimaan MVP (G-05)

MVP diterima bila:

1. Seluruh FR prioritas Must (FR-01 sampai FR-08, FR-10 sampai FR-12, FR-14 sampai FR-17) lulus black-box positif dan negatif.
2. Unit test service wajib (#28) dan feature test alur utama lulus; aturan bisnis di service class (NFR-06).
3. Aplikasi tersedia di server dengan HTTPS dan backup otomatis yang restore-nya sudah diuji (NFR-05).
4. Halaman learner dapat dipakai pada 360 px (NFR-01); target performa NFR-02 diukur dan kondisinya dicatat.
5. Konten 4 unit, 12 materi, 8 soal per materi tersedia dan sudah ditinjau silang.
6. Tidak ada bug Kritis terbuka (alur belajar terhenti, data rusak, akses role salah).
7. Dokumentasi #34 tersedia: anggota yang tidak menulis README berhasil memasang dari nol.

Target hasil evaluasi (G-01 sampai G-03: kenaikan >= 20% dan SUS >= 68) diukur dan dilaporkan apa adanya; tidak tercapainya target bukan syarat penolakan MVP, tetapi wajib dibahas (**Asumsi** interpretasi; **Perlu dikonfirmasi** dengan dosen).

# 14. Asumsi dan Hal yang Perlu Dikonfirmasi

| No | Topik | Kondisi di sumber | Asumsi/usulan IPD | Status |
|----|-------------------------------------|--------------------------------|-------------------|--------------|
| 1 | Pemetaan A1/A2/A3 ke nama anggota | PRD hanya memakai kode; issue #3-#34 tanpa assignee | Tetapkan di review Siklus 1 dan isi assignee di GitHub | Perlu dikonfirmasi |
| 2 | Estimasi #26 | "Perlu disepakati" | 6 PH (turunan WBS 1.6.5) | Perlu dikonfirmasi |
| 3 | Estimasi #33 dan command `evaluation:export` | Belum diestimasi / tidak dianggarkan | Diambil dari buffer | Perlu dikonfirmasi |
| 4 | Resource soal (WBS 1.6.2, 8 PH) | Tidak ada issue terpisah; tercakup di #7 | Dihitung di #7 | Asumsi |
| 5 | Retro Siklus 4 | Tidak ada issue | Buat issue baru (oleh tim) | Perlu dikonfirmasi |
| 6 | Versi Laravel/Filament/PHP | Laravel 12; PHP sesuai kebutuhan Laravel 12 (min. 8.2); Filament 5.x | PHP server = lokal | Final (keputusan Faris); Filament belum terpasang |
| 7 | Starter kit dan bahasa frontend | Repo memakai starter kit React resmi (TypeScript, 68 file `.tsx`) | `.tsx`/`.ts` | Final (keputusan Faris) |
| 8 | CONTRIBUTING dan `.github/` | File ada di `main` tetapi konvensinya berbeda dari #2; proteksi `main` belum aktif | Ikuti #2 sementara | Menunggu keputusan Faris |
| 9 | Frekuensi backup | NFR-05 dan #28: mingguan | Mingguan, retensi 4-8 salinan (usulan) | Final (keputusan Faris) |
| 10 | Penyedia VPS, domain, biaya | Tidak tercantum | Ubuntu LTS (#28) | Perlu dikonfirmasi |
| 11 | Queue worker | Tidak ada job asinkron di issue | `QUEUE_CONNECTION=sync`, tanpa Supervisor | Asumsi |
| 12 | Jumlah soal pre/post-test | PRD 15 soal (8 + 7); #32 15-20 soal | 15 soal | Perlu dikonfirmasi |
| 13 | Tanggal evaluasi | Tidak ditetapkan di sumber | Hari 0 Sabtu 5 Des, Hari 8 Minggu 13 Des | Usulan |
| 14 | Library drag-and-drop | PRD dan #13: @dnd-kit | @dnd-kit | Final |
| 15 | Penamaan route | PRD dan issue: `/learn`, `/lessons/{lesson}`, `/dictionary` | Mengikuti issue (BSD 9) | Final |
| 16 | Penyeimbangan beban (6.3) | Baseline WBS menumpuk di Siklus 2-3 | Usulan rebalance | Perlu disepakati |
| 17 | Ketidaksesuaian skema yang dicatat BSD bagian 14 (jatuh tempo Leitner = besok dan Word Collector = 20 sudah final; tabel usulan `review_answers` dan `translation_logs`, dll.) | Lihat BSD | Diselesaikan sebelum #4 di-merge | Perlu dikonfirmasi |
| 18 | Interpretasi kriteria penerimaan MVP terhadap target evaluasi | PRD G-01..G-05 | Lihat 13.3 | Perlu dikonfirmasi |

# Lampiran A. Kode Mermaid Graf Dependensi

```mermaid
flowchart TB
    subgraph S1["Siklus 1 (24 Okt - 6 Nov)"]
        I2["#2 Repo & workflow"]
        I3["#3 Setup Laravel"]
        I4["#4 Migration & seeder"]
        I5["#5 Auth & role"]
        I6["#6 Layout UI"]
        I7["#7 Admin unit/materi/soal"]
        I8["#8 Admin istilah"]
        I9["#9 Konten awal"]
        I10["#10 Retro S1"]
    end
    subgraph S2["Siklus 2 (7 - 20 Nov)"]
        I11["#11 Peta belajar"]
        I12["#12 LessonPlayer"]
        I13["#13 UI 4 tipe soal"]
        I14["#14 AnswerChecker"]
        I15["#15 Terjemahan"]
        I16["#16 LessonCompletion"]
        I17["#17 Konten U1-2"]
        I18["#18 Retro S2"]
    end
    subgraph S3["Siklus 3 (21 Nov - 4 Des)"]
        I19["#19 Kamus"]
        I20["#20 LeitnerService"]
        I21["#21 UI review"]
        I22["#22 XpService"]
        I23["#23 Streak"]
        I24["#24 BadgeService"]
        I25["#25 Dashboard/profil"]
        I26["#26 Konten lengkap"]
        I27["#27 Statistik admin"]
        I28["#28 Test & deploy VPS"]
        I29["#29 Retro S3"]
    end
    subgraph S4["Siklus 4 (5 - 18 Des)"]
        I30["#30 Black-box"]
        I31["#31 Bug fix & regresi"]
        I32["#32 Evaluasi 7 hari"]
        I33["#33 Analisis"]
        I34["#34 Dokumentasi"]
    end
    I2 --> I3 --> I4 --> I5
    I3 --> I6
    I4 --> I7
    I5 --> I7 --> I8
    I4 --> I9
    I4 --> I11
    I5 --> I11
    I6 --> I11
    I4 --> I13
    I6 --> I13
    I4 --> I14
    I11 --> I12
    I13 --> I12
    I14 --> I12
    I12 --> I15
    I13 --> I15
    I7 --> I15
    I11 --> I16
    I12 --> I16
    I14 --> I16
    I9 --> I17
    I8 --> I17
    I4 --> I20
    I16 --> I19
    I20 --> I19
    I8 --> I19
    I19 --> I21
    I20 --> I21
    I16 --> I22
    I21 --> I22
    I16 --> I23
    I21 --> I23
    I19 --> I24
    I22 --> I24
    I23 --> I24
    I24 --> I25
    I11 --> I25
    I17 --> I26
    I15 --> I26
    I16 --> I27
    I23 --> I27
    I14 --> I28
    I24 --> I28
    I20 --> I28
    I28 --> I29 --> I30 --> I31 --> I32 --> I33 --> I34
    I26 --> I32
    I28 --> I32
    I30 --> I34
    I9 -.-> I10
    I17 -.-> I18
    I27 -.-> I29
    classDef kritis fill:#ffd6d6,stroke:#c0392b,stroke-width:2px
    class I2,I3,I4,I13,I12,I16,I19,I21,I23,I24,I28,I29,I30,I31,I32,I33,I34 kritis
```

# Lampiran B. Kode Mermaid Gantt

```mermaid
gantt
    title Jadwal Implementasi ChillCode (mulai Sabtu 24 Okt 2026)
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Siklus 1 Fondasi
    #2-#5 Repo, setup, skema, auth        :s1a, 2026-10-24, 10d
    #6 Layout UI                           :s1b, 2026-10-27, 8d
    #7-#8 Admin Filament                   :s1c, 2026-10-30, 8d
    #9 Konten awal                         :s1d, 2026-10-31, 7d
    #10 Review & retro S1                  :milestone, m1, 2026-11-06, 0d
    section Siklus 2 Alur belajar
    #11-#13 Peta, LessonPlayer, 4 soal     :s2a, 2026-11-07, 14d
    #14 #16 AnswerChecker, Completion     :s2b, 2026-11-07, 12d
    #15 Terjemahan bertingkat              :s2c, 2026-11-14, 6d
    #17 Konten Unit 1-2                    :s2d, 2026-11-07, 14d
    #18 Review & retro S2                  :milestone, m2, 2026-11-20, 0d
    section Siklus 3 Fitur & deploy
    #19-#21 Kamus & Leitner                :s3a, 2026-11-21, 10d
    #22-#25 Gamifikasi & dashboard         :s3b, 2026-11-21, 14d
    #26-#27 Konten lengkap & statistik     :s3c, 2026-11-21, 14d
    #28 Test & deploy VPS                  :s3d, 2026-11-26, 9d
    Feature freeze (#29)                   :milestone, m3, 2026-12-04, 0d
    section Siklus 4 Uji & evaluasi
    #30 Black-box FR-01..FR-19             :s4a, 2026-12-05, 6d
    #31 Bug fix & regresi (buffer)         :s4b, 2026-12-05, 13d
    #32 Evaluasi pengguna (Hari 0-8)       :s4c, 2026-12-05, 9d
    #33 Analisis                           :s4d, 2026-12-14, 4d
    #34 Dokumentasi & rilis v1.0.0         :s4e, 2026-12-15, 4d
    Review akhir S4                        :milestone, m4, 2026-12-18, 0d
```
