# ChillCode

https://chillcode.web.id

**Learn to Code, One Step at a Time**

![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Inertia.js](https://img.shields.io/badge/Inertia.js-v2-9553E9?style=flat-square&logo=inertia&logoColor=white)
![Filament](https://img.shields.io/badge/Filament-5-FDAE4B?style=flat-square&logo=laravel&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)

**ChillCode** adalah aplikasi web *mobile-first* untuk membantu pemula mempelajari dasar-dasar pemrograman **Python** sekaligus menguasai **bahasa Inggris teknis** dalam sesi belajar singkat (5–10 menit). Aplikasi ini menggabungkan microlearning interaktif, bantuan terjemahan bertingkat, kamus istilah IT berbasis *spaced repetition* (sistem Leitner), gamifikasi, serta panel admin untuk pengelolaan kurikulum.

---

## Fitur Utama

### 1. Peta Belajar & Microlearning Interaktif (`/learn`, `/lessons/{lesson}`)
- Materi disusun bertahap dalam 4 unit kurikulum Python dasar.
- Mendukung 4 tipe soal interaktif:
  - **Multiple Choice** (`multiple_choice`): pilihan ganda konsep dan output kode.
  - **Arrange Code** (`arrange_code`): menyusun potongan baris kode secara *drag-and-drop* (`@dnd-kit`).
  - **Fill in the Blank** (`fill_blank`): melengkapi sintaks kode yang rumpang.
  - **Find the Bug** (`find_bug`): menemukan kesalahan pada potongan kode.

### 2. Dual Learning: Coding + Technical English
- Instruksi soal disajikan dalam bahasa Inggris dengan bantuan terjemahan bahasa Indonesia yang berkurang secara bertahap seiring naiknya unit:
  - **Full** (Unit 1): terjemahan penuh tersedia langsung.
  - **Partial** (Unit 2–3): terjemahan muncul saat diminta oleh pengguna.
  - **Minimal** (Unit 4): bantuan terbatas pada istilah kunci.

### 3. Kamus Istilah IT & Spaced Repetition (`/dictionary`, `/review`)
- Pengguna dapat menyimpan istilah pemrograman (seperti *variable*, *loop*, *function*, *debugging*) ke kamus pribadi.
- Sesi pengulangan menggunakan algoritma **Leitner** (`LeitnerService`) sehingga istilah yang masih sering salah akan muncul lebih sering hingga dikuasai.

### 4. Gamifikasi, Progres & Efek Suara (`/dashboard`, `/profile`)
- Perolehan **XP & Level** (`XpService`), **Streak Harian** (`StreakService`), dan **Lencana/Badges** (`BadgeService`).
- Dashboard menampilkan ringkasan progres belajar, aktivitas harian, dan pencapaian pengguna.
- Dilengkapi efek suara interaktif (*micro-SFX*) untuk umpan balik kuis, penyelesaian pelajaran, dan pembukaan lencana dengan kontrol *mute/unmute*.

### 5. Panel Admin Kurikulum (`/admin`)
- Dibangun dengan **Filament 5** (lokalisasi bahasa Indonesia) untuk mengelola:
  - **Kurikulum**: Unit (`UnitResource`), Pelajaran & Soal (`LessonResource`), dan Istilah IT (`TermResource`).
  - **Pembelajar**: Pemantauan data dan progres pembelajar (`LearnerResource`).
  - **Analitik**: Widget ringkasan statistik, grafik aktivitas belajar, status percobaan, performa per unit, pelajaran tersulit, dan riwayat percobaan terbaru.

---

## Kurikulum Bawaan

Data awal (*seeder*) menyediakan 4 unit pembelajaran Python:

| Unit | Judul | Cakupan Materi | Level Terjemahan |
| :---: | :--- | :--- | :---: |
| 1 | Pengenalan Python | Program pertama, `print`, dan variabel | `Full` |
| 2 | Tipe Data dan Operator | Angka, teks, dan operator dasar | `Partial` |
| 3 | Percabangan dan Perulangan | `if`, `for`, dan `while` | `Partial` |
| 4 | Fungsi dan List | `def`, parameter, dan `list` | `Minimal` |

---

## Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| **Backend** | PHP `^8.2`, Laravel `^12.0`, Inertia.js Laravel `^2.0`, Ziggy `^2.4` |
| **Frontend** | React `^19.0`, TypeScript `^5.7`, Inertia.js React `^2.0`, Vite `^6.0` |
| **UI & Interaksi** | Tailwind CSS `^4.0`, Radix UI, Headless UI, Lucide React, `@dnd-kit` |
| **Admin Panel** | Filament `^5.0` |
| **Database** | SQLite (default lokal) / MySQL |
| **Testing & Kualitas** | PHPUnit `^11.5`, Laravel Pint, ESLint, Prettier |

---

## Prasyarat

Pastikan perangkat Anda sudah terpasang:
- **PHP** >= 8.2 (beserta ekstensi standar Laravel & `pdo_sqlite` / `pdo_mysql`)
- **Composer**
- **Node.js** >= 20 dan **npm**

---

## Instalasi & Menjalankan Secara Lokal

1. **Clone repositori**
   ```bash
   git clone https://github.com/Faris0520/chillcode.git
   cd chillcode
   ```

2. **Install dependensi backend dan frontend**
   ```bash
   composer install
   npm install
   ```

3. **Salin dan atur file `.env`**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

   Buka file `.env` dan **wajib isi kredensial admin** sebelum menjalankan *seeder*:
   ```env
   ADMIN_EMAIL=admin@chillcode.test
   ADMIN_PASSWORD=password123
   ```

   > Secara default aplikasi menggunakan `DB_CONNECTION=sqlite`. Jika file database belum ada, buat terlebih dahulu:
   > ```bash
   > # macOS / Linux
   > touch database/database.sqlite
   >
   > # Windows PowerShell
   > New-Item -Path database/database.sqlite -ItemType File -Force
   > ```
   > Jika menggunakan MySQL, sesuaikan `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `.env`.

4. **Jalankan migrasi dan seeder**
   ```bash
   php artisan migrate --seed
   ```
   Perintah ini akan menjalankan `AdminSeeder`, `UnitSeeder`, `BadgeSeeder`, dan `ContentSeeder` (Unit 1–4).

5. **Jalankan server pengembangan**
   ```bash
   composer run dev
   ```
   Perintah di atas menjalankan `php artisan serve`, `php artisan queue:listen`, dan `npm run dev` secara bersamaan.

   Atau jalankan secara terpisah di dua terminal:
   ```bash
   php artisan serve
   npm run dev
   ```

### Akses Aplikasi
- **Aplikasi Pembelajar**: `http://127.0.0.1:8000`
- **Panel Admin (Filament)**: `http://127.0.0.1:8000/admin` (login menggunakan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` dari `.env`)

---

## Pengujian & Kualitas Kode

### Menjalankan Test (PHPUnit)
```bash
php artisan test --compact
```
Atau jalankan file/filter tertentu:
```bash
vendor/bin/phpunit tests/Unit/LeitnerServiceTest.php
```

### Formatter & Linter
```bash
# Format kode PHP (Laravel Pint)
vendor/bin/pint --dirty

# Lint & format frontend (ESLint & Prettier)
npm run lint
npm run format

# Build aset produksi
npm run build
```

---

## Struktur Proyek

```text
chillcode/
├── app/
│   ├── Enums/              # Enum domain (LessonStatus, QuestionType, TranslationLevel, UserRole, dll.)
│   ├── Filament/           # Resource, Page, dan Widget untuk Panel Admin (/admin)
│   ├── Http/Controllers/   # Controller Inertia (Dashboard, Learn, Lesson, Dictionary, Review, Profile)
│   ├── Models/             # Model Eloquent (Unit, Lesson, Question, Term, Badge, UserTerm, dll.)
│   └── Services/           # Logika bisnis (AnswerChecker, LeitnerService, XpService, StreakService, dll.)
├── database/
│   ├── migrations/         # Skema database
│   └── seeders/            # AdminSeeder, UnitSeeder, BadgeSeeder, ContentSeeder (Unit 1–4)
├── docs/                   # Dokumen perancangan (PRD, BSD, IPD, ERD, panduan)
├── resources/
│   └── js/pages/           # Halaman React + Inertia (Dashboard, Learn, Lessons, Dictionary, Review, Profile)
├── routes/                 # Definisi rute web, auth, dan settings
└── tests/                  # Feature tests & Unit tests (PHPUnit)
```

---

## Dokumentasi Pendukung

- [Product Requirements Document (PRD)](docs/PRD.md)
- [Business System Design (BSD)](docs/BSD.md)
- [Implementation Plan Document (IPD)](docs/IPD.md)
- [Panduan Proyek](docs/PANDUAN.md)
- [Entity Relationship Diagram (ERD)](docs/ERD.png)
- [Design Guidelines](DESIGN.md)

---

## Kontribusi

Proyek ini dikembangkan oleh **Tim ChillCode (Kelompok 7)**. Sebelum membuat branch atau Pull Request, silakan baca panduan lengkap pada [CONTRIBUTING.md](CONTRIBUTING.md) yang mencakup aturan penamaan branch, format commit konvensional, alur review PR, dan *Definition of Done*.

---

## Lisensi

Proyek ini menggunakan lisensi [MIT](https://opensource.org/licenses/MIT).
