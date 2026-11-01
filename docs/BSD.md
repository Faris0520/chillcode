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
| Acuan | Proposal UTS RPL Kelompok 7, `docs/PRD.md` v1.1, issue GitHub #2 sampai #34 (dibaca 1 November 2026), dokumen IPD ChillCode v1.0 |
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
- Terjemahan bertingkat per unit: Unit 1 `penuh`, Unit 2-3 `sebagian` (tombol "Lihat terjemahan"), Unit 4 `minimal`; pembukaan manual dicatat.
- Kamus global sekitar 40 istilah, kamus pribadi, review Leitner 5 kotak (interval 1, 2, 4, 7, 14 hari).
- XP, level, target harian, streak, 8 lencana; dashboard dan profil; statistik ringkas admin.

# 2. Gambaran Arsitektur Backend

## 2.1 Gaya arsitektur

ChillCode adalah *layered monolith* Laravel dengan pola MVC dan service layer:

| Lapisan | Isi | Lokasi |
|-------------|-------------------------------------------------------|----------------------------------|
| Presentasi pengguna | Halaman React via Inertia.js (Vite, `.jsx`, Tailwind CSS, Ziggy, @dnd-kit) | `resources/js/Pages`, `resources/js/Components`, `resources/js/Layouts` |
| Presentasi admin | Filament panel `admin` di `/admin` (Livewire hanya dependensi internal Filament) | `app/Filament/Resources`, `app/Filament/Widgets` |
| HTTP | Route, middleware, FormRequest, Policy, Controller, API Resource (untuk bentuk JSON soal) | `routes/web.php`, `app/Http/*`, `app/Policies` |
| Domain | Service class berisi aturan bisnis (penilaian, kelulusan, XP, streak, Leitner, lencana, progres, terjemahan, statistik) | `app/Services` |
| Data | Model Eloquent, enum, migration, seeder | `app/Models`, `app/Enums`, `database/*` |
| Penyimpanan | MySQL 8 (produksi), SQLite in-memory (test) | VPS |

Aturan: controller tipis. Controller memvalidasi input (FormRequest), mengotorisasi (Policy/middleware), memanggil service, lalu mengembalikan `Inertia::render()` atau `response()->json()`. Aturan bisnis tidak ditulis di controller, komponen React, atau resource Filament (standar kode tim).

![Gambar 1. Arsitektur backend ChillCode](diagram/arsitektur.png){height=17cm}

## 2.2 Daftar service

| Service (`App\Services`) | Tanggung jawab | Method utama (dari issue) | Issue |
|----------------|---------------------------------------|---------------------------------------------|-------|
| `PeriksaJawaban` | Menilai jawaban 4 tipe soal secara deterministik | `periksa(Pertanyaan, array $jawaban): HasilPemeriksaan` | #14 |
| `MateriCompletionService` | Menutup percobaan: akurasi, lulus, lalu memanggil XP, streak, Leitner, lencana dalam satu transaksi; idempoten | `selesaikan(PercobaanMateri): HasilPenyelesaian`, `hitungAkurasi()`, konstanta `BATAS_LULUS = 70` | #16 |
| `XpService` | XP materi dan review, level | `hitungUntukMateri()`, `untukPenyelesaianMateri()`, `untukReview()`, `tambah()`, `level()` | #22 |
| `StreakService` | Aktivitas harian WIB, target harian, streak | `catatAktivitas()`, `streakEfektif()`, `aktivitasHariIni()`, `riwayat()` | #23 |
| `LeitnerService` | Kamus pribadi dan jadwal review 5 kotak | `tambahkan()`, `jatuhTempo()`, `jumlahJatuhTempo()`, `catatJawaban()`, konstanta `INTERVAL`, `MAKS_PER_SESI = 10` | #20 |
| `BadgeService` | Evaluasi dan pemberian 8 lencana tanpa duplikasi | `evaluasi()`, `berikan()`, konstanta `STREAK_ON_FIRE = 3`, `STREAK_WEEK = 7`, `ISTILAH_COLLECTOR = 20`, `XP_TARGET = 500` | #24 |
| `ProgresService` | Status materi (terkunci, terbuka, lulus), hak akses, materi berikutnya | `statusMateri()`, `bisaAkses()`, `materiBerikutnya()` | #11 |
| `TerjemahanService` | Tingkat terjemahan per materi, penyorotan istilah kunci | `tingkatUntuk()`, `sorotIstilah()` | #15 |
| `StatistikAdminService` | Ringkasan penggunaan dan 5 materi tersulit untuk widget admin | `ringkasan()`, `materiTersulit(int $limit = 5)` | #27 |

DTO pendukung: `HasilPemeriksaan` (`benar`, `penjelasan`, `jawabanBenar`) dan `HasilPenyelesaian` (`akurasi`, `lulus`, `xp`, `badgesBaru`, `materiBerikutnya`). Enum: `App\Enums\StatusMateri` (`terkunci`, `terbuka`, `lulus`).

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
| Tabel | snake_case, jamak. Nama domain berbahasa Indonesia mengikuti pluralisasi Laravel (+s). Pengecualian yang ditetapkan issue #4: `materi_attempts`, `aktivitas_harian`, pivot `materi_istilah` | `materis`, `pertanyaans`, `istilahs`, `user_istilahs` |
| Model | PascalCase tunggal; set `$table` bila nama tabel tidak standar | `PercobaanMateri` (`$table = 'materi_attempts'`), `AktivitasHarian` (`$table = 'aktivitas_harian'`) |
| Kolom | snake_case; FK `<tabel_tunggal>_id`; boolean berupa kata sifat/kata kerja (`lulus`, `benar`, `dikuasai`, `is_ulangan`) | `materi_attempt_id`, `next_review_at` |
| Nilai enum | huruf kecil snake_case | `penuh`, `multiple_choice`, `pelajaran` |
| Route | nama sesuai issue, URI berbahasa Inggris, nama route berbahasa Indonesia | `/dictionary` bernama `kamus` |
| Service | `App\Services\<Nama>` | `LeitnerService` |

## 3.2 Timestamps dan soft delete

- Semua tabel domain memakai `created_at` dan `updated_at` (`$table->timestamps()`), kecuali pivot `materi_istilah` (tanpa timestamps) dan tabel log yang hanya memakai `created_at`.
- Kolom waktu proses (`started_at`, `completed_at`, `earned_at`, `last_reviewed_at`) diisi eksplisit oleh service.
- **Soft delete tidak dipakai** pada MVP (tidak disebut di issue). Integritas data histori dijaga dengan FK `restrict` (Bagian 4.2). **Asumsi.**

## 3.3 Zona waktu dan tanggal

