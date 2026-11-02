---
title: "Backend Schema Documentation (BSD) ChillCode"
subtitle: "Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis"
author: "Kelompok 7, Informatika Universitas Jambi: Novindra Augustiar (F1E324002), M. Faris Daffarindra (F1E324003), Diky Bintang Pamungkas (F1E324025)"
date: "1 November 2026"
lang: id-ID
---

# Identitas Dokumen

| Atribut | Nilai |
|------------|-----------------------------------------------------------------------------------------|
| Nama dokumen | Backend Schema Documentation (BSD) ChillCode |
| Versi | 1.0 |
| Tanggal | 1 November 2026 |
| Penulis | Tim Kelompok 7 (Novindra Augustiar, M. Faris Daffarindra, Diky Bintang Pamungkas) |
| Produk | ChillCode, domain chillcode.web.id |
| Repositori | GitHub `Faris0520/chillcode` (backlog issue #2 sampai #34) |
| Acuan | Proposal UTS RPL Kelompok 7, `docs/PRD.md` (versi file saat ini), issue GitHub #2 sampai #34 (dibaca 1 November 2026), dokumen IPD ChillCode v1.0 |
| Status | Baseline implementasi. Bila ada perbedaan, spesifikasi teknis di issue GitHub dipakai untuk nama class, route, tabel, dan kolom; perbedaan dengan proposal/PRD dicatat di Bagian 14. |

Penanda yang dipakai di dokumen ini:

- **Asumsi**: keputusan yang diambil penulis dokumen karena sumber tidak menyebutkannya. Boleh diubah tim.
- **Perlu dikonfirmasi**: ada perbedaan antarsumber atau keputusan yang belum disepakati tim.
- **Usulan**: tambahan skema yang belum ada di issue GitHub, diusulkan agar suatu kebutuhan dapat dipenuhi.

# 1. Tujuan dan Ruang Lingkup

## 1.1 Tujuan

Dokumen ini menjadi acuan tunggal skema database dan kontrak backend ChillCode: tabel, kolom, relasi, indeks, format payload soal, aturan bisnis yang mengubah data, service yang menerapkannya, serta route dan kontrak aksi antara React (Inertia) dan Laravel. Dokumen dipakai saat mengerjakan issue #4 (migration), #5, #11 sampai #16, #19 sampai #25, #27, dan #28.

## 1.2 Ruang lingkup

Termasuk:

- Skema MySQL untuk akun, konten (unit, materi, soal, istilah), percobaan dan jawaban, kamus pribadi dan Leitner, sesi review, aktivitas harian, lencana, serta log terjemahan.
- Service domain di `app/Services` dan route di `routes/web.php`.
- Panel admin Filament di `/admin` sejauh menyangkut data.
- Seeder konten, keamanan data, pengujian, backup.

Tidak termasuk (sesuai batasan MVP): REST API publik (`routes/api.php` tidak dipakai), code runner Python, OAuth/login sosial, pembayaran, reset password via email, verifikasi email, notifikasi, leaderboard, streak freeze.

## 1.3 Ringkasan MVP yang dilayani skema

- Registrasi, login, logout; dua role tersimpan (`learner`, `admin`), ditambah Guest yang belum login.
- Satu jalur Python dasar: 4 unit x 3 pelajaran = 12 materi, dibuka berurutan; tiap pelajaran 5-10 menit dengan sekitar 8 soal (total sekitar 96 soal).
- Empat tipe soal: `multiple_choice`, `arrange_code`, `fill_blank`, `find_bug`.
- Terjemahan bertingkat per unit: Unit 1 `full`, Unit 2-3 `partial` (tombol "Lihat terjemahan"), Unit 4 `minimal`; pembukaan manual dicatat.
- Kamus global sekitar 40 istilah, kamus pribadi, review Leitner 5 kotak (interval 1, 2, 4, 7, 14 hari).
- XP, level, target harian, streak, 8 lencana; dashboard dan profil; statistik ringkas admin.

# 2. Gambaran Arsitektur Backend

## 2.1 Gaya arsitektur

ChillCode adalah *layered monolith* Laravel dengan pola MVC dan service layer:

| Lapisan | Isi | Lokasi |
|-------------|-------------------------------------------------------|----------------------------------|
| Presentasi pengguna | Halaman React via Inertia.js (Vite, TypeScript `.tsx`/`.ts`, Tailwind CSS, Ziggy, @dnd-kit); props Inertia diberi `interface`/`type` di `resources/js/types` | `resources/js/pages`, `resources/js/components`, `resources/js/layouts`, `resources/js/types` |
| Presentasi admin | Filament 5 (`filament/filament:^5.0`, kompatibel Laravel 12; syarat PHP 8.2+, Laravel 11.28+, Tailwind 4.1+) panel `admin` di `/admin` (Livewire hanya dependensi internal Filament) | `app/Filament/Resources`, `app/Filament/Widgets` |
| HTTP | Route, middleware, FormRequest, Policy, Controller, API Resource (untuk bentuk JSON soal) | `routes/web.php`, `app/Http/*`, `app/Policies` |
| Domain | Service class berisi aturan bisnis (penilaian, kelulusan, XP, streak, Leitner, lencana, progres, terjemahan, statistik) | `app/Services` |
| Data | Model Eloquent, enum, migration, seeder | `app/Models`, `app/Enums`, `database/*` |
| Penyimpanan | MySQL 8 (produksi), SQLite in-memory (test) | VPS |

Aturan: controller tipis. Controller memvalidasi input (FormRequest), mengotorisasi (Policy/middleware), memanggil service, lalu mengembalikan `Inertia::render()` atau `response()->json()`. Aturan bisnis tidak ditulis di controller, komponen React, atau resource Filament (standar kode tim).

![Gambar 1. Arsitektur backend ChillCode](diagram/arsitektur.png){height=17cm}

## 2.2 Daftar service

| Service (`App\Services`) | Tanggung jawab | Method utama (dari issue) | Issue |
|----------------|---------------------------------------|---------------------------------------------|-------|
| `AnswerChecker` | Menilai jawaban 4 tipe soal secara deterministik | `check(Question, array $answer): CheckResult` | #14 |
| `LessonCompletionService` | Menutup percobaan: akurasi, lulus, lalu memanggil XP, streak, Leitner, lencana dalam satu transaksi; idempoten | `complete(LessonAttempt): CompletionResult`, `calculateAccuracy()`, konstanta `PASSING_THRESHOLD = 70` | #16 |
| `XpService` | XP materi dan review, level | `calculateForLesson()`, `forLessonCompletion()`, `forReview()`, `award()`, `level()` | #22 |
| `StreakService` | Aktivitas harian WIB, target harian, streak | `recordActivity()`, `effectiveStreak()`, `todayActivity()`, `history()` | #23 |
| `LeitnerService` | Kamus pribadi dan jadwal review 5 kotak | `add()`, `due()`, `dueCount()`, `recordAnswer()`, konstanta `INTERVAL`, `MAX_PER_SESSION = 10` | #20 |
| `BadgeService` | Evaluasi dan pemberian 8 lencana tanpa duplikasi | `evaluate()`, `award()`, konstanta `STREAK_ON_FIRE = 3`, `STREAK_WEEK = 7`, `TERM_COLLECTOR = 20`, `XP_TARGET = 500` | #24 |
| `ProgressService` | Status materi (terkunci, terbuka, lulus), hak akses, materi berikutnya | `lessonStatus()`, `canAccess()`, `nextLesson()` | #11 |
| `TranslationService` | Tingkat terjemahan per materi, penyorotan istilah kunci | `levelFor()`, `highlightTerms()` | #15 |
| `AdminStatisticsService` | Ringkasan penggunaan dan 5 materi tersulit untuk widget admin | `summary()`, `hardestLessons(int $limit = 5)` | #27 |

DTO pendukung: `CheckResult` (`is_correct`, `explanation`, `correctAnswer`) dan `CompletionResult` (`accuracy`, `passed`, `xp`, `newBadges`, `nextLesson`). Enum: `App\Enums\LessonStatus` (`locked`, `unlocked`, `passed`).

## 2.3 Alur request

Ada dua jenis interaksi dari React (konvensi aksi pada issue #3, #12, #21):

1. **Kunjungan halaman dan form (Inertia).** Navigasi `<Link>`/`router.get()` dan form `useForm()`/`router.post|patch|put|delete()`. Kunjungan pertama mengembalikan HTML berisi `data-page`; kunjungan berikutnya mengirim header `X-Inertia` dan menerima JSON halaman (komponen + props). Aksi form diakhiri redirect + flash (`success`/`error`). Validasi gagal mengembalikan error per field lewat session (bukan 422 mentah).
2. **Aksi sesi interaktif (axios JSON).** Mulai percobaan, kirim jawaban, selesai pelajaran, buka terjemahan, kartu review. Request `POST` ke route di `routes/web.php` (session + CSRF via cookie `XSRF-TOKEN` yang otomatis dibaca axios), respons `application/json`. Error validasi dikembalikan 422 JSON standar Laravel (`message`, `errors`).

Urutan pemrosesan satu request:

```text
Browser -> Nginx (HTTPS) -> PHP-FPM -> Laravel
  -> middleware grup web (cookie, session, CSRF, HandleInertiaRequests)
  -> auth (Guest diarahkan ke /login) -> learner (admin diarahkan ke /admin)
  -> route model binding (404 bila record tidak ada)
  -> FormRequest (422) -> Policy (403)
  -> Controller -> Service (DB::transaction bila menulis banyak tabel) -> Eloquent -> MySQL
  -> Inertia::render(...) atau response()->json(...)
```

Shared props `HandleInertiaRequests::share()` (issue #3): `auth.user` (`id`, `name`, `role`, `xp`, `level`, `current_streak`), `reviewDue` (jumlah istilah jatuh tempo, *lazy*), `flash` (`success`, `error`).

![Gambar 2. Urutan menjawab soal dan menyelesaikan pelajaran](diagram/alur-selesai.png){width=16cm}

# 3. Konvensi

## 3.1 Penamaan

| Objek | Konvensi | Contoh |
|---------|-----------------------------------------------------------|-----------------------------------|
| Tabel | snake_case, jamak, berbahasa Inggris mengikuti pluralisasi Laravel (keputusan Faris, 2 Nov 2026; pemetaan nama lama di `RENAME_MAPPING.md`). Pivot memakai bentuk tunggal urut abjad: `lesson_term` | `lessons`, `questions`, `terms`, `user_terms` |
| Model | PascalCase tunggal; set `$table` bila nama tabel tidak standar | `LessonAttempt` (`$table = 'lesson_attempts'`), `DailyActivity` (`$table = 'daily_activities'`) |
| Kolom | snake_case; FK `<tabel_tunggal>_id`; boolean berupa kata sifat/kata kerja (`passed`, `is_correct`, `mastered`, `is_retry`) | `lesson_attempt_id`, `next_review_at` |
| Nilai enum | huruf kecil snake_case | `full`, `multiple_choice`, `lesson` |
| Route | URI, nama route, dan parameter route berbahasa Inggris (`{lesson}`, `{attempt}`, `{session}`, `{term}`) | `/dictionary` bernama `dictionary` |
| Service | `App\Services\<Nama>` | `LeitnerService` |

## 3.2 Timestamps dan soft delete

- Semua tabel domain memakai `created_at` dan `updated_at` (`$table->timestamps()`), kecuali pivot `lesson_term` (tanpa timestamps) dan tabel log yang hanya memakai `created_at`.
- Kolom waktu proses (`started_at`, `completed_at`, `earned_at`, `last_reviewed_at`) diisi eksplisit oleh service.
- **Soft delete tidak dipakai** pada MVP (tidak disebut di issue). Integritas data histori dijaga dengan FK `restrict` (Bagian 4.2). **Asumsi.**

## 3.3 Zona waktu dan tanggal

- `APP_TIMEZONE=Asia/Jakarta` (issue #3). Laravel menulis `timestamp`/`datetime` dalam zona aplikasi (WIB). **Asumsi**: koneksi MySQL memakai opsi `timezone` `+07:00` di `config/database.php` agar `NOW()` di MySQL konsisten.
- Kolom bertipe `date` yang bermakna "hari kalender WIB": `daily_activities.date`, `users.last_streak_date`, `user_terms.next_review_at`. Nilainya dihitung dengan `now('Asia/Jakarta')->toDateString()` atau `now('Asia/Jakarta')->startOfDay()`, bukan 24 jam bergulir.
- Test memakai `Carbon::setTestNow()` untuk kasus batas tengah malam (23:59 dan 00:01 WIB; 23:30 UTC sama dengan 06:30 WIB hari berikutnya).

## 3.4 Tipe data

| Kebutuhan | Tipe MySQL | Migration Laravel |
|--------------------|------------------------------------------|--------------------------------------|
| Primary key | `BIGINT UNSIGNED AUTO_INCREMENT` | `$table->id()` |
| Foreign key | `BIGINT UNSIGNED` + constraint | `$table->foreignId('x_id')->constrained()` |
| Teks pendek | `VARCHAR(n)` | `string('kolom', n)` |
| Konten Markdown | `LONGTEXT` | `longText()` |
| Penghitung | `INT UNSIGNED` / `TINYINT UNSIGNED` | `unsignedInteger()` / `unsignedTinyInteger()` |
| Persentase | `DECIMAL(5,2)` | `decimal('accuracy', 5, 2)` |
| Pilihan tetap | `ENUM` di MySQL (di SQLite menjadi `VARCHAR` + `CHECK`) | `enum('kolom', [...])` |
| Payload soal/jawaban | `JSON` (SQLite: `TEXT`) | `json()` + cast `array` |
| Boolean | `TINYINT(1)` | `boolean()` |

Charset `utf8mb4`, collation `utf8mb4_unicode_ci` (bawaan Laravel). Pencarian kamus case-insensitive memanfaatkan collation `_ci` di MySQL; di SQLite, `LIKE` sudah case-insensitive untuk huruf ASCII.

# 4. ERD

## 4.1 Diagram

Diagram berikut dirender dari kode mermaid di Lampiran B. Tabel bertanda **Usulan** (`review_answers`, `translation_logs`, kolom `mastered_at`) belum ada di issue #4.

![Gambar 3. ERD ChillCode](diagram/erd.png){width=16.5cm}

## 4.2 Tabel relasi

| No | Relasi | Kardinalitas | FK (tabel.kolom) | On delete | Relasi Eloquent |
|-----|--------------------|----------------|-------------------------|------------------|------------------------|
| R1 | units - lessons | 1 : N | `lessons.unit_id` -> `units.id` | RESTRICT (hapus unit bermateri ditolak, issue #7) | `Unit hasMany Lesson` |
| R2 | lessons - questions | 1 : N | `questions.lesson_id` -> `lessons.id` | CASCADE | `Lesson hasMany Question` |
| R3 | lessons - terms | M : N via `lesson_term` | `lesson_term.lesson_id`, `lesson_term.term_id` | CASCADE (kedua sisi) | `Lesson belongsToMany Term` |
| R4 | users - lesson_attempts | 1 : N | `lesson_attempts.user_id` -> `users.id` | CASCADE | `User hasMany LessonAttempt` |
| R5 | lessons - lesson_attempts | 1 : N | `lesson_attempts.lesson_id` -> `lessons.id` | RESTRICT (histori dijaga) | `LessonAttempt belongsTo Lesson` |
| R6 | lesson_attempts - answer_attempts | 1 : N | `answer_attempts.lesson_attempt_id` | CASCADE | `LessonAttempt hasMany AnswerAttempt` |
| R7 | questions - answer_attempts | 1 : N | `answer_attempts.question_id` | RESTRICT (soal yang sudah dijawab tidak dapat dihapus) | `AnswerAttempt belongsTo Question` |
| R8 | users - user_terms | 1 : N | `user_terms.user_id` | CASCADE | `User hasMany UserTerm` |
| R9 | terms - user_terms | 1 : N | `user_terms.term_id` | CASCADE | `UserTerm belongsTo Term` |
| R10 | users - review_sessions | 1 : N | `review_sessions.user_id` | CASCADE | `User hasMany ReviewSession` |
| R11 | review_sessions - review_answers (Usulan) | 1 : N (maks 10) | `review_answers.review_session_id` | CASCADE | `ReviewSession hasMany ReviewAnswer` |
| R12 | user_terms - review_answers (Usulan) | 1 : N | `review_answers.user_term_id` | CASCADE | `ReviewAnswer belongsTo UserTerm` |
| R13 | users - daily_activities | 1 : N (maks 1 per tanggal) | `daily_activities.user_id` | CASCADE | `User hasMany DailyActivity` |
| R14 | users - badges | M : N via `user_badges` | `user_badges.user_id`, `user_badges.badge_id` | CASCADE (kedua sisi) | `User belongsToMany Badge` (`withPivot('earned_at')`) |
| R15 | lesson_attempts - translation_logs (Usulan) | 1 : N | `translation_logs.lesson_attempt_id` | CASCADE | `LessonAttempt hasMany TranslationLog` |
| R16 | questions - translation_logs (Usulan) | 0..1 : N | `translation_logs.question_id` (nullable) | SET NULL | `TranslationLog belongsTo Question` |
| R17 | terms - translation_logs (Usulan) | 0..1 : N | `translation_logs.term_id` (nullable) | SET NULL | `TranslationLog belongsTo Term` |

Pilihan `on delete` di atas adalah **Asumsi** (issue #4 tidak menyebutkannya), kecuali R1 yang diturunkan dari issue #7. Menghapus user (tidak ada fitur hapus akun di MVP) akan membersihkan seluruh data turunan user.

# 5. Kamus Data per Tabel

Kolom "Key/Indeks": PK = primary key, FK = foreign key, UK = unique, IDX = indeks biasa. "Null": Ya/Tidak. Semua tabel memakai engine InnoDB.

## 5.1 users

Model `User` (`implements FilamentUser`; `isAdmin()`, `isLearner()`, `canAccessPanel()`). Kolom tambahan ditulis di migration bawaan `0001_01_01_000000_create_users_table` sebelum migrasi pertama dijalankan, atau di migration terpisah `add_gamification_to_users_table` bila tabel sudah ada.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|-----------------|-------|-----------|------------|----------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| name | VARCHAR(255) | Tidak | - | | Nama tampilan. Validasi `required, string, max:100` (#5) |
| email | VARCHAR(255) | Tidak | - | UK | Email login, unik |
| email_verified_at | TIMESTAMP | Ya | NULL | | Bawaan Laravel, tidak dipakai (verifikasi email di luar cakupan) |
| password | VARCHAR(255) | Tidak | - | | Hash bcrypt (cast `hashed`), tidak pernah dikirim ke klien |
| role | ENUM('learner','admin') | Tidak | 'learner' | IDX | Registrasi publik selalu `learner`; admin hanya dari `AdminSeeder` |
| xp | INT UNSIGNED | Tidak | 0 | | Total XP |
| level | INT UNSIGNED | Tidak | 1 | | `floor(xp/100)+1`, disimpan ulang oleh `XpService::award()` |
| current_streak | INT UNSIGNED | Tidak | 0 | | Streak tersimpan; tampilan memakai `StreakService::effectiveStreak()` |
| longest_streak | INT UNSIGNED | Tidak | 0 | | Streak terpanjang |
| last_streak_date | DATE | Ya | NULL | | Tanggal WIB terakhir target harian tercapai |
| daily_goal | TINYINT UNSIGNED | Tidak | 1 | | Target harian, 1-5 pelajaran lulus (ubah lewat profil) |
| remember_token | VARCHAR(100) | Ya | NULL | | Bawaan Laravel ("ingat saya") |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | `created_at` ditampilkan sebagai tanggal bergabung |

## 5.2 units

Model `Unit`; `hasMany(Lesson)`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|----------------------|-------|-----------------|------------|---------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| title | VARCHAR(150) | Tidak | - | | Judul unit (#7: max 150) |
| description | TEXT | Ya | NULL | | |
| position | INT UNSIGNED | Tidak | - | UK | Urutan global unit (1-4) |
| translation_level | ENUM('full','partial','minimal') | Tidak | tanpa default (wajib diisi) | | Seeder: Unit 1 `full`, Unit 2-3 `partial`, Unit 4 `minimal` |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.3 lessons

Model `Lesson` (pelajaran); `belongsTo(Unit)`, `hasMany(Question)`, `belongsToMany(Term, 'lesson_term')`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------|-------|-----------|-------------------|---------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| unit_id | BIGINT UNSIGNED | Tidak | - | FK -> units.id (RESTRICT); UK(unit_id, position) | |
| title | VARCHAR(255) | Tidak | - | | Panjang: **Asumsi** |
| content | LONGTEXT | Tidak | - | | Materi Markdown berbahasa Inggris (150-300 kata), dirender `Str::markdown($content, ['html_input' => 'strip'])` |
| content_translation | LONGTEXT | Ya | NULL | | Terjemahan Indonesia; tidak dikirim ke klien bila tingkat `minimal` |
| code_example | TEXT | Ya | NULL | | Contoh Python 3, maks sekitar 15 baris |
| position | INT UNSIGNED | Tidak | - | bagian UK(unit_id, position) | Urutan dalam unit (1-3); urutan global = (`units.position`, `lessons.position`) |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.4 questions

Model `Question`; cast `options`, `answer_key` -> `array`. Format JSON per tipe dijelaskan di Bagian 6.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------------------|-------|-----------|--------------------|----------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| lesson_id | BIGINT UNSIGNED | Tidak | - | FK -> lessons.id (CASCADE); IDX(lesson_id, position) | |
| type | ENUM('multiple_choice','arrange_code','fill_blank','find_bug') | Tidak | - | | |
| question | TEXT | Tidak | - | | Teks soal (Inggris). Untuk `fill_blank` memuat penanda `___` |
| question_translation | TEXT | Ya | NULL | | |
| options | JSON | Ya | NULL | | Opsi atau baris kode; NULL untuk `fill_blank` |
| answer_key | JSON | Tidak | - | | **Tidak pernah dikirim ke browser** |
| explanation | TEXT | Tidak | - | | Ditampilkan setelah menjawab (benar maupun salah) |
| explanation_translation | TEXT | Ya | NULL | | |
| position | INT UNSIGNED | Tidak | - | bagian IDX | Urutan dalam materi |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.5 lesson_attempts

Model `LessonAttempt` (`$table = 'lesson_attempts'`). Status lulus materi diturunkan dari tabel ini (`passed = true`); **tidak ada tabel progres terpisah**.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------|-------|-----------|---------------------------|--------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); IDX(user_id, lesson_id, passed) | |
| lesson_id | BIGINT UNSIGNED | Tidak | - | FK -> lessons.id (RESTRICT); IDX(lesson_id, completed_at) | |
| attempt_number | INT UNSIGNED | Tidak | - | UK(user_id, lesson_id, attempt_number) (disarankan) | Jumlah percobaan user di materi + 1 |
| total_questions | INT UNSIGNED | Tidak | - | | Jumlah soal materi saat percobaan dibuat |
| correct_count | INT UNSIGNED | Tidak | 0 | | Benar pada putaran pertama (`is_retry = false`) |
| accuracy | DECIMAL(5,2) | Ya | NULL | | 0.00-100.00; NULL selama belum selesai |
| passed | BOOLEAN | Ya | NULL | | NULL = belum selesai; `true` bila akurasi >= 70 |
| xp_earned | INT UNSIGNED | Tidak | 0 | | Diisi `XpService::forLessonCompletion()` |
| translation_open_count | INT UNSIGNED | Tidak | 0 | | Penghitung pembukaan terjemahan manual (#15) |
| started_at | TIMESTAMP | Tidak | - | | |
| completed_at | TIMESTAMP | Ya | NULL | | NULL = percobaan ditinggalkan/berjalan, tidak dihitung |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.6 answer_attempts

Model `AnswerAttempt`; cast `answer` -> `array`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|-----------|-------|-----------|-----------------------|----------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| lesson_attempt_id | BIGINT UNSIGNED | Tidak | - | FK -> lesson_attempts.id (CASCADE) | |
| question_id | BIGINT UNSIGNED | Tidak | - | FK -> questions.id (RESTRICT) | Harus milik materi percobaan (divalidasi `AnswerQuestionRequest`) |
| answer | JSON | Tidak | - | | Payload jawaban learner (Bagian 6) |
| is_correct | BOOLEAN | Tidak | - | | Hasil `AnswerChecker` |
| is_retry | BOOLEAN | Tidak | false | UK(lesson_attempt_id, question_id, is_retry) (disarankan) | Ditentukan server: `true` bila soal sudah pernah dijawab di percobaan ini. Unik ini membatasi maksimal 2 jawaban per soal; jawaban ketiga ditolak 422 |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.7 terms

Model `Term`; `belongsToMany(Lesson, 'lesson_term')`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|-----------------|---------------|-------|-----------|------------------|--------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| term | VARCHAR(100) | Tidak | - | UK | Istilah Inggris, contoh `variable` |
| slug | VARCHAR(120) | Tidak | - | UK | Otomatis dari `term`; panjang: **Asumsi** |
| meaning | VARCHAR(255) | Tidak | - | IDX (disarankan, pencarian) | Arti Indonesia |
| definition | TEXT | Tidak | - | | Definisi Inggris |
| example | TEXT | Ya | NULL | | Boleh berisi kode |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.8 lesson_term (pivot)

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|------------|---------------|-------|---------|-------------------------------------------|------------------|
| lesson_id | BIGINT UNSIGNED | Tidak | - | PK gabungan; FK -> lessons.id (CASCADE) | |
| term_id | BIGINT UNSIGNED | Tidak | - | PK gabungan; FK -> terms.id (CASCADE); IDX(term_id) | 3-4 istilah per materi |

## 5.9 user_terms

Model `UserTerm`; cast `next_review_at` -> `date`. Satu baris per pasangan user-istilah (kamus pribadi + status Leitner).

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|----------------|-------|-----------|----------------------------|-------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); UK(user_id, term_id); IDX(user_id, mastered, next_review_at) | |
| term_id | BIGINT UNSIGNED | Tidak | - | FK -> terms.id (CASCADE) | |
| box | TINYINT UNSIGNED | Tidak | 1 | | Kotak Leitner 1-5 |
| mastered | BOOLEAN | Tidak | false | | `true` setelah benar di kotak 5; keluar dari jadwal |
| source | ENUM('manual','lesson') | Tidak | - | | `manual` dari kamus, `lesson` dari materi lulus. Hanya `manual` yang boleh dihapus learner |
| next_review_at | DATE | Tidak | - | | Tanggal WIB jatuh tempo (lihat Bagian 8.5 dan 14) |
| last_reviewed_at | DATETIME | Ya | NULL | | Diisi `recordAnswer()` |
| mastered_at | TIMESTAMP | Ya | NULL | | **Usulan**: waktu istilah dikuasai (PRD menyebut "waktu dikuasai"; issue #4 hanya punya `mastered`) |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | `created_at` = waktu masuk kamus pribadi |

## 5.10 review_sessions

Model `App\Models\ReviewSession`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|------------------|----------------|-------|-----------|---------------------------|-----------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); IDX(user_id, completed_at) | |
| total_terms | TINYINT UNSIGNED | Tidak | - | | 1-10 kartu |
| correct_count | TINYINT UNSIGNED | Tidak | 0 | | Diisi saat selesai |
| xp_earned | INT UNSIGNED | Tidak | 0 | | +10 sekali saat selesai |
| started_at | TIMESTAMP | Tidak | - | | |
| completed_at | TIMESTAMP | Ya | NULL | | Penanda idempotensi `review.complete` |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.11 review_answers (Usulan)

Model `ReviewAnswer`. **Usulan** agar aturan issue #21 ("item harus termasuk sesi dan belum dijawab di sesi ini, 422 bila ganda") dan ringkasan `moved_up` dapat diverifikasi di server. Baris dibuat saat `review.start` (satu per kartu, `is_correct = NULL`), lalu diisi saat `review.answer`. Alternatif tanpa tabel baru: kolom JSON `user_term_ids` di `review_sessions` (lebih sederhana, kurang terlacak). **Perlu dikonfirmasi.**

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------|-------|-----------|-----------------------------------|--------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| review_session_id | BIGINT UNSIGNED | Tidak | - | FK -> review_sessions.id (CASCADE); UK(review_session_id, user_term_id) | |
| user_term_id | BIGINT UNSIGNED | Tidak | - | FK -> user_terms.id (CASCADE) | |
| is_correct | BOOLEAN | Ya | NULL | | NULL = belum dijawab |
| box_before | TINYINT UNSIGNED | Tidak | - | | Kotak saat kartu diambil |
| box_after | TINYINT UNSIGNED | Ya | NULL | | Kotak setelah dijawab |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | `updated_at` = waktu menjawab |

## 5.12 daily_activities

Model `DailyActivity` (`$table = 'daily_activities'`); cast `date` -> `date`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|------------|-------|-----------|---------------------|---------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); UK(user_id, date) | |
| date | DATE | Tidak | - | bagian UK; IDX(date) | Tanggal kalender WIB (`activity_date` di PRD) |
| lessons_passed | INT UNSIGNED | Tidak | 0 | | Jumlah pelajaran **lulus** hari itu (termasuk lulus ulang); percobaan tidak lulus tidak dihitung (keputusan Faris, #23) |
| reviews_completed | INT UNSIGNED | Tidak | 0 | | Jumlah sesi review selesai hari itu |
| xp_earned | INT UNSIGNED | Tidak | 0 | | XP hari itu (ditambah `XpService::award()`) |
| goal_reached | BOOLEAN | Tidak | false | | `lessons_passed >= users.daily_goal`; `reviews_completed` tidak dihitung |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.13 badges

Model `Badge`. Diisi `BadgeSeeder` (8 baris, `code` tetap).

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|--------------|--------------|-------|-----------|------------|---------------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| code | VARCHAR(50) | Tidak | - | UK | `hello_world`, `perfect_run`, `on_fire`, `week_warrior`, `unit_clear`, `pythonista`, `word_collector`, `xp_500` |
| name | VARCHAR(100) | Tidak | - | | |
| description | VARCHAR(255) | Tidak | - | | Syarat, ditampilkan di profil |
| icon | VARCHAR(255) | Ya | NULL | | Nama ikon/path aset |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.14 user_badges

Model `UserBadge` (pivot `User belongsToMany Badge`).

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|------------------|----------------|-------|------------|-------------------------------|----------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); UK(user_id, badge_id) | |
| badge_id | BIGINT UNSIGNED | Tidak | - | FK -> badges.id (CASCADE) | |
| earned_at | TIMESTAMP | Tidak | - | | Waktu lencana diberikan |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.15 translation_logs (Usulan)

Model `TranslationLog`. Issue #15 hanya menambah penghitung `lesson_attempts.translation_open_count`. Penghitung itu cukup untuk evaluasi per percobaan, tetapi **tidak cukup** untuk BR-12 ("rasio soal dijawab tanpa membuka terjemahan"), karena tidak diketahui soal mana yang dibuka terjemahannya. Tabel ini **diusulkan** sebagai log pembukaan terjemahan manual; penghitung tetap dipertahankan agar kompatibel dengan issue #15 dan #32. **Perlu dikonfirmasi.**

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|-------------------|-------|----------------|---------------------------|--------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| lesson_attempt_id | BIGINT UNSIGNED | Tidak | - | FK -> lesson_attempts.id (CASCADE); IDX(lesson_attempt_id, question_id) | |
| context | ENUM('lesson','question','explanation','term') | Tidak | - | | Sesuai prop `context` komponen `Translation.tsx`; `term` = popover tingkat minimal |
| question_id | BIGINT UNSIGNED | Ya | NULL | FK -> questions.id (SET NULL) | Diisi untuk konteks `question`/`explanation` |
| term_id | BIGINT UNSIGNED | Ya | NULL | FK -> terms.id (SET NULL) | Diisi untuk konteks `term` |
| created_at | TIMESTAMP | Tidak | CURRENT_TIMESTAMP | | Tanpa `updated_at` (log append-only) |

Pembukaan sebelum percobaan dimulai (tahap materi) tetap dikirim sebagai angka `translation_open_count` pada `POST lessons.start` (issue #15) dan dicatat sebagai baris `context = lesson` sejumlah angka itu. **Asumsi.**

## 5.16 Tabel bawaan Laravel yang dipakai

| Tabel | Dipakai untuk | Kolom utama | Catatan |
|----------------|-------------------|---------------------------------------|------------------------------|
| password_reset_tokens | Bawaan migration users | `email` (PK), `token`, `created_at` | Tetap dibuat; fitur reset via email di luar cakupan MVP |
| sessions | `SESSION_DRIVER=database` (default Laravel 11+) | `id` (PK, VARCHAR), `user_id` (IDX, NULL), `ip_address` VARCHAR(45) NULL, `user_agent` TEXT NULL, `payload` LONGTEXT, `last_activity` INT (IDX) | Menyimpan IP dan user agent; lihat Bagian 11.5 |
| cache, cache_locks | `CACHE_STORE=database` (default) | `key` (PK), `value`, `expiration`; `owner` | Dipakai rate limiter login; boleh diganti `file` |
| jobs, job_batches, failed_jobs | Bawaan; tidak ada job antrean di MVP | standar Laravel | **Asumsi**: `QUEUE_CONNECTION=sync` tanpa worker; tabel tetap dibuat agar `migrate` standar |
| migrations | Catatan migrasi | `id`, `migration`, `batch` | Otomatis |

# 6. Spesifikasi Payload JSON Tipe Soal

Sumber format: issue #4, #13, #14. Prinsip umum:

- `options` dan `question` dikirim ke browser melalui `App\Http\Resources\QuestionResource` (field: `id`, `type`, `question`, `question_translation` bila tingkat mengizinkan, `options`, `position`). `answer_key` dan `explanation` **tidak** ikut; penjelasan baru dikirim di respons `attempts.answer`.
- Komponen React hanya mengumpulkan jawaban dan memanggil `onSubmit(answer)`; penilaian di server (`AnswerChecker`).
- Payload rusak (key hilang, tipe salah) dinilai `is_correct = false` tanpa exception ke UI. Tipe soal tidak dikenal melempar `InvalidArgumentException` (bug data, bukan input learner).
- Validasi saat admin menyimpan soal dilakukan di form Filament (#7) dan diuji ulang oleh `tests/Feature/ContentValidityTest.php` (#17, #26).
- Field `sample_client_answer` pada contoh di bawah hanya ilustrasi payload yang dikirim browser, bukan kolom tabel.

## 6.1 multiple_choice

| Bagian | Format |
|-----------------------------|-----------------------------------------------------------------------|
| `options` | array string, urutan tampil tetap |
| `answer_key` | `{"index": n}`, 0-based |
| Payload `answer` dari klien | `{"index": n}` |
| Validasi admin | `options` minimal 2 string tidak kosong (**Asumsi**: 2-6, umumnya 4); `0 <= index < count(options)` |
| Penilaian | benar jika `(int) answer.index === answer_key.index` |
| `correct_answer` di respons | `{"index": n}` |

```json
{
  "type": "multiple_choice",
  "question": "What does the print() function do?",
  "options": [
    "Reads input from the keyboard",
    "Displays output on the screen",
    "Stores a value in a variable",
    "Stops the program"
  ],
  "answer_key": { "index": 1 },
  "sample_client_answer": { "index": 1 }
}
```

## 6.2 arrange_code

| Bagian | Format |
|----------------|------------------------------------------------------------------------------------|
| `options` | array baris kode (urutan acak, termasuk indentasi awal) |
| `answer_key` | `{"position": ["baris benar 1", "..."]}` |
| Payload `answer` | `{"position": ["...", "..."]}` |
| Validasi admin | `answer_key.position` berisi baris yang sama persis dengan `options` (sama sebagai multiset); minimal 2 baris; hanya satu urutan valid (#17) |
| Penilaian | benar jika urutan identik setelah tiap baris di-`rtrim` (spasi akhir diabaikan, indentasi awal tetap dibandingkan) |
| `correct_answer` | `{"position": [...]}` (**Asumsi** bentuk respons) |
| Catatan UI | Klien mengacak sekali saat komponen dimuat; drag-and-drop @dnd-kit (pointer + touch) dengan tombol naik/turun sebagai fallback |

```json
{
  "type": "arrange_code",
  "question": "Arrange the lines so the program prints Adult when age is 18 or more.",
  "options": [
    "    print(\"Adult\")",
    "age = 20",
    "if age >= 18:"
  ],
  "answer_key": {
    "position": ["age = 20", "if age >= 18:", "    print(\"Adult\")"]
  },
  "sample_client_answer": {
    "position": ["age = 20", "if age >= 18:", "    print(\"Adult\")  "]
  }
}
```

Contoh jawaban di atas dinilai benar karena spasi di akhir baris ketiga diabaikan.

## 6.3 fill_blank

| Bagian | Format |
|---------------|--------------------------------------------------------------------------------------|
| `question` | memuat satu atau lebih penanda `___` (tiga garis bawah) |
| `options` | `null` |
| `answer_key` | `{"answer": [["variasi1", "variasi2"], ["..."]]}`: satu array per blank, berisi semua variasi yang diterima |
| Payload `answer` | `{"answer": ["isian blank 1", "isian blank 2"]}` |
| Validasi admin | jumlah `___` di `question` = jumlah elemen `answer_key.answer`; tiap elemen array string tidak kosong |
| Penilaian | tiap isian di-`trim` dan spasi ganda dijadikan satu; perbandingan **case-sensitive**; blank ke-i benar jika cocok dengan salah satu variasi `answer_key.answer[i]`; semua blank harus benar |
| `correct_answer` | `{"answer": ["variasi pertama tiap blank"]}` (**Asumsi**) |

```json
{
  "type": "fill_blank",
  "question": "Complete the code so it prints the numbers 0, 1, and 2:\nfor i in ___(3):\n    ___(i)",
  "options": null,
  "answer_key": { "answer": [["range"], ["print"]] },
  "sample_client_answer": { "answer": [" range ", "print"] }
}
```

Contoh di atas benar (spasi tepi diabaikan). Isian `"Print"` dinilai salah karena perbandingan case-sensitive.

## 6.4 find_bug

| Bagian | Format |
|-----------------------------|-----------------------------------------------------------------------|
| `options` | array baris kode, ditampilkan bernomor mulai 1 |
| `answer_key` | `{"line": n}`, **1-based** |
| Payload `answer` | `{"line": n}` |
| Validasi admin | `1 <= line <= count(options)` |
| Penilaian | benar jika `(int) answer.line === answer_key.line` |
| `correct_answer` | `{"line": n}` |

```json
{
  "type": "find_bug",
  "question": "Which line contains the bug?",
  "options": [
    "def greet(name):",
    "    message = \"Hello, \" + name",
    "    print(mesage)",
    "greet(\"Budi\")"
  ],
  "answer_key": { "line": 3 },
  "sample_client_answer": { "line": 3 }
}
```

Catatan konsistensi: PRD memakai nama payload berbahasa Inggris (`options`, `blocks`, `code_lines`, `line_index`). Dokumen ini mengikuti issue #4 (`options`, `answer_key`, `index` 0-based untuk pilihan ganda, `line` 1-based untuk find_bug).

# 7. Indeks dan Constraint

## 7.1 Unique dan primary key

| Tabel | Constraint | Sumber | Tujuan |
|-----------------|------------------------------------|------------|-------------------------------------|
| users | UK(email) | #4, #5 | Email unik |
| units | UK(position) | #4 | Urutan unit tunggal |
| lessons | UK(unit_id, position) | #4 | Urutan unik per unit |
| terms | UK(term), UK(slug) | #4, #8 | Istilah tidak duplikat |
| lesson_term | PK(lesson_id, term_id) | #4 | Tautan unik |
| user_terms | UK(user_id, term_id) | #4, #19 | Simpan dua kali tidak menduplikasi |
| daily_activities | UK(user_id, date) | #4, #23 | Satu baris per hari WIB |
| badges | UK(code) | #4 | Kode lencana tetap |
| user_badges | UK(user_id, badge_id) | #4, #24 | Lencana tidak ganda |
| lesson_attempts | UK(user_id, lesson_id, attempt_number) | Disarankan | Mencegah nomor percobaan ganda saat request paralel |
| answer_attempts | UK(lesson_attempt_id, question_id, is_retry) | Disarankan | Maksimal 2 jawaban per soal per percobaan |
| review_answers | UK(review_session_id, user_term_id) | Usulan | Kartu unik per sesi |

Catatan reorder Filament: `->reorderable('position')` memperbarui baris satu per satu, sehingga UK(`unit_id`, `position`) dan UK(`position`) di `units` dapat memicu pelanggaran unik sementara saat dua baris bertukar urutan. Uji reorder di #7; bila gagal, pakai indeks biasa dan validasi keunikan di form. **Perlu dikonfirmasi.**

## 7.2 Foreign key

Lihat Bagian 4.2. Semua FK dibuat lewat `foreignId()->constrained()` dengan aksi `cascadeOnDelete()`, `restrictOnDelete()`, atau `nullOnDelete()` sesuai tabel relasi.

## 7.3 Indeks performa yang disarankan

| Tabel | Indeks | Query yang dilayani |
|----------------|--------------------------------|----------------------------------------------------|
| lesson_attempts | IDX(user_id, lesson_id, passed) | `ProgressService::lessonStatus()` (id materi lulus dalam satu query), cek `hasPassedBefore` |
| lesson_attempts | IDX(lesson_id, completed_at) | `AdminStatisticsService::hardestLessons()` |
| answer_attempts | UK pada 7.1 (juga melayani lookup per percobaan) | Hitung akurasi, deteksi ulangan |
| user_terms | IDX(user_id, mastered, next_review_at) | `LeitnerService::due()`, `dueCount()` (shared prop `reviewDue`) |
| review_sessions | IDX(user_id, completed_at) | Riwayat dan lencana |
| daily_activities | IDX(date) | Learner aktif 7 hari (statistik admin) |
| questions | IDX(lesson_id, position) | Ambil soal berurutan |
| terms | IDX(meaning) | Pencarian kamus (`term` sudah UK) |
| users | IDX(role) | Hitung learner |
| translation_logs | IDX(lesson_attempt_id, question_id) | Rasio tanpa terjemahan (BR-12) |

Volume data MVP kecil (12 materi, sekitar 96 soal, 10-15 peserta uji), sehingga indeks di atas cukup. Hindari N+1 dengan `with()`/`withCount()` (issue #11, #25).

# 8. Aturan Bisnis yang Memengaruhi Data

## 8.1 Peta aturan ke service

| ID | Aturan | Service/komponen | Tabel yang ditulis/dibaca |
|---------|--------------------------------------------|---------------------------|-------------------------|
| BR-01 | Materi pertama Unit 1 terbuka sejak registrasi; materi berikutnya terbuka setelah materi sebelumnya (urutan global) lulus; unit berikutnya terbuka setelah semua materi unit sebelumnya lulus | `ProgressService` (dipakai `LearnController`, `LessonController@show`, `LessonCompletionService`) | baca `units`, `lessons`, `lesson_attempts` |
| BR-02 | Akurasi = benar pada putaran pertama / jumlah soal x 100; lulus >= 70%; boleh diulang; status lulus tidak hilang | `LessonCompletionService` | tulis `lesson_attempts` |
| BR-03 | XP: lulus pertama +20, +2 per benar, +10 bila 100%; lulus ulang +5; tidak lulus 0 | `XpService` | tulis `users.xp/level`, `lesson_attempts.xp_earned`, `daily_activities.xp_earned` |
| BR-04 | Sesi review selesai +10 XP sekali | `XpService::forReview()` via `ReviewController@complete` | tulis `review_sessions.xp_earned`, `users` |
| BR-05 | Level = floor(XP/100) + 1 | `XpService::level()` | `users.level` |
| BR-06 | Target harian tercapai dalam hari kalender WIB bila jumlah pelajaran lulus >= `daily_goal` (review tidak dihitung; berbeda dari proposal BR-06) | `StreakService::recordActivity()` | `daily_activities` |
| BR-07 | Streak +1 bila kemarin tercapai, selain itu 1; tampil 0 bila kemarin dan hari ini belum tercapai | `StreakService` | `users.current_streak`, `longest_streak`, `last_streak_date` |
| BR-08 | Terjemahan per tingkat unit; pembukaan manual dicatat | `TranslationService`, `LessonController`, `LessonAttemptController@openTranslation` | baca `units`; tulis `lesson_attempts.translation_open_count`, `translation_logs` (Usulan) |
| BR-09 | Leitner 5 kotak, interval 1/2/4/7/14 hari; benar naik, salah ke kotak 1, benar di kotak 5 = dikuasai | `LeitnerService` | `user_terms` |
| BR-10 | Sesi review maks 10 istilah jatuh tempo | `LeitnerService::due()`, `ReviewController` | `review_sessions`, `review_answers` (Usulan) |
| BR-11 | 8 lencana | `BadgeService` | `badges`, `user_badges` |
| BR-12 | Dashboard: % istilah dikuasai, rasio soal dijawab tanpa membuka terjemahan | `DashboardController` + `LeitnerService`, `TranslationService` (method usulan `noTranslationRatio()`) | baca `user_terms`, `answer_attempts`, `translation_logs` |
| Ulangan soal | Soal salah diulang sekali di akhir (`is_retry`), jawaban ketiga ditolak 422; ulangan tidak memengaruhi akurasi | `LessonAttemptController@answer`, `LessonCompletionService` | `answer_attempts` |

## 8.2 Kelulusan dan akurasi (BR-02)

```text
accuracy = round( correct_count(is_retry = false) / total_questions x 100 , 2 )
passed   = accuracy >= LessonCompletionService::PASSING_THRESHOLD (70)
```

| Benar / total | Akurasi | Status |
|---------------------------------|-----------------------|--------------------------------------------|
| 8 / 8 | 100.00 | Lulus |
| 6 / 8 | 75.00 | Lulus |
| 7 / 10 | 70.00 | Lulus (tepat batas) |
| 5 / 8 | 62.50 | Tidak lulus |

Soal yang tidak dijawab pada putaran pertama dihitung salah (pembagi tetap `total_questions`). **Asumsi.**

Urutan `LessonCompletionService::complete()` dalam `DB::transaction` (issue #16):

1. Jika `completed_at` sudah terisi, kembalikan hasil apa adanya (idempoten).
2. Hitung akurasi dan lulus; isi `correct_count`, `accuracy`, `passed`, `completed_at`.
3. `XpService::forLessonCompletion()`.
4. Jika lulus: `StreakService::recordActivity($user, 'lesson')` (percobaan tidak lulus tidak dicatat).
5. Bila lulus, `LeitnerService::add($user, $term, 'lesson')` untuk tiap istilah materi (istilah yang sudah ada tidak diubah).
6. `BadgeService::evaluate($user, $attempt)`.
7. `nextLesson = ProgressService::nextLesson()` atau `null`.

## 8.3 XP dan level (BR-03 sampai BR-05)

```text
hasPassedBefore = ada lesson_attempts lain (user, lesson) dengan passed = true
tidak lulus                         -> 0
lulus dan belum pernah lulus        -> 20 + 2 x correct_count + (accuracy == 100 ? 10 : 0)
lulus dan sudah pernah lulus        -> 5
sesi review selesai                 -> 10
level = floor(xp / 100) + 1
```

| Kasus | Perhitungan | XP |
|---------------------------------------------------------------|------------------------|-------------|
| Lulus pertama 8/8 | 20 + 16 + 10 | 46 |
| Lulus pertama 6/8 | 20 + 12 | 32 |
| Tidak lulus 5/8 | - | 0 |
| Lulus ulang materi yang sudah lulus | - | 5 |
| Sesi review selesai | - | 10 |

| Total XP | 0 | 99 | 100 | 250 | 500 |
|-------------------------|---------------|---------------|---------------|---------------|---------------|
| Level | 1 | 1 | 2 | 3 | 6 |

Contoh berurutan: learner baru lulus 3 materi pertama dengan skor 8/8, 6/8, 7/8 -> 46 + 32 + 34 = 112 XP -> level 2. Ditambah 1 sesi review -> 122 XP, level tetap 2. Respons JSON menyertakan `level_up` (level baru atau `null`).

## 8.4 Target harian dan streak (BR-06, BR-07)

```text
date = now('Asia/Jakarta')->toDateString()
activity = firstOrCreate(user_id, date); increment lessons_passed (hanya dipanggil saat lulus) atau reviews_completed
goal_reached = lessons_passed >= users.daily_goal   // review tidak dihitung
saat goal_reached berubah false -> true (pertama kali hari itu):
    last_streak_date == kemarin    -> current_streak + 1
    last_streak_date == hari ini   -> tetap
    lainnya / NULL                 -> current_streak = 1
    longest_streak = max(longest_streak, current_streak); last_streak_date = hari ini
effectiveStreak = (last_streak_date >= kemarin) ? current_streak : 0     (tanpa job terjadwal)
```

Contoh (`daily_goal = 1`):

| Waktu (WIB) | Aktivitas | current_streak | Ditampilkan |
|------------------------|-------------------------|------------------------|---------------------------|
| Senin 23 Nov 2026 | 1 pelajaran lulus | 1 | 1 |
| Selasa 24 Nov | 1 review (belum dihitung) lalu 1 pelajaran lulus | 2 (naik sekali per hari, saat pelajaran lulus) | 2 |
| Rabu 25 Nov | tidak ada | 2 | 2 (kemarin tercapai) |
| Kamis 26 Nov pagi | belum ada aktivitas | 2 | 0 (kemarin dan hari ini belum) |
| Kamis 26 Nov 21:00 | 1 pelajaran lulus (sebelumnya 1 percobaan tidak lulus, tidak dihitung) | 1 (terlewat sehari) | 1 |

`longest_streak` tetap 2. Aktivitas pukul 23:59 dan 00:01 WIB tercatat pada dua tanggal berbeda.

## 8.5 Leitner (BR-09, BR-10)

```text
INTERVAL = [1 => 1, 2 => 2, 3 => 4, 4 => 7, 5 => 14]   (hari)
istilah baru     : box = 1, mastered = false, next_review_at = besok (hari ini + 1, issue #19/#20)
benar, kotak < 5 : kotak = kotak + 1; next_review_at = hari ini + INTERVAL[new box]
benar, box = 5   : mastered = true (mastered_at = now, Usulan); tidak lagi jatuh tempo
salah            : box = 1; mastered = false; next_review_at = hari ini + 1
jatuh tempo      : mastered = false AND next_review_at <= hari ini
urutan sesi      : next_review_at terlama, lalu box terendah; LIMIT 10
```

Contoh satu istilah (`loop`) yang masuk kamus Senin 2 Nov 2026:

| Tanggal review | Jawaban | Kotak sesudah | next_review_at |
|--------------------------------|-----------------|------------|----------------------------------------|
| 2 Nov (masuk kamus) | - | 1 | 2 Nov (issue #20) atau 3 Nov (BR-09 proposal) |
| 2 Nov | Benar | 2 | 4 Nov (+2) |
| 4 Nov | Benar | 3 | 8 Nov (+4) |
| 8 Nov | Benar | 4 | 15 Nov (+7) |
| 15 Nov | Salah | 1 | 16 Nov (+1) |
| (kemudian naik lagi sampai kotak 5) | Benar di kotak 5 | 5 | dikuasai = true |

Istilah baru jatuh tempo besok, sesuai BR-09 dan issue #19/#20 (keputusan Faris).

## 8.6 Lencana (BR-11)

| Kode | Nama | Syarat (issue #24) | Data yang diperiksa |
|----------------|---------------|-----------------------------------------|-----------------------------|
| hello_world | Hello World | Lulus materi pertama kali (materi apa pun) | `lesson_attempts.passed` |
| perfect_run | Perfect Run | Akurasi 100% pada sebuah percobaan (tanpa ulangan) | `lesson_attempts.accuracy` |
| on_fire | On Fire | Streak 3 hari | `users.current_streak >= 3` |
| week_warrior | Week Warrior | Streak 7 hari | `users.current_streak >= 7` |
| unit_clear | Unit Clear | Semua materi dalam satu unit lulus | `ProgressService` |
| pythonista | Pythonista | Seluruh 12 materi lulus | `ProgressService` |
| word_collector | Word Collector | Minimal 20 istilah di kamus pribadi | `count(user_terms) >= 20` |
| xp_500 | XP 500 | Total XP >= 500 | `users.xp` |

`BadgeService::evaluate()` dipanggil setelah XP dan streak diperbarui, memakai `firstOrCreate` + UK, dan hanya mengembalikan lencana baru (`new_badges`).

## 8.7 Indikator bahasa (BR-12)

```text
mastered_percent = count(user_terms WHERE mastered) / count(user_terms) x 100   (0 bila kosong)
no_translation_ratio = jawaban putaran pertama (is_retry = false, percobaan selesai)
                         yang TIDAK punya translation_logs (context = question) untuk question_id itu
                         / seluruh jawaban putaran pertama
```

Contoh: 20 istilah di kamus, 5 dikuasai -> 25%. Dari 40 soal putaran pertama, 6 dibuka terjemahannya -> rasio 34/40 = 85%. Props dashboard di issue #25 belum memuat indikator ini; diusulkan prop `language: {mastered_percent, no_translation_ratio}`. Untuk unit `full` terjemahan tampil otomatis, sehingga rasio hanya dihitung pada unit `partial` dan `minimal`. **Asumsi, perlu dikonfirmasi.**

# 9. Daftar Route dan Kontrak Aksi

## 9.1 Ringkasan route

Middleware "L" = `auth` + `learner` (grup `web`). Semua `POST/PATCH/PUT/DELETE` wajib token CSRF.

| No | Method | Path | Nama route | Controller@aksi | Akses | Respons |
|----|--------|----------------|----------------|----------------------------------------------|----------------|---------------|
| 1 | GET | `/` | - | Landing (**Asumsi**: halaman Inertia `Welcome` atau redirect ke `/login`/`/learn`) | Publik | Inertia |
| 2 | GET | `/register` | `register` | `Auth\RegisteredUserController@create` (starter kit; nama class **Asumsi**) | Guest | Inertia `auth/register` |
| 3 | POST | `/register` | - | `Auth\RegisteredUserController@store` | Guest | Redirect `/learn` |
| 4 | GET | `/login` | `login` | `Auth\AuthenticatedSessionController@create` | Guest | Inertia `auth/login` |
| 5 | POST | `/login` | - | `Auth\AuthenticatedSessionController@store` | Guest, throttle 5/menit | Redirect sesuai role |
| 6 | POST | `/logout` | `logout` | `Auth\AuthenticatedSessionController@destroy` | auth | Redirect `/` |
| 7 | GET | `/learn` | `learn` | `LearnController@index` | L | Inertia `Learn/Map` |
| 8 | GET | `/lessons/{lesson}` | `lessons.show` | `LessonController@show` | L, materi terbuka | Inertia `Lessons/Show` |
| 9 | POST | `/lessons/{lesson}/attempts` | `lessons.start` | `LessonAttemptController@store` | L, materi terbuka | JSON |
| 10 | POST | `/attempts/{attempt}/answers` | `attempts.answer` | `LessonAttemptController@answer` | L, `LessonAttemptPolicy` | JSON |
| 11 | POST | `/attempts/{attempt}/complete` | `attempts.complete` | `LessonAttemptController@complete` | L, policy | JSON |
| 12 | POST | `/attempts/{attempt}/translation-views` | `attempts.translation` | `LessonAttemptController@openTranslation` | L, policy | 204 |
| 13 | GET | `/dictionary` | `dictionary` | `DictionaryController@index` | L | Inertia `Dictionary/Index` |
| 14 | POST | `/dictionary/{term}` | `dictionary.store` | `DictionaryController@store` | L | Redirect back + flash |
| 15 | DELETE | `/dictionary/{term}` | `dictionary.destroy` | `DictionaryController@destroy` | L, hanya `source = manual` | Redirect back + flash |
| 16 | GET | `/review` | `review` | `ReviewController@index` | L | Inertia `Review/Index` |
| 17 | POST | `/review/sessions` | `review.start` | `ReviewController@start` | L | JSON |
| 18 | POST | `/review/sessions/{session}/answers` | `review.answer` | `ReviewController@answer` | L, `ReviewSessionPolicy` | JSON |
| 19 | POST | `/review/sessions/{session}/complete` | `review.complete` | `ReviewController@complete` | L, policy | JSON |
| 20 | GET | `/dashboard` | `dashboard` | `DashboardController@index` | L | Inertia `Dashboard` |
| 21 | GET | `/profile` | `profile` | `ProfileController@edit` | L | Inertia `Profile/Edit` |
| 22 | PATCH | `/profile` | `profile.update` | `ProfileController@update` | L | Redirect back + flash |
| 23 | PUT | `/password` | `password.update` | `PasswordController@update` | L | Redirect back + flash |
| 24 | GET | `/ui-preview` | - | Closure `Inertia::render('UiPreview')` | hanya `APP_ENV=local` | Inertia |
| 25 | semua | `/admin`, `/admin/*` | `filament.admin.*` | Filament panel `admin`: `UnitResource`, `LessonResource` (+ `QuestionsRelationManager`, `TermsRelationManager`), `TermResource`, widget `StatsSummary`, `HardestLessons` | `canAccessPanel()` = admin | Halaman Filament |

Route model binding: `{lesson}` -> `Lesson`, `{attempt}` -> `LessonAttempt`, `{term}` -> `Term`, `{session}` -> `ReviewSession`. Record tidak ditemukan -> 404.

## 9.2 Kontrak rinci

**Autentikasi (#5).** `POST /register` body `{name, email, password, password_confirmation}`; aturan `name required|string|max:100`, `email required|email|unique:users`, `password required|min:8|confirmed`; role selalu `learner`. `POST /login` body `{email, password, remember?}`. Redirect: admin -> `/admin`, learner -> `/learn`. Guest di halaman terlindungi -> `/login`. Learner membuka `/admin` -> 403. Admin membuka route L -> redirect `/admin` (`EnsureLearner`). Error validasi tampil per field (Inertia).

**`GET /learn` (learn).** Props:

```json
{ "units": [ { "id": 1, "title": "Pengenalan Python", "position": 1,
  "passed_count": 1, "lesson_count": 3,
  "lessons": [ { "id": 1, "title": "Hello, print()", "position": 1, "status": "passed" } ] } ] }
```

**`GET /lessons/{lesson}` (lessons.show).** Bila `ProgressService::canAccess()` false -> redirect ke `learn` + flash error (bukan 403, sesuai #12). Props: `lesson` {`id`, `title`, `content_html`, `code_example`, `translation_level`, `content_translation` (hanya `full`/`partial`)}, `terms` [{`id`, `term`, `meaning`}], `question_count`. Tanpa `answer_key`. 404 bila materi tidak ada.

**`POST /lessons/{lesson}/attempts` (lessons.start).** Body `{translation_open_count?: integer >= 0}`. Membuat `lesson_attempts` (`attempt_number`, `total_questions`, `started_at`). Respons 200 (**Asumsi**; 201 juga dapat dipakai):

```json
{ "attempt_id": 57, "questions": [ { "id": 101, "type": "multiple_choice",
  "question": "What does the print() function do?",
  "question_translation": "Apa fungsi print()?",
  "options": ["Reads input", "Displays output", "Stores a value", "Stops the program"], "position": 1 } ] }
```

Error: 403 bila materi terkunci (**Asumsi**, konsisten dengan `canAccess`), 422 bila `translation_open_count` tidak valid.

**`POST /attempts/{attempt}/answers` (attempts.answer).** `AnswerQuestionRequest`: `question_id required|exists` dan milik materi percobaan; `answer required|array`. Policy: percobaan milik user dan `completed_at` NULL (selain itu 403). Server menentukan `is_retry`. Respons:

```json
{ "is_correct": false, "explanation": "print() displays output on the screen.",
  "explanation_translation": "print() menampilkan keluaran di layar.",
  "correct_answer": { "index": 1 }, "retry": true }
```

`retry = true` bila salah dan bukan ulangan. Error: 403 (bukan pemilik/sudah selesai), 404, 422 (validasi; soal bukan milik materi; jawaban ketiga untuk soal yang sama). `explanation_translation` hanya dikirim untuk tingkat `full`/`partial` (**Asumsi** nama field).

**`POST /attempts/{attempt}/complete` (attempts.complete).** Body kosong. Memanggil `LessonCompletionService::complete()`; idempoten. Respons:

```json
{ "accuracy": 75.0, "passed": true, "xp": 32, "level_up": null,
  "new_badges": [ { "code": "hello_world", "name": "Hello World" } ],
  "next_lesson": { "id": 2, "title": "Comments" } }
```

Error: 403, 404.

**`POST /attempts/{attempt}/translation-views` (attempts.translation).** Body (Usulan, opsional agar tetap kompatibel dengan #15): `{context: lesson|question|explanation|term, question_id?, term_id?}`. Menambah `translation_open_count` +1 dan (Usulan) satu baris `translation_logs`. Respons 204 tanpa body. Error: 403, 404, 422.

**`GET /dictionary` (kamus).** Query `search` (string), `tab` (`semua` atau `saya`), `page`. Props: `terms` (paginator 20, urut alfabetis; item `id`, `term`, `meaning`, `definition`, `example`, `lessons` [judul], `personal_status`: `null` atau `{box, mastered, source}`), `filters` {`search`, `tab`}.

**`POST /dictionary/{term}` (dictionary.store).** Memanggil `LeitnerService::add($user, $term, 'manual')`; simpan dua kali tidak menduplikasi. Redirect back + flash `success`. Error 404.

**`DELETE /dictionary/{term}` (dictionary.destroy).** Hanya bila `user_terms.source = manual`; `lesson` -> 403; istilah tidak ada di kamus pribadi -> 404 (**Asumsi**).

**`GET /review` (review).** Props `{due_count: int, next_review: "YYYY-MM-DD" atau null}`.

**`POST /review/sessions` (review.start).** Mengambil `LeitnerService::due($user)` (maks 10), membuat `review_sessions` (+ baris `review_answers`, Usulan). Respons:

```json
{ "session_id": 12, "cards": [ { "user_term_id": 88, "term": "loop", "meaning": "perulangan",
  "definition": "A block of code that repeats.", "example": "for i in range(3):", "box": 2 } ] }
```

Error 422 bila tidak ada istilah jatuh tempo (**Asumsi**; UI sudah menampilkan status kosong).

**`POST /review/sessions/{session}/answers` (review.answer).** Body `{user_term_id: int, is_correct: boolean}`. Validasi: item milik user, termasuk sesi, belum dijawab di sesi ini (ganda -> 422); sesi milik user (403) dan belum selesai. Memanggil `LeitnerService::recordAnswer()`. Respons `{"new_box": 3, "mastered": false}`.

**`POST /review/sessions/{session}/complete` (review.complete).** Mengisi `correct_count`, `completed_at`; `XpService::forReview()` (+10), `StreakService::recordActivity($user, 'review')` (hanya menambah `reviews_completed`, tidak menghitung target), `BadgeService::evaluate()`. Idempoten (panggilan kedua tidak menambah XP). Respons:

```json
{ "is_correct": 7, "total": 10, "moved_up": 7, "mastered": 1, "xp": 10, "level_up": null, "new_badges": [] }
```

`level_up` ditambahkan mengikuti aturan #22 (**Asumsi**; tidak tercantum di daftar respons #21).

**`GET /dashboard` (dashboard).** Props (issue #25, ditambah prop `language` usulan):

```json
{ "progress": { "passed": 3, "total": 12, "per_unit": [ { "unit_id": 1, "passed": 3, "total": 3 } ],
               "next_lesson": { "id": 4, "title": "Numbers" } },
  "xp": { "total": 250, "level": 3, "level_progress": 50 },
  "streak": { "effective": 2, "longest": 4, "goal_reached_today": true },
  "terms": { "per_box": { "1": 4, "2": 3, "3": 2, "4": 1, "5": 0 }, "mastered": 2, "due": 5 },
  "badges": { "count": 2, "total": 8, "latest": [ { "code": "hello_world", "name": "Hello World" } ] },
  "history": [ { "date": "2026-11-26", "activity": 1, "xp": 32 } ],
  "language": { "mastered_percent": 16.67, "no_translation_ratio": 85.0 } }
```

`history` selalu 7 item (hari kosong tetap ada; contoh di atas dipersingkat). Bentuk rinci `per_unit` dan prop `language` adalah **Asumsi/Usulan**.

**`GET /profile` (profile).** Props: `user` {`name`, `email`, `created_at`, `level`, `xp`, `longest_streak`, `daily_goal`}, `badges` (8 item dengan status diperoleh dan `earned_at`). **`PATCH /profile`**: body `{name: required|string|max:100, daily_goal: required|integer|between:1,5}`. **`PUT /password`**: body `{current_password: required|current_password, password: required|min:8|confirmed, password_confirmation}`. Error validasi per field (Inertia).

## 9.3 Ringkasan kode error

| Kode | Kondisi |
|----------------|------------------------------------------------------------------------------------|
| 302 ke `/login` | Guest membuka route L |
| 302 ke `/admin` | Admin membuka route L |
| 302 ke `/learn` + flash | Materi terkunci dibuka lewat URL (`lessons.show`) |
| 403 | Learner membuka `/admin`; percobaan/sesi milik user lain atau sudah selesai; hapus istilah `source = lesson`; mulai percobaan materi terkunci (Asumsi) |
| 404 | Record route model binding tidak ada |
| 419 | Token CSRF kedaluwarsa (Inertia memuat ulang halaman) |
| 422 | Validasi gagal (JSON untuk axios); jawaban ketiga untuk soal yang sama; kartu review ganda/bukan milik sesi; tidak ada istilah jatuh tempo (Asumsi) |
| 429 | Batas percobaan login (5/menit) atau throttle route JSON (Usulan, misalnya 60/menit per user) |

# 10. Strategi Migrasi dan Seeder

## 10.1 Urutan migrasi

| No | Migration | Isi |
|-------|---------------------------------------|------------------------------------------------------|
| 1 | `0001_01_01_000000_create_users_table` | `users` (+ kolom role, xp, level, streak, daily_goal), `password_reset_tokens`, `sessions` |
| 2 | `0001_01_01_000001_create_cache_table` | `cache`, `cache_locks` |
| 3 | `0001_01_01_000002_create_jobs_table` | `jobs`, `job_batches`, `failed_jobs` |
| 4 | `create_units_table` | |
| 5 | `create_lessons_table` | FK units |
| 6 | `create_questions_table` | FK lessons |
| 7 | `create_terms_table` | |
| 8 | `create_lesson_term_table` | FK lessons, terms |
| 9 | `create_lesson_attempts_table` | FK users, lessons |
| 10 | `create_answer_attempts_table` | FK lesson_attempts, questions |
| 11 | `create_user_terms_table` | FK users, terms |
| 12 | `create_review_sessions_table` | FK users |
| 13 | `create_review_answers_table` (Usulan) | FK review_sessions, user_terms |
| 14 | `create_daily_activities_table` | FK users |
| 15 | `create_badges_table` | |
| 16 | `create_user_badges_table` | FK users, badges |
| 17 | `create_translation_logs_table` (Usulan) | FK lesson_attempts, questions, terms |

Aturan: migration harus berjalan di MySQL dan SQLite (`php artisan migrate:fresh --seed`). Setelah merge ke `main`, perubahan skema dibuat sebagai migration baru (migration lama yang sudah dijalankan di server tidak diedit). Produksi menjalankan `php artisan migrate --force` lewat `deploy.sh`.

## 10.2 Seeder

| Seeder | Isi | Lingkungan |
|----------------|-------------------------------------------------------------------------|-----------------|
| `DatabaseSeeder` | Memanggil `AdminSeeder`, `UnitSeeder`, `BadgeSeeder`, lalu `ContentSeeder`; `SampleContentSeeder` hanya di `local` (**Asumsi**) | Semua |
| `AdminSeeder` | 1 akun admin dari env `ADMIN_EMAIL`/`ADMIN_PASSWORD` (tanpa nilai di repo); `firstOrCreate` | Semua |
| `UnitSeeder` | 4 unit: Unit 1 `full`, Unit 2-3 `partial`, Unit 4 `minimal`. Usulan judul (#9): Pengenalan Python; Tipe Data dan Operator; Percabangan dan Perulangan; Fungsi dan List | Semua |
| `BadgeSeeder` | 8 lencana (Bagian 8.6) | Semua |
| `ContentSeeder` | Memanggil `Content\Unit1Seeder` sampai `Unit4Seeder` (array PHP): 12 materi, sekitar 96 soal (7-10 per materi, keempat tipe ada), sekitar 40 istilah (test minimal 35), 3-4 istilah per materi. Idempoten: `updateOrCreate` materi berdasar `unit_id + position`, istilah berdasar `term` | Semua (produksi: `php artisan db:seed --class=ContentSeeder`) |
| `SampleContentSeeder` | Minimal 1 materi + 1 soal per tipe untuk pengembangan | Lokal |
| Factory | `User`, `Unit`, `Lesson`, `Question`, `Term` | Test |

Kunci `updateOrCreate` untuk `questions` tidak disebut di issue; **Asumsi**: `lesson_id + position`.

# 11. Keamanan dan Privasi

## 11.1 Autentikasi dan password

- Password di-hash bcrypt melalui cast `hashed` (cost default Laravel); tidak pernah dikirim ke klien atau ditulis ke log.
- Rate limit login 5 percobaan/menit. Cookie sesi `HttpOnly`, `Secure` (HTTPS), `SameSite=Lax`; `session()->regenerate()` setelah login.
- Ubah password wajib menyertakan `current_password` yang benar.

## 11.2 CSRF dan input

- Semua route berada di grup `web` dengan verifikasi CSRF; axios membaca cookie `XSRF-TOKEN` otomatis. Tidak ada `routes/api.php`.
- Seluruh input divalidasi FormRequest (`AnswerQuestionRequest`, request profil, dan lainnya). Payload `answer` tidak pernah dieksekusi (tidak ada code runner).
- Markdown dirender dengan `html_input => strip`; React melakukan escape teks secara default; `dangerouslySetInnerHTML` hanya untuk `content_html` yang sudah disanitasi dan hasil `highlightTerms()`.

## 11.3 Kerahasiaan kunci jawaban

- `answer_key` disembunyikan (`$hidden` di model `Question` sebagai lapisan kedua) dan tidak dimuat `QuestionResource`.
- `correct_answer` dan `explanation` baru dikirim setelah learner menjawab soal tersebut.
- Feature test `LessonPlayerTest` memastikan props Inertia dan JSON `lessons.start` tidak memuat `answer_key`.

## 11.4 Otorisasi

| Mekanisme | Fungsi |
|---------------------------------|-------------------------------------------------------------------|
| `auth` | Guest diarahkan ke `/login` |
| `learner` (`EnsureLearner`) | Admin diarahkan ke `/admin` dari halaman learner |
| `User::canAccessPanel()` | Hanya `role = admin` membuka Filament (learner 403) |
| `LessonAttemptPolicy` | Percobaan milik user dan belum selesai |
| `ReviewSessionPolicy` | Sesi milik user |
| `ProgressService::canAccess()` | Materi terkunci tidak dapat dibuka lewat URL |
| Validasi kepemilikan | `question_id` milik materi; `user_term_id` milik user dan termasuk sesi |

## 11.5 Privasi data

- Data pribadi yang dikumpulkan dibatasi pada **nama dan email** (NFR-04). Tidak ada data pembayaran dan tidak ada berbagi data ke pihak ketiga.
- Tabel bawaan `sessions` menyimpan alamat IP dan user agent selama sesi aktif. Data teknis ini perlu disebut di lembar persetujuan evaluasi, atau gunakan `SESSION_DRIVER=file`. **Perlu dikonfirmasi.**
- Ekspor evaluasi (`php artisan evaluation:export`, #32) memakai kode anonim (P01, P02, ...) dan ditulis ke `storage/app/evaluation/` yang tidak di-commit.
- `.env`, kredensial DB, `ADMIN_PASSWORD`, dan file backup tidak pernah di-commit. Produksi memakai `APP_DEBUG=false`. User DB hanya punya privilege ke database `chillcode`. File backup berizin `600`.

# 12. Strategi Pengujian Skema dan Layanan

Lingkungan: PHPUnit (atau Pest) dengan SQLite in-memory (`phpunit.xml`), `RefreshDatabase`, factory, dan `Carbon::setTestNow()`. Target cakupan service >= 80% (#28).

| Berkas test | Kasus uji utama |
|--------------------|--------------------------------------------------------------------------------|
| `tests/Feature/SchemaTest.php` | Factory valid; relasi `$unit->lessons`, `$lesson->terms`; UK `user_terms` menolak duplikat; UK `daily_activities` |
| `tests/Unit/AnswerCheckerTest.php` | Benar/salah tiap tipe; `fill_blank` multi-variasi, spasi tepi benar, beda kapital salah, dua blank; `arrange_code` spasi akhir benar, indentasi beda salah; payload rusak salah; tipe tidak dikenal exception |
| `tests/Unit/LessonCompletionServiceTest.php` | 6/8 lulus; 5/8 tidak; 7/10 tepat 70% lulus; ulangan tidak mengubah akurasi; panggilan ganda tidak menggandakan XP; materi berikutnya terbuka; gagal setelah lulus tidak menghapus status lulus; istilah materi masuk kamus saat lulus |
| `tests/Unit/XpServiceTest.php` | 8/8 -> 46; 6/8 -> 32; 5/8 -> 0; lulus ulang -> 5; review -> 10; level 0/99/100/250/500 -> 1/1/2/3/6; panggilan ganda tidak menambah |
| `tests/Unit/StreakServiceTest.php` | Hari pertama 1; berturut 2; terlewat 1; dua aktivitas sehari tetap; 23:59 vs 00:01 WIB dua hari; 23:30 UTC = tanggal WIB berikutnya; `longest_streak` dipertahankan; `history(7)` berisi 7 tanggal |
| `tests/Unit/LeitnerServiceTest.php` | Istilah baru jatuh tempo (sesuai keputusan Bagian 14 no. 1); benar 1->2 (+2 hari); 4->5 (+14); benar di 5 -> dikuasai; salah dari 4 -> 1 (+1); maks 10; dikuasai/belum jatuh tempo tidak muncul; batas tanggal WIB |
| `tests/Unit/BadgeServiceTest.php` | Satu test per lencana (terpenuhi/belum); evaluasi dua kali tidak duplikat; hanya lencana baru dikembalikan |
| `tests/Unit/ProgressServiceTest.php` | User baru: hanya materi 1 terbuka; materi 1 lulus -> materi 2 terbuka; materi terakhir Unit 1 lulus -> materi pertama Unit 2 terbuka; tidak lulus tidak membuka |
| `tests/Unit/TranslationServiceTest.php` | Tingkat per unit; `highlightTerms` tidak menandai isi `<code>`/`<pre>` |
| `tests/Unit/AdminStatisticsServiceTest.php` | Urutan 5 teratas benar; materi dengan < 3 percobaan dikecualikan |
| `tests/Feature/*` | `AuthTest`, `LearnTest`, `LessonPlayerTest`, `TieredTranslationTest`, `DictionaryTest`, `ReviewSessionTest`, `DashboardTest`, `ProfileTest`, `ContentValidityTest`, `Filament/*ResourceTest` dengan `assertInertia`, `assertJson`, `assertStatus` |

Contoh kasus uji rinci:

| ID | Prasyarat | Langkah | Hasil diharapkan |
|-----------|----------------------------|---------------------------------|---------------------------------|
| UT-MCS-01 | Materi 8 soal, user belum pernah lulus | Jawab 6 benar di putaran pertama, 2 salah lalu benar di ulangan; panggil `complete()` | akurasi 75.00, lulus, xp 32, `users.xp` bertambah 32 |
| UT-MCS-02 | UT-MCS-01 selesai | Panggil `complete()` lagi | Hasil sama; `users.xp` dan `daily_activities.lessons_passed` tidak bertambah |
| FT-JWB-03 | Percobaan aktif | Kirim jawaban soal yang sama 3 kali | Ke-1 `is_retry = false`, ke-2 `true`, ke-3 422 |
| UT-LTN-04 | `setTestNow('2026-11-15 23:30', 'Asia/Jakarta')`, istilah kotak 4 | `recordAnswer(salah)` | kotak 1, `next_review_at = 2026-11-16` |
| UT-STK-05 | `last_streak_date = 2026-11-24`, streak 2 | Aktivitas pada 26 Nov | streak 1, longest 2 |

# 13. Backup dan Pemeliharaan

| Aspek | Rencana |
|--------------|-------------------------------------------------------------------------------------------|
| Jadwal | Cron backup **mingguan** (NFR-05, issue #28): `0 2 * * 0` (Minggu 02:00 WIB) menjalankan `mysqldump --single-transaction chillcode` terkompresi gzip ke `/var/backups/chillcode/chillcode-YYYYMMDD.sql.gz` |
| Retensi | Simpan 4-8 salinan mingguan terakhir (**Usulan**); salinan lebih lama dihapus otomatis (mis. `ls -t | tail -n +9 | xargs rm` atau `find -mtime +56`) |
| Kredensial dump | File opsi MySQL milik root berizin 600, bukan password di crontab |
| Salinan luar server | Disarankan menyalin backup terbaru ke penyimpanan lain milik tim sebelum dan sesudah evaluasi. **Asumsi** |
| Uji restore | Minimal sekali (#28): restore ke database uji `chillcode_restore_test`, lalu bandingkan jumlah baris tabel utama |
| Sebelum deploy | `deploy.sh` disarankan menjalankan dump ad hoc sebelum `migrate --force` |
| Pemeliharaan | `php artisan optimize` dan `filament:optimize` saat deploy; log harian Laravel (`LOG_CHANNEL=daily`); pembaruan keamanan OS/PHP; sertifikat diperpanjang otomatis oleh timer certbot |
| Pembersihan data | Percobaan tanpa `completed_at` dibiarkan (data evaluasi); tidak ada job pembersihan di MVP |

# 14. Asumsi dan Hal yang Perlu Dikonfirmasi

| No | Topik | Sumber A | Sumber B | Keputusan di BSD | Status |
|----|-------------|-------------------------------|-----------------|-------------------------|--------------|
| 1 | Jatuh tempo istilah baru | Issue #19/#20: `next_review_at` = besok | BR-09 PRD/proposal: jatuh tempo besok | Besok | Final (keputusan Faris) |
| 2 | Urutan kartu review | Issue #20: `next_review_at` terlama, lalu kotak terendah | BR-10: urut kotak terendah | Mengikuti issue | Perlu dikonfirmasi |
| 3 | Bentuk latihan review | Issue #21: kartu balik + penilaian diri "Saya tahu/Belum hafal" | BR-10: EN->ID/ID->EN dan melengkapi kalimat dokumentasi | Skema mendukung keduanya lewat `is_correct`; mode pilihan/isian butuh data distraktor dan kalimat (belum ada kolom) | Perlu dikonfirmasi |
| 4 | Aktivitas yang menghitung target harian | Issue #23: pelajaran lulus saja | Proposal BR-06: pelajaran lulus **atau satu sesi review** | Pelajaran lulus saja; review tetap +10 XP tetapi tidak menghitung target | Final (keputusan Faris); berbeda dari proposal BR-06, Faris dapat meninjau apakah review ikut dihitung |
| 5 | Word Collector | Issue #24: 20 istilah di kamus pribadi | PRD lama BR-11: 10 istilah dikuasai (PRD kini 20) | Mengikuti issue (20 istilah) | Final menurut issue |
| 6 | On Fire dan target default | Issue #23/#24: streak 3 hari, `daily_goal` default 1 | - | Dipakai | Keputusan issue |
| 7 | Ambang statistik kegagalan | Issue #27: minimal 3 percobaan selesai | - | Dipakai | Asumsi, perlu dikonfirmasi tim |
| 8 | Log terjemahan | Issue #15: penghitung `translation_open_count` | PRD: `translation_revealed` per jawaban; BR-12 butuh rasio per soal | Usulan tabel `translation_logs` + penghitung tetap | Perlu dikonfirmasi |
| 9 | Jawaban review per kartu | Issue #21 butuh validasi "termasuk sesi" | Tidak ada tabel di #4 | Usulan `review_answers` | Perlu dikonfirmasi |
| 10 | Waktu dikuasai | PRD: waktu dikuasai | Issue #4: hanya `mastered` | Usulan kolom `mastered_at` | Perlu dikonfirmasi |
| 11 | Frekuensi backup | NFR-05: mingguan | Issue #28: mingguan | Mingguan, retensi 4-8 salinan (usulan) | Final (keputusan Faris) |
| 12 | Aksi on delete FK | Tidak disebut | - | Bagian 4.2 | Asumsi |
| 13 | UK `position` vs reorder Filament | Issue #4/#7 | - | Diuji di #7 | Perlu dikonfirmasi |
| 14 | Session driver dan data IP | Default Laravel `database` | NFR-04 | Sebutkan di persetujuan atau ganti driver | Perlu dikonfirmasi |
| 15 | Nama tabel percobaan | Issue #4: `lesson_attempts`, `answer_attempts` | PRD lama: `lesson_attempt`, `answer_attempt` (PRD kini mengikuti issue) | Mengikuti issue | Final menurut issue |
| 16 | Stack UI dan nama route | Issue #3: Inertia + React; `/learn`, `/lessons`, `/dictionary` | PRD lama: Blade + Livewire; `/belajar`, `/materi`, `/kamus` | Mengikuti issue; PRD sudah diselaraskan | Final |
| 17 | Detail kontrak yang tidak disebut issue | Kode status `lessons.start` saat terkunci, isi `correct_answer` untuk `arrange_code`/`fill_blank`, landing `/`, 422 saat tidak ada istilah jatuh tempo | - | Bagian 6 dan 9 | Asumsi |
| 19 | Versi stack | IPD lama: Laravel 13 / PHP 8.3 | `composer.json`: Laravel ^12.0, PHP ^8.2 | Laravel 12; PHP sesuai kebutuhan Laravel 12 (minimal 8.2); Filament 5 (`^5.0`) | Final (keputusan Faris) |
| 20 | Bahasa frontend | Issue lama: `.jsx` | Repo: 68 file `.tsx` (starter kit React TypeScript) | `.tsx`/`.ts` | Final (keputusan Faris) |
| 18 | Cakupan rasio BR-12 | Tidak disebut | - | Hanya unit `partial`/`minimal` (Bagian 8.7) | Asumsi |

# Lampiran A. Matriks Keterlacakan FR -> Tabel -> Service -> Route

Penomoran FR mengikuti `docs/PRD.md` (versi file saat ini) (FR-01 sampai FR-19). Catatan PRD: tabel FR di proposal PDF hanya memuat FR-01 sampai FR-18, sehingga penomoran proposal perlu diselaraskan.

| FR | Kebutuhan (ringkas) | Prioritas | Tabel | Service / komponen | Route / halaman | Issue |
|-------|-----------------------|-----------|------------------------|------------------------|-------------------|-------|
| FR-01 | Registrasi nama, email unik, password >= 8 | M | users | Validasi registrasi (starter kit) | `register` | #5 |
| FR-02 | Login/logout, redirect sesuai role | M | users, sessions | `EnsureLearner`, `canAccessPanel` | `login`, `logout` | #5 |
| FR-03 | Peta unit/pelajaran dengan status | M | units, lessons, lesson_attempts | `ProgressService` | `learn` (`Learn/Map`) | #11 |
| FR-04 | Materi, contoh kode, kumpulan soal | M | lessons, questions, terms, lesson_term, lesson_attempts | `ProgressService`, `TranslationService` | `lessons.show`, `lessons.start` | #12 |
| FR-05 | 4 tipe jawaban, penilaian otomatis, penjelasan, ulang soal salah sekali | M | questions, answer_attempts | `AnswerChecker` | `attempts.answer` | #13, #14 |
| FR-06 | Terjemahan per tingkat unit, catat pembukaan manual | M | units, lesson_attempts, translation_logs (Usulan) | `TranslationService` | `lessons.show`, `attempts.translation` | #15 |
| FR-07 | Akurasi, lulus >= 70%, XP, buka materi berikutnya | M | lesson_attempts, users, daily_activities | `LessonCompletionService`, `XpService`, `ProgressService` | `attempts.complete` | #16 |
| FR-08 | Istilah materi masuk kamus pribadi saat lulus | M | lesson_term, user_terms | `LeitnerService::add(..., 'lesson')` | `attempts.complete` | #16, #19 |
| FR-09 | Kamus global, cari, simpan manual | S | terms, user_terms | `LeitnerService` | `dictionary`, `dictionary.store`, `dictionary.destroy` | #19 |
| FR-10 | Sesi review Leitner | M | user_terms, review_sessions, review_answers (Usulan) | `LeitnerService` | `review`, `review.start`, `review.answer`, `review.complete` | #20, #21 |
| FR-11 | XP dan level | M | users, lesson_attempts, review_sessions, daily_activities | `XpService` | `attempts.complete`, `review.complete` | #22 |
| FR-12 | Target harian dan streak | M | daily_activities, users | `StreakService` | `attempts.complete`, `review.complete`, `dashboard` | #23 |
| FR-13 | Lencana dan tampil di profil | S | badges, user_badges | `BadgeService` | `attempts.complete`, `review.complete`, `profile` | #24 |
| FR-14 | Dashboard progres, istilah, XP, streak, lencana, riwayat 7 hari | M | users, lesson_attempts, user_terms, daily_activities, user_badges, translation_logs | `ProgressService`, `XpService`, `StreakService`, `LeitnerService`, `TranslationService` | `dashboard` | #25 |
| FR-15 | Admin kelola unit dan pelajaran, urutan, tingkat terjemahan | M | units, lessons | Filament `UnitResource`, `LessonResource` | `/admin/units`, `/admin/lessons` (slug default, Asumsi) | #7 |
| FR-16 | Admin kelola soal 4 tipe, kunci, penjelasan EN/ID | M | questions | `QuestionsRelationManager` | halaman edit materi di `/admin/lessons/...` | #7 |
| FR-17 | Admin kelola istilah dan relasi ke materi | M | terms, lesson_term | `TermResource`, `TermsRelationManager` | `/admin/terms` | #8 |
| FR-18 | Statistik admin | C | users, lesson_attempts, daily_activities | `AdminStatisticsService`, widget `StatsSummary`, `HardestLessons` | `/admin` | #27 |
| FR-19 | Ubah nama dan password | C | users | `ProfileController`, `PasswordController` | `profile`, `profile.update`, `password.update` | #25 |

# Lampiran B. Kode Mermaid

Kode di bawah adalah sumber Gambar 1 sampai 3 (dirender dengan mermaid-cli). Berkas `.mmd` juga tersedia di folder `diagram/`.

## B.1 ERD

```mermaid
erDiagram
    users ||--o{ lesson_attempts : melakukan
    users ||--o{ user_terms : menyimpan
    users ||--o{ review_sessions : menjalani
    users ||--o{ daily_activities : mencatat
    users ||--o{ user_badges : memperoleh
    badges ||--o{ user_badges : diberikan
    units ||--o{ lessons : memiliki
    lessons ||--o{ questions : memiliki
    lessons ||--o{ lesson_term : menautkan
    terms ||--o{ lesson_term : ditautkan
    lessons ||--o{ lesson_attempts : dicoba
    lesson_attempts ||--o{ answer_attempts : berisi
    questions ||--o{ answer_attempts : dijawab
    terms ||--o{ user_terms : dipelajari
    review_sessions ||--o{ review_answers : berisi
    user_terms ||--o{ review_answers : direview
    lesson_attempts ||--o{ translation_logs : mencatat
    questions |o--o{ translation_logs : konteks
    terms |o--o{ translation_logs : popover

    users {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        enum role "learner|admin"
        int xp
        int level
        int current_streak
        int longest_streak
        date last_streak_date
        tinyint daily_goal
    }
    units {
        bigint id PK
        varchar title
        text description
        int position UK
        enum translation_level "full|partial|minimal"
    }
    lessons {
        bigint id PK
        bigint unit_id FK
        varchar title
        longtext content
        longtext content_translation
        text code_example
        int position "UK(unit_id,position)"
    }
    questions {
        bigint id PK
        bigint lesson_id FK
        enum type
        text question
        text question_translation
        json options
        json answer_key
        text explanation
        text explanation_translation
        int position
    }
    lesson_attempts {
        bigint id PK
        bigint user_id FK
        bigint lesson_id FK
        int attempt_number
        int total_questions
        int correct_count
        decimal accuracy
        boolean passed
        int xp_earned
        int translation_open_count
        timestamp started_at
        timestamp completed_at
    }
    answer_attempts {
        bigint id PK
        bigint lesson_attempt_id FK
        bigint question_id FK
        json answer
        boolean is_correct
        boolean is_retry
    }
    terms {
        bigint id PK
        varchar term UK
        varchar slug UK
        varchar meaning
        text definition
        text example
    }
    lesson_term {
        bigint lesson_id PK, FK
        bigint term_id PK, FK
    }
    user_terms {
        bigint id PK
        bigint user_id FK
        bigint term_id FK
        tinyint box
        boolean mastered
        enum source "manual|lesson"
        date next_review_at
        datetime last_reviewed_at
        timestamp mastered_at "usulan"
    }
    review_sessions {
        bigint id PK
        bigint user_id FK
        int total_terms
        int correct_count
        int xp_earned
        timestamp started_at
        timestamp completed_at
    }
    review_answers {
        bigint id PK
        bigint review_session_id FK
        bigint user_term_id FK
        boolean is_correct
        tinyint box_before
        tinyint box_after
    }
    daily_activities {
        bigint id PK
        bigint user_id FK
        date date "UK(user_id,date)"
        int lessons_passed
        int reviews_completed
        int xp_earned
        boolean goal_reached
    }
    badges {
        bigint id PK
        varchar code UK
        varchar name
        varchar description
        varchar icon
    }
    user_badges {
        bigint id PK
        bigint user_id FK
        bigint badge_id FK
        timestamp earned_at
    }
    translation_logs {
        bigint id PK
        bigint lesson_attempt_id FK
        bigint question_id FK
        bigint term_id FK
        enum context
        timestamp created_at
    }
```

## B.2 Arsitektur

```mermaid
flowchart TB
    subgraph Klien["Browser (ponsel / laptop)"]
        R["React + Inertia.js<br/>pages, components/Question<br/>axios (JSON) / router (Inertia)"]
    end
    subgraph VPS["VPS: Nginx + HTTPS (Let's Encrypt)"]
        subgraph APP["Laravel (PHP-FPM)"]
            MW["Middleware: web (session, CSRF), HandleInertiaRequests, auth, learner, throttle"]
            C["Controller + FormRequest + Policy<br/>LearnController, LessonController, LessonAttemptController,<br/>DictionaryController, ReviewController, DashboardController, ProfileController, PasswordController"]
            F["Filament panel /admin<br/>Resources + Widgets (Livewire internal)"]
            S["Service layer app/Services<br/>AnswerChecker, LessonCompletionService, XpService, StreakService,<br/>LeitnerService, BadgeService, ProgressService, TranslationService, AdminStatisticsService"]
            M["Model Eloquent app/Models"]
        end
        DB[("MySQL 8: chillcode")]
        BK["cron: backup mysqldump"]
    end
    R -- "HTTPS: visit Inertia / POST JSON" --> MW --> C --> S --> M --> DB
    MW --> F --> S
    F --> M
    BK -. dump .-> DB
```

## B.3 Sequence menyelesaikan pelajaran

```mermaid
sequenceDiagram
    actor L as Learner
    participant UI as Lessons/Show.tsx
    participant PC as LessonAttemptController
    participant PJ as AnswerChecker
    participant MCS as LessonCompletionService
    participant XP as XpService
    participant ST as StreakService
    participant LS as LeitnerService
    participant BS as BadgeService
    participant DB as MySQL
    L->>UI: Mulai Latihan
    UI->>PC: POST lessons.start
    PC->>DB: insert lesson_attempts
    PC-->>UI: attempt_id, questions (tanpa answer_key)
    loop setiap soal (+ ulangan sekali)
        UI->>PC: POST attempts.answer
        PC->>PJ: check(question, answer)
        PJ-->>PC: CheckResult
        PC->>DB: insert answer_attempts (is_retry)
        PC-->>UI: is_correct, explanation, correct_answer, retry
    end
    UI->>PC: POST attempts.complete
    PC->>MCS: complete(attempt)
    MCS->>DB: BEGIN, update lesson_attempts (accuracy, passed)
    MCS->>XP: forLessonCompletion()
    opt passed
        MCS->>ST: recordActivity(user, lesson)
        MCS->>LS: add(user, term, lesson)
    end
    MCS->>BS: evaluate(user, attempt)
    MCS->>DB: COMMIT
    PC-->>UI: accuracy, passed, xp, level_up, new_badges, next_lesson
```