- `APP_TIMEZONE=Asia/Jakarta` (issue #3). Laravel menulis `timestamp`/`datetime` dalam zona aplikasi (WIB). **Asumsi**: koneksi MySQL memakai opsi `timezone` `+07:00` di `config/database.php` agar `NOW()` di MySQL konsisten.
- Kolom bertipe `date` yang bermakna "hari kalender WIB": `aktivitas_harian.tanggal`, `users.last_streak_date`, `user_istilahs.next_review_at`. Nilainya dihitung dengan `now('Asia/Jakarta')->toDateString()` atau `now('Asia/Jakarta')->startOfDay()`, bukan 24 jam bergulir.
- Test memakai `Carbon::setTestNow()` untuk kasus batas tengah malam (23:59 dan 00:01 WIB; 23:30 UTC sama dengan 06:30 WIB hari berikutnya).

## 3.4 Tipe data

| Kebutuhan | Tipe MySQL | Migration Laravel |
|--------------------|------------------------------------------|--------------------------------------|
| Primary key | `BIGINT UNSIGNED AUTO_INCREMENT` | `$table->id()` |
| Foreign key | `BIGINT UNSIGNED` + constraint | `$table->foreignId('x_id')->constrained()` |
| Teks pendek | `VARCHAR(n)` | `string('kolom', n)` |
| Konten Markdown | `LONGTEXT` | `longText()` |
| Penghitung | `INT UNSIGNED` / `TINYINT UNSIGNED` | `unsignedInteger()` / `unsignedTinyInteger()` |
| Persentase | `DECIMAL(5,2)` | `decimal('akurasi', 5, 2)` |
| Pilihan tetap | `ENUM` di MySQL (di SQLite menjadi `VARCHAR` + `CHECK`) | `enum('kolom', [...])` |
| Payload soal/jawaban | `JSON` (SQLite: `TEXT`) | `json()` + cast `array` |
| Boolean | `TINYINT(1)` | `boolean()` |

Charset `utf8mb4`, collation `utf8mb4_unicode_ci` (bawaan Laravel). Pencarian kamus case-insensitive memanfaatkan collation `_ci` di MySQL; di SQLite, `LIKE` sudah case-insensitive untuk huruf ASCII.

# 4. ERD

## 4.1 Diagram

Diagram berikut dirender dari kode mermaid di Lampiran B. Tabel bertanda **Usulan** (`review_jawabans`, `log_terjemahans`, kolom `dikuasai_at`) belum ada di issue #4.

![Gambar 3. ERD ChillCode](diagram/erd.png){width=16.5cm}

## 4.2 Tabel relasi

| No | Relasi | Kardinalitas | FK (tabel.kolom) | On delete | Relasi Eloquent |
|-----|--------------------|----------------|-------------------------|------------------|------------------------|
| R1 | units - materis | 1 : N | `materis.unit_id` -> `units.id` | RESTRICT (hapus unit bermateri ditolak, issue #7) | `Unit hasMany Materi` |
| R2 | materis - pertanyaans | 1 : N | `pertanyaans.materi_id` -> `materis.id` | CASCADE | `Materi hasMany Pertanyaan` |
| R3 | materis - istilahs | M : N via `materi_istilah` | `materi_istilah.materi_id`, `materi_istilah.istilah_id` | CASCADE (kedua sisi) | `Materi belongsToMany Istilah` |
| R4 | users - materi_attempts | 1 : N | `materi_attempts.user_id` -> `users.id` | CASCADE | `User hasMany PercobaanMateri` |
| R5 | materis - materi_attempts | 1 : N | `materi_attempts.materi_id` -> `materis.id` | RESTRICT (histori dijaga) | `PercobaanMateri belongsTo Materi` |
| R6 | materi_attempts - percobaan_jawabans | 1 : N | `percobaan_jawabans.materi_attempt_id` | CASCADE | `PercobaanMateri hasMany PercobaanJawaban` |
| R7 | pertanyaans - percobaan_jawabans | 1 : N | `percobaan_jawabans.pertanyaan_id` | RESTRICT (soal yang sudah dijawab tidak dapat dihapus) | `PercobaanJawaban belongsTo Pertanyaan` |
| R8 | users - user_istilahs | 1 : N | `user_istilahs.user_id` | CASCADE | `User hasMany UserIstilah` |
| R9 | istilahs - user_istilahs | 1 : N | `user_istilahs.istilah_id` | CASCADE | `UserIstilah belongsTo Istilah` |
| R10 | users - review_sessions | 1 : N | `review_sessions.user_id` | CASCADE | `User hasMany ReviewSession` |
| R11 | review_sessions - review_jawabans (Usulan) | 1 : N (maks 10) | `review_jawabans.review_session_id` | CASCADE | `ReviewSession hasMany ReviewJawaban` |
| R12 | user_istilahs - review_jawabans (Usulan) | 1 : N | `review_jawabans.user_istilah_id` | CASCADE | `ReviewJawaban belongsTo UserIstilah` |
| R13 | users - aktivitas_harian | 1 : N (maks 1 per tanggal) | `aktivitas_harian.user_id` | CASCADE | `User hasMany AktivitasHarian` |
| R14 | users - badges | M : N via `user_badges` | `user_badges.user_id`, `user_badges.badge_id` | CASCADE (kedua sisi) | `User belongsToMany Badge` (`withPivot('earned_at')`) |
| R15 | materi_attempts - log_terjemahans (Usulan) | 1 : N | `log_terjemahans.materi_attempt_id` | CASCADE | `PercobaanMateri hasMany LogTerjemahan` |
| R16 | pertanyaans - log_terjemahans (Usulan) | 0..1 : N | `log_terjemahans.pertanyaan_id` (nullable) | SET NULL | `LogTerjemahan belongsTo Pertanyaan` |
| R17 | istilahs - log_terjemahans (Usulan) | 0..1 : N | `log_terjemahans.istilah_id` (nullable) | SET NULL | `LogTerjemahan belongsTo Istilah` |

Pilihan `on delete` di atas adalah **Asumsi** (issue #4 tidak menyebutkannya), kecuali R1 yang diturunkan dari issue #7. Menghapus user (tidak ada fitur hapus akun di MVP) akan membersihkan seluruh data turunan user.

# 5. Kamus Data per Tabel

Kolom "Key/Indeks": PK = primary key, FK = foreign key, UK = unique, IDX = indeks biasa. "Null": Ya/Tidak. Semua tabel memakai engine InnoDB.

## 5.1 users

Model `User` (`implements FilamentUser`; `isAdmin()`, `isLearner()`, `canAccessPanel()`). Kolom tambahan ditulis di migration bawaan `0001_01_01_000000_create_users_table` sebelum migrasi pertama dijalankan, atau di migration terpisah `add_gamifikasi_to_users_table` bila tabel sudah ada.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|-----------------|-------|-----------|------------|----------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| name | VARCHAR(255) | Tidak | - | | Nama tampilan. Validasi `required, string, max:100` (#5) |
| email | VARCHAR(255) | Tidak | - | UK | Email login, unik |
| email_verified_at | TIMESTAMP | Ya | NULL | | Bawaan Laravel, tidak dipakai (verifikasi email di luar cakupan) |
| password | VARCHAR(255) | Tidak | - | | Hash bcrypt (cast `hashed`), tidak pernah dikirim ke klien |
| role | ENUM('learner','admin') | Tidak | 'learner' | IDX | Registrasi publik selalu `learner`; admin hanya dari `AdminSeeder` |
| xp | INT UNSIGNED | Tidak | 0 | | Total XP |
| level | INT UNSIGNED | Tidak | 1 | | `floor(xp/100)+1`, disimpan ulang oleh `XpService::tambah()` |
| current_streak | INT UNSIGNED | Tidak | 0 | | Streak tersimpan; tampilan memakai `StreakService::streakEfektif()` |
| longest_streak | INT UNSIGNED | Tidak | 0 | | Streak terpanjang |
| last_streak_date | DATE | Ya | NULL | | Tanggal WIB terakhir target harian tercapai |
| daily_goal | TINYINT UNSIGNED | Tidak | 1 | | Target harian, 1-5 aktivitas (ubah lewat profil) |
| remember_token | VARCHAR(100) | Ya | NULL | | Bawaan Laravel ("ingat saya") |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | `created_at` ditampilkan sebagai tanggal bergabung |

## 5.2 units

Model `Unit`; `hasMany(Materi)`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|----------------------|-------|-----------------|------------|---------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| judul | VARCHAR(150) | Tidak | - | | Judul unit (#7: max 150) |
| deskripsi | TEXT | Ya | NULL | | |
| urutan | INT UNSIGNED | Tidak | - | UK | Urutan global unit (1-4) |
| tingkat_terjemahan | ENUM('penuh','sebagian','minimal') | Tidak | tanpa default (wajib diisi) | | Seeder: Unit 1 `penuh`, Unit 2-3 `sebagian`, Unit 4 `minimal` |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.3 materis

Model `Materi` (pelajaran); `belongsTo(Unit)`, `hasMany(Pertanyaan)`, `belongsToMany(Istilah, 'materi_istilah')`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------|-------|-----------|-------------------|---------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| unit_id | BIGINT UNSIGNED | Tidak | - | FK -> units.id (RESTRICT); UK(unit_id, urutan) | |
| judul | VARCHAR(255) | Tidak | - | | Panjang: **Asumsi** |
| konten | LONGTEXT | Tidak | - | | Materi Markdown berbahasa Inggris (150-300 kata), dirender `Str::markdown($konten, ['html_input' => 'strip'])` |
| konten_terjemahan | LONGTEXT | Ya | NULL | | Terjemahan Indonesia; tidak dikirim ke klien bila tingkat `minimal` |
| contoh_kode | TEXT | Ya | NULL | | Contoh Python 3, maks sekitar 15 baris |
| urutan | INT UNSIGNED | Tidak | - | bagian UK(unit_id, urutan) | Urutan dalam unit (1-3); urutan global = (`units.urutan`, `materis.urutan`) |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.4 pertanyaans

Model `Pertanyaan`; cast `opsi`, `kunci_jawaban` -> `array`. Format JSON per tipe dijelaskan di Bagian 6.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------------------|-------|-----------|--------------------|----------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| materi_id | BIGINT UNSIGNED | Tidak | - | FK -> materis.id (CASCADE); IDX(materi_id, urutan) | |
| tipe | ENUM('multiple_choice','arrange_code','fill_blank','find_bug') | Tidak | - | | |
| pertanyaan | TEXT | Tidak | - | | Teks soal (Inggris). Untuk `fill_blank` memuat penanda `___` |
| pertanyaan_terjemahan | TEXT | Ya | NULL | | |
| opsi | JSON | Ya | NULL | | Opsi atau baris kode; NULL untuk `fill_blank` |
| kunci_jawaban | JSON | Tidak | - | | **Tidak pernah dikirim ke browser** |
| penjelasan | TEXT | Tidak | - | | Ditampilkan setelah menjawab (benar maupun salah) |
| penjelasan_terjemahan | TEXT | Ya | NULL | | |
| urutan | INT UNSIGNED | Tidak | - | bagian IDX | Urutan dalam materi |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.5 materi_attempts

Model `PercobaanMateri` (`$table = 'materi_attempts'`). Status lulus materi diturunkan dari tabel ini (`lulus = true`); **tidak ada tabel progres terpisah**.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------|-------|-----------|---------------------------|--------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); IDX(user_id, materi_id, lulus) | |
| materi_id | BIGINT UNSIGNED | Tidak | - | FK -> materis.id (RESTRICT); IDX(materi_id, completed_at) | |
| nomor_percobaan | INT UNSIGNED | Tidak | - | UK(user_id, materi_id, nomor_percobaan) (disarankan) | Jumlah percobaan user di materi + 1 |
| total_soal | INT UNSIGNED | Tidak | - | | Jumlah soal materi saat percobaan dibuat |
| jumlah_benar | INT UNSIGNED | Tidak | 0 | | Benar pada putaran pertama (`is_ulangan = false`) |
| akurasi | DECIMAL(5,2) | Ya | NULL | | 0.00-100.00; NULL selama belum selesai |
| lulus | BOOLEAN | Ya | NULL | | NULL = belum selesai; `true` bila akurasi >= 70 |
| xp_diperoleh | INT UNSIGNED | Tidak | 0 | | Diisi `XpService::untukPenyelesaianMateri()` |
| jumlah_buka_terjemahan | INT UNSIGNED | Tidak | 0 | | Penghitung pembukaan terjemahan manual (#15) |
| started_at | TIMESTAMP | Tidak | - | | |
| completed_at | TIMESTAMP | Ya | NULL | | NULL = percobaan ditinggalkan/berjalan, tidak dihitung |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.6 percobaan_jawabans

Model `PercobaanJawaban`; cast `jawaban` -> `array`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|-----------|-------|-----------|-----------------------|----------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| materi_attempt_id | BIGINT UNSIGNED | Tidak | - | FK -> materi_attempts.id (CASCADE) | |
| pertanyaan_id | BIGINT UNSIGNED | Tidak | - | FK -> pertanyaans.id (RESTRICT) | Harus milik materi percobaan (divalidasi `JawabSoalRequest`) |
| jawaban | JSON | Tidak | - | | Payload jawaban learner (Bagian 6) |
| benar | BOOLEAN | Tidak | - | | Hasil `PeriksaJawaban` |
| is_ulangan | BOOLEAN | Tidak | false | UK(materi_attempt_id, pertanyaan_id, is_ulangan) (disarankan) | Ditentukan server: `true` bila soal sudah pernah dijawab di percobaan ini. Unik ini membatasi maksimal 2 jawaban per soal; jawaban ketiga ditolak 422 |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.7 istilahs

Model `Istilah`; `belongsToMany(Materi, 'materi_istilah')`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|-----------------|---------------|-------|-----------|------------------|--------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| istilah | VARCHAR(100) | Tidak | - | UK | Istilah Inggris, contoh `variable` |
| slug | VARCHAR(120) | Tidak | - | UK | Otomatis dari `istilah`; panjang: **Asumsi** |
| arti | VARCHAR(255) | Tidak | - | IDX (disarankan, pencarian) | Arti Indonesia |
| definisi | TEXT | Tidak | - | | Definisi Inggris |
| contoh | TEXT | Ya | NULL | | Boleh berisi kode |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.8 materi_istilah (pivot)

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|------------|---------------|-------|---------|-------------------------------------------|------------------|
| materi_id | BIGINT UNSIGNED | Tidak | - | PK gabungan; FK -> materis.id (CASCADE) | |
| istilah_id | BIGINT UNSIGNED | Tidak | - | PK gabungan; FK -> istilahs.id (CASCADE); IDX(istilah_id) | 3-4 istilah per materi |

## 5.9 user_istilahs

Model `UserIstilah`; cast `next_review_at` -> `date`. Satu baris per pasangan user-istilah (kamus pribadi + status Leitner).

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|----------------|-------|-----------|----------------------------|-------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); UK(user_id, istilah_id); IDX(user_id, dikuasai, next_review_at) | |
| istilah_id | BIGINT UNSIGNED | Tidak | - | FK -> istilahs.id (CASCADE) | |
| kotak | TINYINT UNSIGNED | Tidak | 1 | | Kotak Leitner 1-5 |
| dikuasai | BOOLEAN | Tidak | false | | `true` setelah benar di kotak 5; keluar dari jadwal |
| sumber | ENUM('manual','pelajaran') | Tidak | - | | `manual` dari kamus, `pelajaran` dari materi lulus. Hanya `manual` yang boleh dihapus learner |
| next_review_at | DATE | Tidak | - | | Tanggal WIB jatuh tempo (lihat Bagian 8.5 dan 14) |
| last_reviewed_at | DATETIME | Ya | NULL | | Diisi `catatJawaban()` |
| dikuasai_at | TIMESTAMP | Ya | NULL | | **Usulan**: waktu istilah dikuasai (PRD menyebut "waktu dikuasai"; issue #4 hanya punya `dikuasai`) |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | `created_at` = waktu masuk kamus pribadi |

## 5.10 review_sessions

Model `App\Models\ReviewSession`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|------------------|----------------|-------|-----------|---------------------------|-----------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); IDX(user_id, completed_at) | |
| total_istilah | TINYINT UNSIGNED | Tidak | - | | 1-10 kartu |
| jumlah_benar | TINYINT UNSIGNED | Tidak | 0 | | Diisi saat selesai |
| xp_diperoleh | INT UNSIGNED | Tidak | 0 | | +10 sekali saat selesai |
| started_at | TIMESTAMP | Tidak | - | | |
| completed_at | TIMESTAMP | Ya | NULL | | Penanda idempotensi `review.selesai` |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.11 review_jawabans (Usulan)

Model `ReviewJawaban`. **Usulan** agar aturan issue #21 ("item harus termasuk sesi dan belum dijawab di sesi ini, 422 bila ganda") dan ringkasan `naik_kotak` dapat diverifikasi di server. Baris dibuat saat `review.mulai` (satu per kartu, `benar = NULL`), lalu diisi saat `review.jawab`. Alternatif tanpa tabel baru: kolom JSON `user_istilah_ids` di `review_sessions` (lebih sederhana, kurang terlacak). **Perlu dikonfirmasi.**

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|--------------|-------|-----------|-----------------------------------|--------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| review_session_id | BIGINT UNSIGNED | Tidak | - | FK -> review_sessions.id (CASCADE); UK(review_session_id, user_istilah_id) | |
| user_istilah_id | BIGINT UNSIGNED | Tidak | - | FK -> user_istilahs.id (CASCADE) | |
| benar | BOOLEAN | Ya | NULL | | NULL = belum dijawab |
| kotak_sebelum | TINYINT UNSIGNED | Tidak | - | | Kotak saat kartu diambil |
| kotak_sesudah | TINYINT UNSIGNED | Ya | NULL | | Kotak setelah dijawab |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | `updated_at` = waktu menjawab |

## 5.12 aktivitas_harian

Model `AktivitasHarian` (`$table = 'aktivitas_harian'`); cast `tanggal` -> `date`.

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|------------|-------|-----------|---------------------|---------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| user_id | BIGINT UNSIGNED | Tidak | - | FK -> users.id (CASCADE); UK(user_id, tanggal) | |
| tanggal | DATE | Tidak | - | bagian UK; IDX(tanggal) | Tanggal kalender WIB (`activity_date` di PRD) |
| materi_selesai | INT UNSIGNED | Tidak | 0 | | Jumlah percobaan materi selesai hari itu (lihat Bagian 14 tentang lulus/tidak) |
| review_selesai | INT UNSIGNED | Tidak | 0 | | Jumlah sesi review selesai hari itu |
| xp_diperoleh | INT UNSIGNED | Tidak | 0 | | XP hari itu (ditambah `XpService::tambah()`) |
| target_tercapai | BOOLEAN | Tidak | false | | `(materi_selesai + review_selesai) >= users.daily_goal` |
| created_at, updated_at | TIMESTAMP | Ya | NULL | | |

## 5.13 badges

Model `Badge`. Diisi `BadgeSeeder` (8 baris, `kode` tetap).

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|--------------|--------------|-------|-----------|------------|---------------------------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| kode | VARCHAR(50) | Tidak | - | UK | `hello_world`, `perfect_run`, `on_fire`, `week_warrior`, `unit_clear`, `pythonista`, `word_collector`, `xp_500` |
| nama | VARCHAR(100) | Tidak | - | | |
| deskripsi | VARCHAR(255) | Tidak | - | | Syarat, ditampilkan di profil |
| ikon | VARCHAR(255) | Ya | NULL | | Nama ikon/path aset |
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

## 5.15 log_terjemahans (Usulan)

Model `LogTerjemahan`. Issue #15 hanya menambah penghitung `materi_attempts.jumlah_buka_terjemahan`. Penghitung itu cukup untuk evaluasi per percobaan, tetapi **tidak cukup** untuk BR-12 ("rasio soal dijawab tanpa membuka terjemahan"), karena tidak diketahui soal mana yang dibuka terjemahannya. Tabel ini **diusulkan** sebagai log pembukaan terjemahan manual; penghitung tetap dipertahankan agar kompatibel dengan issue #15 dan #32. **Perlu dikonfirmasi.**

| Nama | Tipe | Null | Default | Key/Indeks | Keterangan |
|----------------|-------------------|-------|----------------|---------------------------|--------------------------------|
| id | BIGINT UNSIGNED | Tidak | auto increment | PK | |
| materi_attempt_id | BIGINT UNSIGNED | Tidak | - | FK -> materi_attempts.id (CASCADE); IDX(materi_attempt_id, pertanyaan_id) | |
| konteks | ENUM('materi','soal','penjelasan','istilah') | Tidak | - | | Sesuai prop `konteks` komponen `Terjemahan.jsx`; `istilah` = popover tingkat minimal |
| pertanyaan_id | BIGINT UNSIGNED | Ya | NULL | FK -> pertanyaans.id (SET NULL) | Diisi untuk konteks `soal`/`penjelasan` |
| istilah_id | BIGINT UNSIGNED | Ya | NULL | FK -> istilahs.id (SET NULL) | Diisi untuk konteks `istilah` |
| created_at | TIMESTAMP | Tidak | CURRENT_TIMESTAMP | | Tanpa `updated_at` (log append-only) |

Pembukaan sebelum percobaan dimulai (tahap materi) tetap dikirim sebagai angka `jumlah_buka_terjemahan` pada `POST materi.mulai` (issue #15) dan dicatat sebagai baris `konteks = materi` sejumlah angka itu. **Asumsi.**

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

- `opsi` dan `pertanyaan` dikirim ke browser melalui `App\Http\Resources\PertanyaanResource` (field: `id`, `tipe`, `pertanyaan`, `pertanyaan_terjemahan` bila tingkat mengizinkan, `opsi`, `urutan`). `kunci_jawaban` dan `penjelasan` **tidak** ikut; penjelasan baru dikirim di respons `percobaan.jawab`.
- Komponen React hanya mengumpulkan jawaban dan memanggil `onSubmit(jawaban)`; penilaian di server (`PeriksaJawaban`).
- Payload rusak (key hilang, tipe salah) dinilai `benar = false` tanpa exception ke UI. Tipe soal tidak dikenal melempar `InvalidArgumentException` (bug data, bukan input learner).
- Validasi saat admin menyimpan soal dilakukan di form Filament (#7) dan diuji ulang oleh `tests/Feature/KontenValidTest.php` (#17, #26).
- Field `contoh_jawaban_klien` pada contoh di bawah hanya ilustrasi payload yang dikirim browser, bukan kolom tabel.

## 6.1 multiple_choice

| Bagian | Format |
|-----------------------------|-----------------------------------------------------------------------|
| `opsi` | array string, urutan tampil tetap |
| `kunci_jawaban` | `{"index": n}`, 0-based |
| Payload `jawaban` dari klien | `{"index": n}` |
| Validasi admin | `opsi` minimal 2 string tidak kosong (**Asumsi**: 2-6, umumnya 4); `0 <= index < count(opsi)` |
| Penilaian | benar jika `(int) jawaban.index === kunci_jawaban.index` |
| `jawaban_benar` di respons | `{"index": n}` |

```json
{
  "tipe": "multiple_choice",
  "pertanyaan": "What does the print() function do?",
  "opsi": [
    "Reads input from the keyboard",
    "Displays output on the screen",
    "Stores a value in a variable",
    "Stops the program"
  ],
  "kunci_jawaban": { "index": 1 },
  "contoh_jawaban_klien": { "index": 1 }
}
```

## 6.2 arrange_code

| Bagian | Format |
|----------------|------------------------------------------------------------------------------------|
| `opsi` | array baris kode (urutan acak, termasuk indentasi awal) |
| `kunci_jawaban` | `{"urutan": ["baris benar 1", "..."]}` |
| Payload `jawaban` | `{"urutan": ["...", "..."]}` |
| Validasi admin | `kunci_jawaban.urutan` berisi baris yang sama persis dengan `opsi` (sama sebagai multiset); minimal 2 baris; hanya satu urutan valid (#17) |
| Penilaian | benar jika urutan identik setelah tiap baris di-`rtrim` (spasi akhir diabaikan, indentasi awal tetap dibandingkan) |
| `jawaban_benar` | `{"urutan": [...]}` (**Asumsi** bentuk respons) |
| Catatan UI | Klien mengacak sekali saat komponen dimuat; drag-and-drop @dnd-kit (pointer + touch) dengan tombol naik/turun sebagai fallback |

```json
{
  "tipe": "arrange_code",
  "pertanyaan": "Arrange the lines so the program prints Adult when age is 18 or more.",
  "opsi": [
    "    print(\"Adult\")",
    "age = 20",
    "if age >= 18:"
  ],
  "kunci_jawaban": {
    "urutan": ["age = 20", "if age >= 18:", "    print(\"Adult\")"]
  },
  "contoh_jawaban_klien": {
    "urutan": ["age = 20", "if age >= 18:", "    print(\"Adult\")  "]
  }
}
```

Contoh jawaban di atas dinilai benar karena spasi di akhir baris ketiga diabaikan.

## 6.3 fill_blank

| Bagian | Format |
|---------------|--------------------------------------------------------------------------------------|
| `pertanyaan` | memuat satu atau lebih penanda `___` (tiga garis bawah) |
| `opsi` | `null` |
| `kunci_jawaban` | `{"jawaban": [["variasi1", "variasi2"], ["..."]]}`: satu array per blank, berisi semua variasi yang diterima |
| Payload `jawaban` | `{"jawaban": ["isian blank 1", "isian blank 2"]}` |
| Validasi admin | jumlah `___` di `pertanyaan` = jumlah elemen `kunci_jawaban.jawaban`; tiap elemen array string tidak kosong |
| Penilaian | tiap isian di-`trim` dan spasi ganda dijadikan satu; perbandingan **case-sensitive**; blank ke-i benar jika cocok dengan salah satu variasi `kunci_jawaban.jawaban[i]`; semua blank harus benar |
| `jawaban_benar` | `{"jawaban": ["variasi pertama tiap blank"]}` (**Asumsi**) |

```json
{
  "tipe": "fill_blank",
  "pertanyaan": "Complete the code so it prints the numbers 0, 1, and 2:\nfor i in ___(3):\n    ___(i)",
  "opsi": null,
  "kunci_jawaban": { "jawaban": [["range"], ["print"]] },
  "contoh_jawaban_klien": { "jawaban": [" range ", "print"] }
}
```

Contoh di atas benar (spasi tepi diabaikan). Isian `"Print"` dinilai salah karena perbandingan case-sensitive.

## 6.4 find_bug

| Bagian | Format |
|-----------------------------|-----------------------------------------------------------------------|
| `opsi` | array baris kode, ditampilkan bernomor mulai 1 |
| `kunci_jawaban` | `{"baris": n}`, **1-based** |
| Payload `jawaban` | `{"baris": n}` |
| Validasi admin | `1 <= baris <= count(opsi)` |
| Penilaian | benar jika `(int) jawaban.baris === kunci_jawaban.baris` |
| `jawaban_benar` | `{"baris": n}` |

```json
{
  "tipe": "find_bug",
  "pertanyaan": "Which line contains the bug?",
  "opsi": [
    "def greet(name):",
    "    message = \"Hello, \" + name",
    "    print(mesage)",
    "greet(\"Budi\")"
  ],
  "kunci_jawaban": { "baris": 3 },
  "contoh_jawaban_klien": { "baris": 3 }
}
```

Catatan konsistensi: PRD memakai nama payload berbahasa Inggris (`options`, `blocks`, `code_lines`, `line_index`). Dokumen ini mengikuti issue #4 (`opsi`, `kunci_jawaban`, `index` 0-based untuk pilihan ganda, `baris` 1-based untuk find_bug).

# 7. Indeks dan Constraint

## 7.1 Unique dan primary key

| Tabel | Constraint | Sumber | Tujuan |
|-----------------|------------------------------------|------------|-------------------------------------|
| users | UK(email) | #4, #5 | Email unik |
| units | UK(urutan) | #4 | Urutan unit tunggal |
| materis | UK(unit_id, urutan) | #4 | Urutan unik per unit |
| istilahs | UK(istilah), UK(slug) | #4, #8 | Istilah tidak duplikat |
| materi_istilah | PK(materi_id, istilah_id) | #4 | Tautan unik |
| user_istilahs | UK(user_id, istilah_id) | #4, #19 | Simpan dua kali tidak menduplikasi |
| aktivitas_harian | UK(user_id, tanggal) | #4, #23 | Satu baris per hari WIB |
| badges | UK(kode) | #4 | Kode lencana tetap |
| user_badges | UK(user_id, badge_id) | #4, #24 | Lencana tidak ganda |
| materi_attempts | UK(user_id, materi_id, nomor_percobaan) | Disarankan | Mencegah nomor percobaan ganda saat request paralel |
| percobaan_jawabans | UK(materi_attempt_id, pertanyaan_id, is_ulangan) | Disarankan | Maksimal 2 jawaban per soal per percobaan |
| review_jawabans | UK(review_session_id, user_istilah_id) | Usulan | Kartu unik per sesi |

Catatan reorder Filament: `->reorderable('urutan')` memperbarui baris satu per satu, sehingga UK(`unit_id`, `urutan`) dan UK(`urutan`) di `units` dapat memicu pelanggaran unik sementara saat dua baris bertukar urutan. Uji reorder di #7; bila gagal, pakai indeks biasa dan validasi keunikan di form. **Perlu dikonfirmasi.**

## 7.2 Foreign key

Lihat Bagian 4.2. Semua FK dibuat lewat `foreignId()->constrained()` dengan aksi `cascadeOnDelete()`, `restrictOnDelete()`, atau `nullOnDelete()` sesuai tabel relasi.

## 7.3 Indeks performa yang disarankan

| Tabel | Indeks | Query yang dilayani |
|----------------|--------------------------------|----------------------------------------------------|
| materi_attempts | IDX(user_id, materi_id, lulus) | `ProgresService::statusMateri()` (id materi lulus dalam satu query), cek `sudahPernahLulus` |
| materi_attempts | IDX(materi_id, completed_at) | `StatistikAdminService::materiTersulit()` |
| percobaan_jawabans | UK pada 7.1 (juga melayani lookup per percobaan) | Hitung akurasi, deteksi ulangan |
| user_istilahs | IDX(user_id, dikuasai, next_review_at) | `LeitnerService::jatuhTempo()`, `jumlahJatuhTempo()` (shared prop `reviewDue`) |
| review_sessions | IDX(user_id, completed_at) | Riwayat dan lencana |
| aktivitas_harian | IDX(tanggal) | Learner aktif 7 hari (statistik admin) |
| pertanyaans | IDX(materi_id, urutan) | Ambil soal berurutan |
| istilahs | IDX(arti) | Pencarian kamus (`istilah` sudah UK) |
| users | IDX(role) | Hitung learner |
| log_terjemahans | IDX(materi_attempt_id, pertanyaan_id) | Rasio tanpa terjemahan (BR-12) |

Volume data MVP kecil (12 materi, sekitar 96 soal, 10-15 peserta uji), sehingga indeks di atas cukup. Hindari N+1 dengan `with()`/`withCount()` (issue #11, #25).

# 8. Aturan Bisnis yang Memengaruhi Data

## 8.1 Peta aturan ke service

| ID | Aturan | Service/komponen | Tabel yang ditulis/dibaca |
|---------|--------------------------------------------|---------------------------|-------------------------|
| BR-01 | Materi pertama Unit 1 terbuka sejak registrasi; materi berikutnya terbuka setelah materi sebelumnya (urutan global) lulus; unit berikutnya terbuka setelah semua materi unit sebelumnya lulus | `ProgresService` (dipakai `BelajarController`, `MateriController@show`, `MateriCompletionService`) | baca `units`, `materis`, `materi_attempts` |
| BR-02 | Akurasi = benar pada putaran pertama / jumlah soal x 100; lulus >= 70%; boleh diulang; status lulus tidak hilang | `MateriCompletionService` | tulis `materi_attempts` |
| BR-03 | XP: lulus pertama +20, +2 per benar, +10 bila 100%; lulus ulang +5; tidak lulus 0 | `XpService` | tulis `users.xp/level`, `materi_attempts.xp_diperoleh`, `aktivitas_harian.xp_diperoleh` |
| BR-04 | Sesi review selesai +10 XP sekali | `XpService::untukReview()` via `ReviewController@selesai` | tulis `review_sessions.xp_diperoleh`, `users` |
| BR-05 | Level = floor(XP/100) + 1 | `XpService::level()` | `users.level` |
| BR-06 | Target harian tercapai dalam hari kalender WIB | `StreakService::catatAktivitas()` | `aktivitas_harian` |
| BR-07 | Streak +1 bila kemarin tercapai, selain itu 1; tampil 0 bila kemarin dan hari ini belum tercapai | `StreakService` | `users.current_streak`, `longest_streak`, `last_streak_date` |
| BR-08 | Terjemahan per tingkat unit; pembukaan manual dicatat | `TerjemahanService`, `MateriController`, `PercobaanMateriController@bukaTerjemahan` | baca `units`; tulis `materi_attempts.jumlah_buka_terjemahan`, `log_terjemahans` (Usulan) |
| BR-09 | Leitner 5 kotak, interval 1/2/4/7/14 hari; benar naik, salah ke kotak 1, benar di kotak 5 = dikuasai | `LeitnerService` | `user_istilahs` |
| BR-10 | Sesi review maks 10 istilah jatuh tempo | `LeitnerService::jatuhTempo()`, `ReviewController` | `review_sessions`, `review_jawabans` (Usulan) |
| BR-11 | 8 lencana | `BadgeService` | `badges`, `user_badges` |
| BR-12 | Dashboard: % istilah dikuasai, rasio soal dijawab tanpa membuka terjemahan | `DashboardController` + `LeitnerService`, `TerjemahanService` (method usulan `rasioTanpaTerjemahan()`) | baca `user_istilahs`, `percobaan_jawabans`, `log_terjemahans` |
| Ulangan soal | Soal salah diulang sekali di akhir (`is_ulangan`), jawaban ketiga ditolak 422; ulangan tidak memengaruhi akurasi | `PercobaanMateriController@jawab`, `MateriCompletionService` | `percobaan_jawabans` |

## 8.2 Kelulusan dan akurasi (BR-02)

```text
akurasi = round( jumlah_benar(is_ulangan = false) / total_soal x 100 , 2 )
lulus   = akurasi >= MateriCompletionService::BATAS_LULUS (70)
```

| Benar / total | Akurasi | Status |
|---------------------------------|-----------------------|--------------------------------------------|
| 8 / 8 | 100.00 | Lulus |
| 6 / 8 | 75.00 | Lulus |
| 7 / 10 | 70.00 | Lulus (tepat batas) |
| 5 / 8 | 62.50 | Tidak lulus |

Soal yang tidak dijawab pada putaran pertama dihitung salah (pembagi tetap `total_soal`). **Asumsi.**

Urutan `MateriCompletionService::selesaikan()` dalam `DB::transaction` (issue #16):

1. Jika `completed_at` sudah terisi, kembalikan hasil apa adanya (idempoten).
2. Hitung akurasi dan lulus; isi `jumlah_benar`, `akurasi`, `lulus`, `completed_at`.
3. `XpService::untukPenyelesaianMateri()`.
4. `StreakService::catatAktivitas($user, 'materi')`.
5. Bila lulus, `LeitnerService::tambahkan($user, $istilah, 'pelajaran')` untuk tiap istilah materi (istilah yang sudah ada tidak diubah).
6. `BadgeService::evaluasi($user, $percobaan)`.
7. `materiBerikutnya = ProgresService::materiBerikutnya()` atau `null`.

## 8.3 XP dan level (BR-03 sampai BR-05)

```text
sudahPernahLulus = ada materi_attempts lain (user, materi) dengan lulus = true
tidak lulus                         -> 0
lulus dan belum pernah lulus        -> 20 + 2 x jumlah_benar + (akurasi == 100 ? 10 : 0)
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

Contoh berurutan: learner baru lulus 3 materi pertama dengan skor 8/8, 6/8, 7/8 -> 46 + 32 + 34 = 112 XP -> level 2. Ditambah 1 sesi review -> 122 XP, level tetap 2. Respons JSON menyertakan `level_naik` (level baru atau `null`).

## 8.4 Target harian dan streak (BR-06, BR-07)

```text
tanggal = now('Asia/Jakarta')->toDateString()
aktivitas = firstOrCreate(user_id, tanggal); increment materi_selesai atau review_selesai
target_tercapai = (materi_selesai + review_selesai) >= users.daily_goal
saat target_tercapai berubah false -> true (pertama kali hari itu):
    last_streak_date == kemarin    -> current_streak + 1
    last_streak_date == hari ini   -> tetap
    lainnya / NULL                 -> current_streak = 1
    longest_streak = max(longest_streak, current_streak); last_streak_date = hari ini
streakEfektif = (last_streak_date >= kemarin) ? current_streak : 0     (tanpa job terjadwal)
```

Contoh (`daily_goal = 1`):

| Waktu (WIB) | Aktivitas | current_streak | Ditampilkan |
|------------------------|-------------------------|------------------------|---------------------------|
| Senin 23 Nov 2026 | 1 materi selesai | 1 | 1 |
| Selasa 24 Nov | 1 review + 1 materi | 2 (naik sekali per hari) | 2 |
| Rabu 25 Nov | tidak ada | 2 | 2 (kemarin tercapai) |
| Kamis 26 Nov pagi | belum ada aktivitas | 2 | 0 (kemarin dan hari ini belum) |
| Kamis 26 Nov 21:00 | 1 materi selesai | 1 (terlewat sehari) | 1 |

`longest_streak` tetap 2. Aktivitas pukul 23:59 dan 00:01 WIB tercatat pada dua tanggal berbeda.

## 8.5 Leitner (BR-09, BR-10)

```text
INTERVAL = [1 => 1, 2 => 2, 3 => 4, 4 => 7, 5 => 14]   (hari)
istilah baru     : kotak = 1, dikuasai = false, next_review_at = hari ini (issue #20)
benar, kotak < 5 : kotak = kotak + 1; next_review_at = hari ini + INTERVAL[kotak baru]
benar, kotak = 5 : dikuasai = true (dikuasai_at = now, Usulan); tidak lagi jatuh tempo
salah            : kotak = 1; dikuasai = false; next_review_at = hari ini + 1
jatuh tempo      : dikuasai = false AND next_review_at <= hari ini
urutan sesi      : next_review_at terlama, lalu kotak terendah; LIMIT 10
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

Perbedaan "istilah baru jatuh tempo hari ini" (issue #19, #20) dan "jatuh tempo besok" (BR-09 PRD/proposal) dicatat di Bagian 14.

## 8.6 Lencana (BR-11)

| Kode | Nama | Syarat (issue #24) | Data yang diperiksa |
|----------------|---------------|-----------------------------------------|-----------------------------|
| hello_world | Hello World | Lulus materi pertama kali (materi apa pun) | `materi_attempts.lulus` |
| perfect_run | Perfect Run | Akurasi 100% pada sebuah percobaan (tanpa ulangan) | `materi_attempts.akurasi` |
| on_fire | On Fire | Streak 3 hari | `users.current_streak >= 3` |
| week_warrior | Week Warrior | Streak 7 hari | `users.current_streak >= 7` |
| unit_clear | Unit Clear | Semua materi dalam satu unit lulus | `ProgresService` |
| pythonista | Pythonista | Seluruh 12 materi lulus | `ProgresService` |
| word_collector | Word Collector | Minimal 20 istilah di kamus pribadi | `count(user_istilahs) >= 20` |
| xp_500 | XP 500 | Total XP >= 500 | `users.xp` |

`BadgeService::evaluasi()` dipanggil setelah XP dan streak diperbarui, memakai `firstOrCreate` + UK, dan hanya mengembalikan lencana baru (`badges_baru`).

## 8.7 Indikator bahasa (BR-12)

```text
persen_dikuasai = count(user_istilahs WHERE dikuasai) / count(user_istilahs) x 100   (0 bila kosong)
rasio_tanpa_terjemahan = jawaban putaran pertama (is_ulangan = false, percobaan selesai)
                         yang TIDAK punya log_terjemahans (konteks soal) untuk pertanyaan_id itu
                         / seluruh jawaban putaran pertama
```

Contoh: 20 istilah di kamus, 5 dikuasai -> 25%. Dari 40 soal putaran pertama, 6 dibuka terjemahannya -> rasio 34/40 = 85%. Props dashboard di issue #25 belum memuat indikator ini; diusulkan prop `bahasa: {persen_dikuasai, rasio_tanpa_terjemahan}`. Untuk unit `penuh` terjemahan tampil otomatis, sehingga rasio hanya dihitung pada unit `sebagian` dan `minimal`. **Asumsi, perlu dikonfirmasi.**

# 9. Daftar Route dan Kontrak Aksi

## 9.1 Ringkasan route

Middleware "L" = `auth` + `learner` (grup `web`). Semua `POST/PATCH/PUT/DELETE` wajib token CSRF.

| No | Method | Path | Nama route | Controller@aksi | Akses | Respons |
|----|--------|----------------|----------------|----------------------------------------------|----------------|---------------|
| 1 | GET | `/` | - | Landing (**Asumsi**: halaman Inertia `Welcome` atau redirect ke `/login`/`/learn`) | Publik | Inertia |
| 2 | GET | `/register` | `register` | `Auth\RegisteredUserController@create` (starter kit; nama class **Asumsi**) | Guest | Inertia `Auth/Register` |
| 3 | POST | `/register` | - | `Auth\RegisteredUserController@store` | Guest | Redirect `/learn` |
| 4 | GET | `/login` | `login` | `Auth\AuthenticatedSessionController@create` | Guest | Inertia `Auth/Login` |
| 5 | POST | `/login` | - | `Auth\AuthenticatedSessionController@store` | Guest, throttle 5/menit | Redirect sesuai role |
| 6 | POST | `/logout` | `logout` | `Auth\AuthenticatedSessionController@destroy` | auth | Redirect `/` |
| 7 | GET | `/learn` | `learn` | `BelajarController@index` | L | Inertia `Belajar/Peta` |
| 8 | GET | `/lessons/{materi}` | `materi.show` | `MateriController@show` | L, materi terbuka | Inertia `Materi/Show` |
| 9 | POST | `/lessons/{materi}/attempts` | `materi.mulai` | `PercobaanMateriController@store` | L, materi terbuka | JSON |
| 10 | POST | `/attempts/{percobaan}/answers` | `percobaan.jawab` | `PercobaanMateriController@jawab` | L, `PercobaanMateriPolicy` | JSON |
| 11 | POST | `/attempts/{percobaan}/complete` | `percobaan.selesai` | `PercobaanMateriController@selesai` | L, policy | JSON |
| 12 | POST | `/attempts/{percobaan}/translation-views` | `percobaan.terjemahan` | `PercobaanMateriController@bukaTerjemahan` | L, policy | 204 |
| 13 | GET | `/dictionary` | `kamus` | `KamusController@index` | L | Inertia `Kamus/Index` |
| 14 | POST | `/dictionary/{istilah}` | `kamus.simpan` | `KamusController@simpan` | L | Redirect back + flash |
| 15 | DELETE | `/dictionary/{istilah}` | `kamus.hapus` | `KamusController@hapus` | L, hanya `sumber = manual` | Redirect back + flash |
| 16 | GET | `/review` | `review` | `ReviewController@index` | L | Inertia `Review/Index` |
| 17 | POST | `/review/sessions` | `review.mulai` | `ReviewController@mulai` | L | JSON |
| 18 | POST | `/review/sessions/{sesi}/answers` | `review.jawab` | `ReviewController@jawab` | L, `ReviewSessionPolicy` | JSON |
| 19 | POST | `/review/sessions/{sesi}/complete` | `review.selesai` | `ReviewController@selesai` | L, policy | JSON |
| 20 | GET | `/dashboard` | `dashboard` | `DashboardController@index` | L | Inertia `Dashboard` |
| 21 | GET | `/profile` | `profile` | `ProfileController@edit` | L | Inertia `Profile/Edit` |
| 22 | PATCH | `/profile` | `profile.update` | `ProfileController@update` | L | Redirect back + flash |
| 23 | PUT | `/password` | `password.update` | `PasswordController@update` | L | Redirect back + flash |
| 24 | GET | `/ui-preview` | - | Closure `Inertia::render('UiPreview')` | hanya `APP_ENV=local` | Inertia |
| 25 | semua | `/admin`, `/admin/*` | `filament.admin.*` | Filament panel `admin`: `UnitResource`, `MateriResource` (+ `PertanyaansRelationManager`, `IstilahsRelationManager`), `IstilahResource`, widget `StatistikRingkas`, `MateriTersulit` | `canAccessPanel()` = admin | Halaman Filament |

Route model binding: `{materi}` -> `Materi`, `{percobaan}` -> `PercobaanMateri`, `{istilah}` -> `Istilah`, `{sesi}` -> `ReviewSession`. Record tidak ditemukan -> 404.

## 9.2 Kontrak rinci

**Autentikasi (#5).** `POST /register` body `{name, email, password, password_confirmation}`; aturan `name required|string|max:100`, `email required|email|unique:users`, `password required|min:8|confirmed`; role selalu `learner`. `POST /login` body `{email, password, remember?}`. Redirect: admin -> `/admin`, learner -> `/learn`. Guest di halaman terlindungi -> `/login`. Learner membuka `/admin` -> 403. Admin membuka route L -> redirect `/admin` (`EnsureLearner`). Error validasi tampil per field (Inertia).

**`GET /learn` (learn).** Props:

```json
{ "units": [ { "id": 1, "judul": "Pengenalan Python", "urutan": 1,
  "jumlah_lulus": 1, "jumlah_materi": 3,
  "materis": [ { "id": 1, "judul": "Hello, print()", "urutan": 1, "status": "lulus" } ] } ] }
```

**`GET /lessons/{materi}` (materi.show).** Bila `ProgresService::bisaAkses()` false -> redirect ke `learn` + flash error (bukan 403, sesuai #12). Props: `materi` {`id`, `judul`, `konten_html`, `contoh_kode`, `tingkat_terjemahan`, `konten_terjemahan` (hanya `penuh`/`sebagian`)}, `istilahs` [{`id`, `istilah`, `arti`}], `jumlah_soal`. Tanpa `kunci_jawaban`. 404 bila materi tidak ada.

**`POST /lessons/{materi}/attempts` (materi.mulai).** Body `{jumlah_buka_terjemahan?: integer >= 0}`. Membuat `materi_attempts` (`nomor_percobaan`, `total_soal`, `started_at`). Respons 200 (**Asumsi**; 201 juga dapat dipakai):

```json
{ "percobaan_id": 57, "soal": [ { "id": 101, "tipe": "multiple_choice",
  "pertanyaan": "What does the print() function do?",
  "pertanyaan_terjemahan": "Apa fungsi print()?",
  "opsi": ["Reads input", "Displays output", "Stores a value", "Stops the program"], "urutan": 1 } ] }
```

Error: 403 bila materi terkunci (**Asumsi**, konsisten dengan `bisaAkses`), 422 bila `jumlah_buka_terjemahan` tidak valid.

**`POST /attempts/{percobaan}/answers` (percobaan.jawab).** `JawabSoalRequest`: `pertanyaan_id required|exists` dan milik materi percobaan; `jawaban required|array`. Policy: percobaan milik user dan `completed_at` NULL (selain itu 403). Server menentukan `is_ulangan`. Respons:

```json
{ "benar": false, "penjelasan": "print() displays output on the screen.",
  "penjelasan_terjemahan": "print() menampilkan keluaran di layar.",
  "jawaban_benar": { "index": 1 }, "ulangi": true }
```

`ulangi = true` bila salah dan bukan ulangan. Error: 403 (bukan pemilik/sudah selesai), 404, 422 (validasi; soal bukan milik materi; jawaban ketiga untuk soal yang sama). `penjelasan_terjemahan` hanya dikirim untuk tingkat `penuh`/`sebagian` (**Asumsi** nama field).

**`POST /attempts/{percobaan}/complete` (percobaan.selesai).** Body kosong. Memanggil `MateriCompletionService::selesaikan()`; idempoten. Respons:

```json
{ "akurasi": 75.0, "lulus": true, "xp": 32, "level_naik": null,
  "badges_baru": [ { "kode": "hello_world", "nama": "Hello World" } ],
  "materi_berikutnya": { "id": 2, "judul": "Comments" } }
```

Error: 403, 404.

**`POST /attempts/{percobaan}/translation-views` (percobaan.terjemahan).** Body (Usulan, opsional agar tetap kompatibel dengan #15): `{konteks: materi|soal|penjelasan|istilah, pertanyaan_id?, istilah_id?}`. Menambah `jumlah_buka_terjemahan` +1 dan (Usulan) satu baris `log_terjemahans`. Respons 204 tanpa body. Error: 403, 404, 422.

**`GET /dictionary` (kamus).** Query `cari` (string), `tab` (`semua` atau `saya`), `page`. Props: `istilahs` (paginator 20, urut alfabetis; item `id`, `istilah`, `arti`, `definisi`, `contoh`, `materis` [judul], `status_pribadi`: `null` atau `{kotak, dikuasai, sumber}`), `filters` {`cari`, `tab`}.

**`POST /dictionary/{istilah}` (kamus.simpan).** Memanggil `LeitnerService::tambahkan($user, $istilah, 'manual')`; simpan dua kali tidak menduplikasi. Redirect back + flash `success`. Error 404.

**`DELETE /dictionary/{istilah}` (kamus.hapus).** Hanya bila `user_istilahs.sumber = manual`; `pelajaran` -> 403; istilah tidak ada di kamus pribadi -> 404 (**Asumsi**).

**`GET /review` (review).** Props `{jumlah_jatuh_tempo: int, review_terdekat: "YYYY-MM-DD" atau null}`.

**`POST /review/sessions` (review.mulai).** Mengambil `LeitnerService::jatuhTempo($user)` (maks 10), membuat `review_sessions` (+ baris `review_jawabans`, Usulan). Respons:

```json
{ "sesi_id": 12, "kartu": [ { "user_istilah_id": 88, "istilah": "loop", "arti": "perulangan",
  "definisi": "A block of code that repeats.", "contoh": "for i in range(3):", "kotak": 2 } ] }
```

Error 422 bila tidak ada istilah jatuh tempo (**Asumsi**; UI sudah menampilkan status kosong).

**`POST /review/sessions/{sesi}/answers` (review.jawab).** Body `{user_istilah_id: int, benar: boolean}`. Validasi: item milik user, termasuk sesi, belum dijawab di sesi ini (ganda -> 422); sesi milik user (403) dan belum selesai. Memanggil `LeitnerService::catatJawaban()`. Respons `{"kotak_baru": 3, "dikuasai": false}`.

**`POST /review/sessions/{sesi}/complete` (review.selesai).** Mengisi `jumlah_benar`, `completed_at`; `XpService::untukReview()` (+10), `StreakService::catatAktivitas($user, 'review')`, `BadgeService::evaluasi()`. Idempoten (panggilan kedua tidak menambah XP). Respons:

```json
{ "benar": 7, "total": 10, "naik_kotak": 7, "dikuasai": 1, "xp": 10, "level_naik": null, "badges_baru": [] }
```

`level_naik` ditambahkan mengikuti aturan #22 (**Asumsi**; tidak tercantum di daftar respons #21).

**`GET /dashboard` (dashboard).** Props (issue #25, ditambah prop `bahasa` usulan):

```json
{ "progres": { "lulus": 3, "total": 12, "per_unit": [ { "unit_id": 1, "lulus": 3, "total": 3 } ],
               "materi_berikutnya": { "id": 4, "judul": "Numbers" } },
  "xp": { "total": 250, "level": 3, "progres_level": 50 },
  "streak": { "efektif": 2, "terpanjang": 4, "target_tercapai_hari_ini": true },
  "istilah": { "per_kotak": { "1": 4, "2": 3, "3": 2, "4": 1, "5": 0 }, "dikuasai": 2, "jatuh_tempo": 5 },
  "lencana": { "jumlah": 2, "total": 8, "terbaru": [ { "kode": "hello_world", "nama": "Hello World" } ] },
  "riwayat": [ { "tanggal": "2026-11-26", "aktivitas": 1, "xp": 32 } ],
  "bahasa": { "persen_dikuasai": 16.67, "rasio_tanpa_terjemahan": 85.0 } }
```

`riwayat` selalu 7 item (hari kosong tetap ada; contoh di atas dipersingkat). Bentuk rinci `per_unit` dan prop `bahasa` adalah **Asumsi/Usulan**.

**`GET /profile` (profile).** Props: `user` {`name`, `email`, `created_at`, `level`, `xp`, `longest_streak`, `daily_goal`}, `badges` (8 item dengan status diperoleh dan `earned_at`). **`PATCH /profile`**: body `{name: required|string|max:100, daily_goal: required|integer|between:1,5}`. **`PUT /password`**: body `{current_password: required|current_password, password: required|min:8|confirmed, password_confirmation}`. Error validasi per field (Inertia).

## 9.3 Ringkasan kode error

| Kode | Kondisi |
|----------------|------------------------------------------------------------------------------------|
| 302 ke `/login` | Guest membuka route L |
| 302 ke `/admin` | Admin membuka route L |
| 302 ke `/learn` + flash | Materi terkunci dibuka lewat URL (`materi.show`) |
| 403 | Learner membuka `/admin`; percobaan/sesi milik user lain atau sudah selesai; hapus istilah `sumber = pelajaran`; mulai percobaan materi terkunci (Asumsi) |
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
| 5 | `create_materis_table` | FK units |
| 6 | `create_pertanyaans_table` | FK materis |
| 7 | `create_istilahs_table` | |
| 8 | `create_materi_istilah_table` | FK materis, istilahs |
| 9 | `create_materi_attempts_table` | FK users, materis |
| 10 | `create_percobaan_jawabans_table` | FK materi_attempts, pertanyaans |
| 11 | `create_user_istilahs_table` | FK users, istilahs |
| 12 | `create_review_sessions_table` | FK users |
| 13 | `create_review_jawabans_table` (Usulan) | FK review_sessions, user_istilahs |
| 14 | `create_aktivitas_harian_table` | FK users |
| 15 | `create_badges_table` | |
| 16 | `create_user_badges_table` | FK users, badges |
| 17 | `create_log_terjemahans_table` (Usulan) | FK materi_attempts, pertanyaans, istilahs |

Aturan: migration harus berjalan di MySQL dan SQLite (`php artisan migrate:fresh --seed`). Setelah merge ke `main`, perubahan skema dibuat sebagai migration baru (migration lama yang sudah dijalankan di server tidak diedit). Produksi menjalankan `php artisan migrate --force` lewat `deploy.sh`.

## 10.2 Seeder

| Seeder | Isi | Lingkungan |
|----------------|-------------------------------------------------------------------------|-----------------|
| `DatabaseSeeder` | Memanggil `AdminSeeder`, `UnitSeeder`, `BadgeSeeder`, lalu `KontenSeeder`; `ContohKontenSeeder` hanya di `local` (**Asumsi**) | Semua |
| `AdminSeeder` | 1 akun admin dari env `ADMIN_EMAIL`/`ADMIN_PASSWORD` (tanpa nilai di repo); `firstOrCreate` | Semua |
| `UnitSeeder` | 4 unit: Unit 1 `penuh`, Unit 2-3 `sebagian`, Unit 4 `minimal`. Usulan judul (#9): Pengenalan Python; Tipe Data dan Operator; Percabangan dan Perulangan; Fungsi dan List | Semua |
| `BadgeSeeder` | 8 lencana (Bagian 8.6) | Semua |
| `KontenSeeder` | Memanggil `Konten\Unit1Seeder` sampai `Unit4Seeder` (array PHP): 12 materi, sekitar 96 soal (7-10 per materi, keempat tipe ada), sekitar 40 istilah (test minimal 35), 3-4 istilah per materi. Idempoten: `updateOrCreate` materi berdasar `unit_id + urutan`, istilah berdasar `istilah` | Semua (produksi: `php artisan db:seed --class=KontenSeeder`) |
| `ContohKontenSeeder` | Minimal 1 materi + 1 soal per tipe untuk pengembangan | Lokal |
| Factory | `User`, `Unit`, `Materi`, `Pertanyaan`, `Istilah` | Test |

Kunci `updateOrCreate` untuk `pertanyaans` tidak disebut di issue; **Asumsi**: `materi_id + urutan`.

# 11. Keamanan dan Privasi

## 11.1 Autentikasi dan password

- Password di-hash bcrypt melalui cast `hashed` (cost default Laravel); tidak pernah dikirim ke klien atau ditulis ke log.
- Rate limit login 5 percobaan/menit. Cookie sesi `HttpOnly`, `Secure` (HTTPS), `SameSite=Lax`; `session()->regenerate()` setelah login.
- Ubah password wajib menyertakan `current_password` yang benar.

## 11.2 CSRF dan input

- Semua route berada di grup `web` dengan verifikasi CSRF; axios membaca cookie `XSRF-TOKEN` otomatis. Tidak ada `routes/api.php`.
- Seluruh input divalidasi FormRequest (`JawabSoalRequest`, request profil, dan lainnya). Payload `jawaban` tidak pernah dieksekusi (tidak ada code runner).
- Markdown dirender dengan `html_input => strip`; React melakukan escape teks secara default; `dangerouslySetInnerHTML` hanya untuk `konten_html` yang sudah disanitasi dan hasil `sorotIstilah()`.

## 11.3 Kerahasiaan kunci jawaban

- `kunci_jawaban` disembunyikan (`$hidden` di model `Pertanyaan` sebagai lapisan kedua) dan tidak dimuat `PertanyaanResource`.
- `jawaban_benar` dan `penjelasan` baru dikirim setelah learner menjawab soal tersebut.
- Feature test `MateriPlayerTest` memastikan props Inertia dan JSON `materi.mulai` tidak memuat `kunci_jawaban`.

## 11.4 Otorisasi

| Mekanisme | Fungsi |
|---------------------------------|-------------------------------------------------------------------|
| `auth` | Guest diarahkan ke `/login` |
| `learner` (`EnsureLearner`) | Admin diarahkan ke `/admin` dari halaman learner |
| `User::canAccessPanel()` | Hanya `role = admin` membuka Filament (learner 403) |
| `PercobaanMateriPolicy` | Percobaan milik user dan belum selesai |
| `ReviewSessionPolicy` | Sesi milik user |
| `ProgresService::bisaAkses()` | Materi terkunci tidak dapat dibuka lewat URL |
| Validasi kepemilikan | `pertanyaan_id` milik materi; `user_istilah_id` milik user dan termasuk sesi |

## 11.5 Privasi data

- Data pribadi yang dikumpulkan dibatasi pada **nama dan email** (NFR-04). Tidak ada data pembayaran dan tidak ada berbagi data ke pihak ketiga.
- Tabel bawaan `sessions` menyimpan alamat IP dan user agent selama sesi aktif. Data teknis ini perlu disebut di lembar persetujuan evaluasi, atau gunakan `SESSION_DRIVER=file`. **Perlu dikonfirmasi.**
- Ekspor evaluasi (`php artisan evaluasi:ekspor`, #32) memakai kode anonim (P01, P02, ...) dan ditulis ke `storage/app/evaluasi/` yang tidak di-commit.
- `.env`, kredensial DB, `ADMIN_PASSWORD`, dan file backup tidak pernah di-commit. Produksi memakai `APP_DEBUG=false`. User DB hanya punya privilege ke database `chillcode`. File backup berizin `600`.

# 12. Strategi Pengujian Skema dan Layanan

Lingkungan: PHPUnit (atau Pest) dengan SQLite in-memory (`phpunit.xml`), `RefreshDatabase`, factory, dan `Carbon::setTestNow()`. Target cakupan service >= 80% (#28).

| Berkas test | Kasus uji utama |
|--------------------|--------------------------------------------------------------------------------|
| `tests/Feature/SchemaTest.php` | Factory valid; relasi `$unit->materis`, `$materi->istilahs`; UK `user_istilahs` menolak duplikat; UK `aktivitas_harian` |
| `tests/Unit/PeriksaJawabanTest.php` | Benar/salah tiap tipe; `fill_blank` multi-variasi, spasi tepi benar, beda kapital salah, dua blank; `arrange_code` spasi akhir benar, indentasi beda salah; payload rusak salah; tipe tidak dikenal exception |
| `tests/Unit/MateriCompletionServiceTest.php` | 6/8 lulus; 5/8 tidak; 7/10 tepat 70% lulus; ulangan tidak mengubah akurasi; panggilan ganda tidak menggandakan XP; materi berikutnya terbuka; gagal setelah lulus tidak menghapus status lulus; istilah materi masuk kamus saat lulus |
| `tests/Unit/XpServiceTest.php` | 8/8 -> 46; 6/8 -> 32; 5/8 -> 0; lulus ulang -> 5; review -> 10; level 0/99/100/250/500 -> 1/1/2/3/6; panggilan ganda tidak menambah |
| `tests/Unit/StreakServiceTest.php` | Hari pertama 1; berturut 2; terlewat 1; dua aktivitas sehari tetap; 23:59 vs 00:01 WIB dua hari; 23:30 UTC = tanggal WIB berikutnya; `longest_streak` dipertahankan; `riwayat(7)` berisi 7 tanggal |
| `tests/Unit/LeitnerServiceTest.php` | Istilah baru jatuh tempo (sesuai keputusan Bagian 14 no. 1); benar 1->2 (+2 hari); 4->5 (+14); benar di 5 -> dikuasai; salah dari 4 -> 1 (+1); maks 10; dikuasai/belum jatuh tempo tidak muncul; batas tanggal WIB |
| `tests/Unit/BadgeServiceTest.php` | Satu test per lencana (terpenuhi/belum); evaluasi dua kali tidak duplikat; hanya lencana baru dikembalikan |
| `tests/Unit/ProgresServiceTest.php` | User baru: hanya materi 1 terbuka; materi 1 lulus -> materi 2 terbuka; materi terakhir Unit 1 lulus -> materi pertama Unit 2 terbuka; tidak lulus tidak membuka |
| `tests/Unit/TerjemahanServiceTest.php` | Tingkat per unit; `sorotIstilah` tidak menandai isi `<code>`/`<pre>` |
| `tests/Unit/StatistikAdminServiceTest.php` | Urutan 5 teratas benar; materi dengan < 3 percobaan dikecualikan |
| `tests/Feature/*` | `AuthTest`, `BelajarTest`, `MateriPlayerTest`, `TerjemahanBertingkatTest`, `KamusTest`, `ReviewSessionTest`, `DashboardTest`, `ProfileTest`, `KontenValidTest`, `Filament/*ResourceTest` dengan `assertInertia`, `assertJson`, `assertStatus` |

Contoh kasus uji rinci:

| ID | Prasyarat | Langkah | Hasil diharapkan |
|-----------|----------------------------|---------------------------------|---------------------------------|
| UT-MCS-01 | Materi 8 soal, user belum pernah lulus | Jawab 6 benar di putaran pertama, 2 salah lalu benar di ulangan; panggil `selesaikan()` | akurasi 75.00, lulus, xp 32, `users.xp` bertambah 32 |
| UT-MCS-02 | UT-MCS-01 selesai | Panggil `selesaikan()` lagi | Hasil sama; `users.xp` dan `aktivitas_harian.materi_selesai` tidak bertambah |
| FT-JWB-03 | Percobaan aktif | Kirim jawaban soal yang sama 3 kali | Ke-1 `is_ulangan = false`, ke-2 `true`, ke-3 422 |
| UT-LTN-04 | `setTestNow('2026-11-15 23:30', 'Asia/Jakarta')`, istilah kotak 4 | `catatJawaban(salah)` | kotak 1, `next_review_at = 2026-11-16` |
| UT-STK-05 | `last_streak_date = 2026-11-24`, streak 2 | Aktivitas pada 26 Nov | streak 1, longest 2 |

# 13. Backup dan Pemeliharaan

| Aspek | Rencana |
|--------------|-------------------------------------------------------------------------------------------|
| Jadwal | Cron backup **mingguan** sesuai NFR-05: `0 2 * * 0` (Minggu 02:00 WIB) menjalankan `mysqldump --single-transaction chillcode` terkompresi gzip ke `/var/backups/chillcode/chillcode-YYYYMMDD.sql.gz`. Issue #28 menulis cron **harian** dengan retensi 7 hari. **Perlu dikonfirmasi**; harian juga memenuhi NFR-05 dan disarankan selama periode evaluasi pengguna |
| Retensi | Mingguan: simpan 4 salinan terakhir (**Asumsi**); harian: 7 hari (#28). Hapus otomatis dengan `find -mtime` |
| Kredensial dump | File opsi MySQL milik root berizin 600, bukan password di crontab |
| Salinan luar server | Disarankan menyalin backup terbaru ke penyimpanan lain milik tim sebelum dan sesudah evaluasi. **Asumsi** |
| Uji restore | Minimal sekali (#28): restore ke database uji `chillcode_restore_test`, lalu bandingkan jumlah baris tabel utama |
| Sebelum deploy | `deploy.sh` disarankan menjalankan dump ad hoc sebelum `migrate --force` |
| Pemeliharaan | `php artisan optimize` dan `filament:optimize` saat deploy; log harian Laravel (`LOG_CHANNEL=daily`); pembaruan keamanan OS/PHP; sertifikat diperpanjang otomatis oleh timer certbot |
| Pembersihan data | Percobaan tanpa `completed_at` dibiarkan (data evaluasi); tidak ada job pembersihan di MVP |

# 14. Asumsi dan Hal yang Perlu Dikonfirmasi

| No | Topik | Sumber A | Sumber B | Keputusan di BSD | Status |
|----|-------------|-------------------------------|-----------------|-------------------------|--------------|
| 1 | Jatuh tempo istilah baru | Issue #19/#20: `next_review_at` = hari ini | BR-09 PRD/proposal: jatuh tempo besok | Mengikuti issue; cukup ubah satu baris di `LeitnerService::tambahkan()` bila tim memilih besok | Perlu dikonfirmasi |
| 2 | Urutan kartu review | Issue #20: `next_review_at` terlama, lalu kotak terendah | BR-10: urut kotak terendah | Mengikuti issue | Perlu dikonfirmasi |
| 3 | Bentuk latihan review | Issue #21: kartu balik + penilaian diri "Saya tahu/Belum hafal" | BR-10: EN->ID/ID->EN dan melengkapi kalimat dokumentasi | Skema mendukung keduanya lewat `benar`; mode pilihan/isian butuh data distraktor dan kalimat (belum ada kolom) | Perlu dikonfirmasi |
| 4 | Aktivitas yang menghitung target harian | Issue #23: percobaan materi selesai (lulus maupun tidak) | BR-06: pelajaran lulus atau sesi review | Mengikuti issue; bila BR-06 dipakai, `catatAktivitas('materi')` hanya dipanggil saat lulus | Perlu dikonfirmasi |
| 5 | Word Collector | Issue #24: 20 istilah di kamus pribadi | PRD BR-11: 10 istilah dikuasai | Mengikuti issue | Keputusan issue, perlu dikonfirmasi tim |
| 6 | On Fire dan target default | Issue #23/#24: streak 3 hari, `daily_goal` default 1 | - | Dipakai | Keputusan issue |
| 7 | Ambang statistik kegagalan | Issue #27: minimal 3 percobaan selesai | - | Dipakai | Asumsi, perlu dikonfirmasi tim |
| 8 | Log terjemahan | Issue #15: penghitung `jumlah_buka_terjemahan` | PRD: `translation_revealed` per jawaban; BR-12 butuh rasio per soal | Usulan tabel `log_terjemahans` + penghitung tetap | Perlu dikonfirmasi |
| 9 | Jawaban review per kartu | Issue #21 butuh validasi "termasuk sesi" | Tidak ada tabel di #4 | Usulan `review_jawabans` | Perlu dikonfirmasi |
| 10 | Waktu dikuasai | PRD: waktu dikuasai | Issue #4: hanya `dikuasai` | Usulan kolom `dikuasai_at` | Perlu dikonfirmasi |
| 11 | Frekuensi backup | NFR-05: mingguan | Issue #28: harian, retensi 7 hari | Baseline mingguan; harian disarankan saat evaluasi | Perlu dikonfirmasi |
| 12 | Aksi on delete FK | Tidak disebut | - | Bagian 4.2 | Asumsi |
| 13 | UK `urutan` vs reorder Filament | Issue #4/#7 | - | Diuji di #7 | Perlu dikonfirmasi |
| 14 | Session driver dan data IP | Default Laravel `database` | NFR-04 | Sebutkan di persetujuan atau ganti driver | Perlu dikonfirmasi |
| 15 | Nama tabel percobaan | Issue #4: `materi_attempts`, `percobaan_jawabans` | PRD: `percobaan_materi`, `percobaan_jawaban` | Mengikuti issue | Final menurut issue |
| 16 | Stack UI dan nama route | Issue #3: Inertia + React; `/learn`, `/lessons`, `/dictionary` | PRD v1.1: Blade + Livewire; `/belajar`, `/materi`, `/kamus` | Mengikuti issue dan stack final; PRD perlu diperbarui | Perlu diperbarui di PRD |
| 17 | Detail kontrak yang tidak disebut issue | Kode status `materi.mulai` saat terkunci, isi `jawaban_benar` untuk `arrange_code`/`fill_blank`, landing `/`, 422 saat tidak ada istilah jatuh tempo | - | Bagian 6 dan 9 | Asumsi |
| 18 | Cakupan rasio BR-12 | Tidak disebut | - | Hanya unit `sebagian`/`minimal` (Bagian 8.7) | Asumsi |

# Lampiran A. Matriks Keterlacakan FR -> Tabel -> Service -> Route

Penomoran FR mengikuti `docs/PRD.md` v1.1 (FR-01 sampai FR-19). Catatan PRD: tabel FR di proposal PDF hanya memuat FR-01 sampai FR-18, sehingga penomoran proposal perlu diselaraskan.

| FR | Kebutuhan (ringkas) | Prioritas | Tabel | Service / komponen | Route / halaman | Issue |
|-------|-----------------------|-----------|------------------------|------------------------|-------------------|-------|
| FR-01 | Registrasi nama, email unik, password >= 8 | M | users | Validasi registrasi (starter kit) | `register` | #5 |
| FR-02 | Login/logout, redirect sesuai role | M | users, sessions | `EnsureLearner`, `canAccessPanel` | `login`, `logout` | #5 |
| FR-03 | Peta unit/pelajaran dengan status | M | units, materis, materi_attempts | `ProgresService` | `learn` (`Belajar/Peta`) | #11 |
| FR-04 | Materi, contoh kode, kumpulan soal | M | materis, pertanyaans, istilahs, materi_istilah, materi_attempts | `ProgresService`, `TerjemahanService` | `materi.show`, `materi.mulai` | #12 |
| FR-05 | 4 tipe jawaban, penilaian otomatis, penjelasan, ulang soal salah sekali | M | pertanyaans, percobaan_jawabans | `PeriksaJawaban` | `percobaan.jawab` | #13, #14 |
| FR-06 | Terjemahan per tingkat unit, catat pembukaan manual | M | units, materi_attempts, log_terjemahans (Usulan) | `TerjemahanService` | `materi.show`, `percobaan.terjemahan` | #15 |
| FR-07 | Akurasi, lulus >= 70%, XP, buka materi berikutnya | M | materi_attempts, users, aktivitas_harian | `MateriCompletionService`, `XpService`, `ProgresService` | `percobaan.selesai` | #16 |
| FR-08 | Istilah materi masuk kamus pribadi saat lulus | M | materi_istilah, user_istilahs | `LeitnerService::tambahkan(..., 'pelajaran')` | `percobaan.selesai` | #16, #19 |
| FR-09 | Kamus global, cari, simpan manual | S | istilahs, user_istilahs | `LeitnerService` | `kamus`, `kamus.simpan`, `kamus.hapus` | #19 |
| FR-10 | Sesi review Leitner | M | user_istilahs, review_sessions, review_jawabans (Usulan) | `LeitnerService` | `review`, `review.mulai`, `review.jawab`, `review.selesai` | #20, #21 |
| FR-11 | XP dan level | M | users, materi_attempts, review_sessions, aktivitas_harian | `XpService` | `percobaan.selesai`, `review.selesai` | #22 |
| FR-12 | Target harian dan streak | M | aktivitas_harian, users | `StreakService` | `percobaan.selesai`, `review.selesai`, `dashboard` | #23 |
| FR-13 | Lencana dan tampil di profil | S | badges, user_badges | `BadgeService` | `percobaan.selesai`, `review.selesai`, `profile` | #24 |
| FR-14 | Dashboard progres, istilah, XP, streak, lencana, riwayat 7 hari | M | users, materi_attempts, user_istilahs, aktivitas_harian, user_badges, log_terjemahans | `ProgresService`, `XpService`, `StreakService`, `LeitnerService`, `TerjemahanService` | `dashboard` | #25 |
| FR-15 | Admin kelola unit dan pelajaran, urutan, tingkat terjemahan | M | units, materis | Filament `UnitResource`, `MateriResource` | `/admin/units`, `/admin/materis` (slug default, Asumsi) | #7 |
| FR-16 | Admin kelola soal 4 tipe, kunci, penjelasan EN/ID | M | pertanyaans | `PertanyaansRelationManager` | halaman edit materi di `/admin/materis/...` | #7 |
| FR-17 | Admin kelola istilah dan relasi ke materi | M | istilahs, materi_istilah | `IstilahResource`, `IstilahsRelationManager` | `/admin/istilahs` | #8 |
| FR-18 | Statistik admin | C | users, materi_attempts, aktivitas_harian | `StatistikAdminService`, widget `StatistikRingkas`, `MateriTersulit` | `/admin` | #27 |
| FR-19 | Ubah nama dan password | C | users | `ProfileController`, `PasswordController` | `profile`, `profile.update`, `password.update` | #25 |

# Lampiran B. Kode Mermaid

Kode di bawah adalah sumber Gambar 1 sampai 3 (dirender dengan mermaid-cli). Berkas `.mmd` juga tersedia di folder `diagram/`.

## B.1 ERD

```mermaid
erDiagram
    users ||--o{ materi_attempts : melakukan
    users ||--o{ user_istilahs : menyimpan
    users ||--o{ review_sessions : menjalani
    users ||--o{ aktivitas_harian : mencatat
    users ||--o{ user_badges : memperoleh
    badges ||--o{ user_badges : diberikan
    units ||--o{ materis : memiliki
    materis ||--o{ pertanyaans : memiliki
    materis ||--o{ materi_istilah : menautkan
    istilahs ||--o{ materi_istilah : ditautkan
    materis ||--o{ materi_attempts : dicoba
    materi_attempts ||--o{ percobaan_jawabans : berisi
    pertanyaans ||--o{ percobaan_jawabans : dijawab
    istilahs ||--o{ user_istilahs : dipelajari
    review_sessions ||--o{ review_jawabans : berisi
    user_istilahs ||--o{ review_jawabans : direview
    materi_attempts ||--o{ log_terjemahans : mencatat
    pertanyaans |o--o{ log_terjemahans : konteks
    istilahs |o--o{ log_terjemahans : popover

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
        varchar judul
        text deskripsi
        int urutan UK
        enum tingkat_terjemahan "penuh|sebagian|minimal"
    }
    materis {
        bigint id PK
        bigint unit_id FK
        varchar judul
        longtext konten
        longtext konten_terjemahan
        text contoh_kode
        int urutan "UK(unit_id,urutan)"
    }
    pertanyaans {
        bigint id PK
        bigint materi_id FK
        enum tipe
        text pertanyaan
        text pertanyaan_terjemahan
        json opsi
        json kunci_jawaban
        text penjelasan
        text penjelasan_terjemahan
        int urutan
    }
    materi_attempts {
        bigint id PK
        bigint user_id FK
        bigint materi_id FK
        int nomor_percobaan
        int total_soal
        int jumlah_benar
        decimal akurasi
        boolean lulus
        int xp_diperoleh
        int jumlah_buka_terjemahan
        timestamp started_at
        timestamp completed_at
    }
    percobaan_jawabans {
        bigint id PK
        bigint materi_attempt_id FK
        bigint pertanyaan_id FK
        json jawaban
        boolean benar
        boolean is_ulangan
    }
    istilahs {
        bigint id PK
        varchar istilah UK
        varchar slug UK
        varchar arti
        text definisi
        text contoh
    }
    materi_istilah {
        bigint materi_id PK, FK
        bigint istilah_id PK, FK
    }
    user_istilahs {
        bigint id PK
        bigint user_id FK
        bigint istilah_id FK
        tinyint kotak
        boolean dikuasai
        enum sumber "manual|pelajaran"
        date next_review_at
        datetime last_reviewed_at
        timestamp dikuasai_at "usulan"
    }
    review_sessions {
        bigint id PK
        bigint user_id FK
        int total_istilah
        int jumlah_benar
        int xp_diperoleh
        timestamp started_at
        timestamp completed_at
    }
    review_jawabans {
        bigint id PK
        bigint review_session_id FK
        bigint user_istilah_id FK
        boolean benar
        tinyint kotak_sebelum
        tinyint kotak_sesudah
    }
    aktivitas_harian {
        bigint id PK
        bigint user_id FK
        date tanggal "UK(user_id,tanggal)"
        int materi_selesai
        int review_selesai
        int xp_diperoleh
        boolean target_tercapai
    }
    badges {
        bigint id PK
        varchar kode UK
        varchar nama
        varchar deskripsi
        varchar ikon
    }
    user_badges {
        bigint id PK
        bigint user_id FK
        bigint badge_id FK
        timestamp earned_at
    }
    log_terjemahans {
        bigint id PK
        bigint materi_attempt_id FK
        bigint pertanyaan_id FK
        bigint istilah_id FK
        enum konteks
        timestamp created_at
    }
```

## B.2 Arsitektur

```mermaid
flowchart TB
    subgraph Klien["Browser (ponsel / laptop)"]
        R["React + Inertia.js<br/>Pages, Components/Soal<br/>axios (JSON) / router (Inertia)"]
    end
    subgraph VPS["VPS: Nginx + HTTPS (Let's Encrypt)"]
        subgraph APP["Laravel (PHP-FPM)"]
            MW["Middleware: web (session, CSRF), HandleInertiaRequests, auth, learner, throttle"]
            C["Controller + FormRequest + Policy<br/>BelajarController, MateriController, PercobaanMateriController,<br/>KamusController, ReviewController, DashboardController, ProfileController, PasswordController"]
            F["Filament panel /admin<br/>Resources + Widgets (Livewire internal)"]
            S["Service layer app/Services<br/>PeriksaJawaban, MateriCompletionService, XpService, StreakService,<br/>LeitnerService, BadgeService, ProgresService, TerjemahanService, StatistikAdminService"]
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
    participant UI as Materi/Show.jsx
    participant PC as PercobaanMateriController
    participant PJ as PeriksaJawaban
    participant MCS as MateriCompletionService
    participant XP as XpService
    participant ST as StreakService
    participant LS as LeitnerService
    participant BS as BadgeService
    participant DB as MySQL
    L->>UI: Mulai Latihan
    UI->>PC: POST materi.mulai
    PC->>DB: insert materi_attempts
    PC-->>UI: percobaan_id, soal (tanpa kunci_jawaban)
    loop setiap soal (+ ulangan sekali)
        UI->>PC: POST percobaan.jawab
        PC->>PJ: periksa(pertanyaan, jawaban)
        PJ-->>PC: HasilPemeriksaan
        PC->>DB: insert percobaan_jawabans (is_ulangan)
        PC-->>UI: benar, penjelasan, jawaban_benar, ulangi
    end
    UI->>PC: POST percobaan.selesai
    PC->>MCS: selesaikan(percobaan)
    MCS->>DB: BEGIN, update materi_attempts (akurasi, lulus)
    MCS->>XP: untukPenyelesaianMateri()
    MCS->>ST: catatAktivitas(user, materi)
    opt lulus
        MCS->>LS: tambahkan(user, istilah, pelajaran)
    end
    MCS->>BS: evaluasi(user, percobaan)
    MCS->>DB: COMMIT
    PC-->>UI: akurasi, lulus, xp, level_naik, badges_baru, materi_berikutnya
```
