# PRD — ChillCode

> **ChillCode: Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis untuk Meningkatkan Pemahaman Pemula Pemrograman**
>
> Tagline: *Learn to Code, One Step at a Time*

| Atribut | Nilai |
|---|---|
| Versi dokumen | 1.0 (baseline proposal UTS) |
| Tanggal | 17 Oktober 2026 |
| Mata kuliah | Rekayasa Perangkat Lunak (INF153 / MK36) — format acuan GEMASTIK XIX 2026 |
| Tim | Anggota 1 (Backend & domain logic), Anggota 2 (Frontend learner), Anggota 3 (Admin, konten, QA & evaluasi) |
| Status | Disepakati melalui sesi grilling; menjadi sumber poin a–f proposal UTS |

Dokumen ini disusun mengikuti struktur poin a–f pada `PANDUAN.md` agar dapat langsung diturunkan menjadi proposal UTS dan bahan presentasi.

---

## Daftar Isi

1. [Ringkasan Produk](#1-ringkasan-produk)
2. [a. Judul dan Positioning](#2-a-judul-dan-positioning)
3. [b. Latar Belakang Ide](#3-b-latar-belakang-ide)
4. [c. Tujuan dan Manfaat](#4-c-tujuan-dan-manfaat)
5. [d. Batasan Perangkat Lunak](#5-d-batasan-perangkat-lunak)
6. [Kebutuhan Fungsional dan Non-Fungsional](#6-kebutuhan-fungsional-dan-non-fungsional)
7. [Aturan Bisnis](#7-aturan-bisnis)
8. [e. Metodologi Pengembangan](#8-e-metodologi-pengembangan)
9. [f. Analisis Kebutuhan dan Desain Solusi](#9-f-analisis-kebutuhan-dan-desain-solusi)
10. [Rencana Evaluasi](#10-rencana-evaluasi)
11. [Risiko](#11-risiko)
12. [Referensi](#12-referensi)

---

## 1. Ringkasan Produk

ChillCode adalah aplikasi web *mobile-first* yang mengajarkan **Python Dasar** sekaligus **bahasa Inggris teknis** melalui pelajaran singkat 5–10 menit. Setiap instruksi ditulis dalam bahasa Inggris dengan bantuan terjemahan bahasa Indonesia yang **dikurangi bertahap per unit**. Istilah IT yang ditemui di pelajaran otomatis masuk ke kamus pribadi dan diulang dengan **sistem Leitner** (*spaced repetition*). XP, level, lencana, target harian, dan streak dipakai untuk menjaga motivasi.

**Satu kalimat masalah:** pemula pemrograman berbahasa Indonesia harus menghadapi dua hambatan sekaligus — konsep coding dan bahasa Inggris teknis — sementara sumber belajar yang ada umumnya hanya menangani salah satunya.

---

## 2. a. Judul dan Positioning

**Judul:** ChillCode: Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis untuk Meningkatkan Pemahaman Pemula Pemrograman

### Self-assessment judul (Checkpoint 1)

| Kriteria | Skor (0–2) | Alasan |
|---|:-:|---|
| Spesifik | 2 | Menyebut platform (web), metode (microlearning), dan materi (Python Dasar + bahasa Inggris teknis). |
| Masalah/hasil jelas | 2 | Hasil yang dituju: meningkatkan pemahaman; diukur dengan pre-test/post-test. |
| Target/konteks jelas | 2 | Pemula pemrograman. |
| Diferensiasi | 2 | Gabungan coding + bahasa Inggris teknis dalam satu alur belajar. |
| Tidak overclaim | 2 | Tidak memakai istilah AI/adaptif/cerdas; semua klaim ada di scope. |
| Konsisten dengan scope | 2 | Python Dasar, web, microlearning — semuanya in-scope. |
| Layak dikerjakan | 2 | 12 pelajaran, monolith Laravel, tanpa code runner. |
| Ringkas dan mudah diingat | 1 | Judul agak panjang; nama produk dan tagline membantu presentasi. |
| **Total** | **15/16** | **GREEN** — tidak ada skor 0 pada item kritis. |

---

## 3. b. Latar Belakang Ide

### 3.1 Konteks

Banyak orang Indonesia usia sekolah menengah hingga awal kuliah mulai belajar pemrograman secara mandiri melalui video, kursus online, dan dokumentasi. Hampir seluruh dokumentasi resmi, pesan error, nama fungsi, dan kata kunci bahasa pemrograman ditulis dalam bahasa Inggris.

### 3.2 Persona utama

| Atribut | Deskripsi |
|---|---|
| Nama persona | "Raka", 19 tahun |
| Pengalaman coding | Belum pernah atau baru < 3 bulan belajar |
| Bahasa Inggris | Dasar–menengah; paham kata sehari-hari, kesulitan dengan istilah teknis dan kalimat dokumentasi |
| Pola belajar | Mandiri, dari HP atau laptop, di waktu luang singkat (10–15 menit) |
| Frustrasi | Bingung membaca pesan error dan instruksi berbahasa Inggris; materi panjang membuat cepat menyerah |
| Kebutuhan | Materi singkat, latihan langsung, penjelasan istilah dalam konteks, rasa kemajuan yang terlihat |

### 3.3 Masalah inti

Pemula pemrograman berbahasa Indonesia menghadapi **beban ganda**: memahami konsep pemrograman sekaligus memahami bahasa Inggris teknis tempat konsep itu dijelaskan. Akibatnya:

1. Pemula sulit memahami instruksi, dokumentasi, dan pesan error, sehingga proses belajar melambat.
2. Istilah teknis (*variable*, *loop*, *return*, *argument*) dihafal tanpa konteks dan cepat terlupa.
3. Materi yang panjang dan pasif menurunkan motivasi sehingga banyak pemula berhenti sebelum menguasai dasar.

### 3.4 Data pendukung dan urgensi

Bukti masalah diambil dari referensi sekunder (lihat [Referensi](#12-referensi)). **Angka spesifik wajib diverifikasi dari sumber aslinya sebelum dikutip di proposal.**

| Bukti | Sumber | Relevansi |
|---|---|---|
| Kemahiran bahasa Inggris Indonesia berada pada kategori rendah dalam indeks internasional. | EF English Proficiency Index, edisi terbaru [R1] | Mayoritas calon pemula belum nyaman membaca materi teknis berbahasa Inggris. |
| Penutur non-native English melaporkan hambatan memahami materi, dokumentasi, dan pesan error saat belajar pemrograman, serta menginginkan dukungan bahasa ibu. | Guo (2018), CHI [R2] | Bukti langsung bahwa bahasa adalah hambatan belajar coding. |
| Tingkat penyelesaian kursus online terbuka sangat rendah. | Reich & Ruipérez-Valiente (2019), *Science* [R3] | Belajar mandiri dengan materi panjang rawan ditinggalkan. |
| Video/materi pendek lebih mempertahankan keterlibatan dibanding materi panjang. | Guo, Kim & Rubin (2014) [R5] | Mendukung format 5–10 menit. |
| Latihan berjarak (*spaced/distributed practice*) meningkatkan retensi jangka panjang. | Cepeda dkk. (2006) [R4] | Dasar penggunaan Leitner untuk istilah. |
| Gamifikasi umumnya berdampak positif pada keterlibatan, tergantung konteks. | Hamari dkk. (2014) [R6] | Dasar penggunaan XP, lencana, streak. |

**Urgensi:** kemampuan pemrograman dan bahasa Inggris teknis sama-sama menjadi prasyarat masuk bidang IT. Jika pemula berhenti di tahap awal karena hambatan bahasa, mereka kehilangan akses ke jalur karier dan sumber belajar lanjutan yang hampir seluruhnya berbahasa Inggris.

### 3.5 Proses saat ini dan kelemahannya

| Cara belajar saat ini | Kelemahan |
|---|---|
| Video tutorial berbahasa Indonesia | Pasif, panjang, istilah Inggris tidak dijelaskan sistematis, tidak ada latihan terukur. |
| Kursus/dokumentasi berbahasa Inggris | Hambatan bahasa tinggi bagi pemula. |
| Belajar bahasa Inggris terpisah (umum) | Kosakata umum, bukan istilah teknis pemrograman. |
| Menerjemahkan manual (Google Translate) | Terjemahan harfiah sering salah konteks; pemula tidak belajar istilahnya. |

### 3.6 Solusi sejenis (state of the art sederhana)

| Produk | Kekuatan | Celah terhadap persona |
|---|---|---|
| **Sololearn** | Belajar coding gamified, materi singkat, latihan interaktif | Antarmuka dan materi berbahasa Inggris; tidak ada dukungan pembelajaran istilah teknis. |
| **Mimo** | Microlearning coding di mobile, latihan menyusun kode | Berbahasa Inggris; tidak ada terjemahan bertahap maupun kamus istilah. |
| **Duolingo** | Microlearning bahasa, gamifikasi, pengulangan | Bahasa Inggris umum; tidak mengajarkan coding maupun istilah IT. |
| **Dicoding Academy** | Berbahasa Indonesia, kurikulum lengkap | Kelas panjang, bukan microlearning; bahasa Inggris teknis tidak dilatih secara eksplisit. |

**Gap:** belum ada platform yang memadukan latihan coding singkat dengan pembelajaran bahasa Inggris teknis secara terstruktur — instruksi berbahasa Inggris dengan bantuan terjemahan yang dikurangi bertahap, plus kamus istilah yang diulang berdasarkan penguasaan.

### 3.7 Arah inovasi

1. **Dual learning:** satu pelajaran melatih konsep Python dan bahasa Inggris teknisnya sekaligus.
2. **Bantuan terjemahan bertingkat per unit** (Penuh → Sebagian → Minimal) yang mendorong kemandirian membaca bahasa Inggris.
3. **Kamus pribadi otomatis + Leitner** sehingga istilah yang sering salah lebih sering diulang.

---

## 4. c. Tujuan dan Manfaat

### 4.1 Tujuan produk

| ID | Tujuan | Indikator keberhasilan | Ditelusuri ke |
|---|---|---|---|
| G-01 | Meningkatkan pemahaman konsep Python Dasar pemula. | Rata-rata skor post-test bagian Python naik ≥ 20% dibanding pre-test. | FR-04, FR-05, FR-07 |
| G-02 | Meningkatkan penguasaan istilah bahasa Inggris teknis. | Rata-rata skor post-test bagian istilah naik ≥ 20%; jumlah istilah "dikuasai" per peserta tercatat. | FR-06, FR-08–FR-10 |
| G-03 | Menyediakan pengalaman belajar yang mudah digunakan. | Skor SUS rata-rata ≥ 68. | Seluruh FR learner, NFR-01, NFR-02 |
| G-04 | Memudahkan pengelolaan konten tanpa mengubah kode. | Admin dapat menambah satu pelajaran lengkap (materi, soal, istilah) melalui panel admin. | FR-15–FR-18 |

### 4.2 Tujuan teknis

- Membangun aplikasi web monolith Laravel dengan 4 tipe soal yang dinilai otomatis dengan pencocokan jawaban.
- Mengimplementasikan aturan bisnis XP, level, streak, lencana, dan Leitner sebagai service yang dapat diuji (unit test).
- Men-deploy aplikasi ke VPS agar dapat dipakai pada uji pengguna selama 7 hari.

### 4.3 Manfaat

| Pihak | Manfaat |
|---|---|
| Pemula (learner) | Belajar coding dan istilah teknis dalam satu sesi singkat; lebih percaya diri membaca instruksi berbahasa Inggris; kemajuan terlihat lewat XP, lencana, dan dashboard. |
| Pengelola konten (admin) | Dapat menambah dan memperbarui materi, soal, dan istilah tanpa developer; melihat pelajaran yang paling sering gagal untuk perbaikan materi. |
| Institusi (fase berikutnya) | Basis untuk paket B2B: dashboard pengajar dan laporan progres peserta. |

### 4.4 Dampak dan keberlanjutan

Setelah MVP, ChillCode dapat ditambah unit Python lanjutan, jalur bahasa lain, leaderboard, dan paket institusi (lihat Out-of-scope). Model pendapatan freemium/premium/B2B pada README menjadi rencana keberlanjutan, bukan bagian implementasi MVP.

---

## 5. d. Batasan Perangkat Lunak

### 5.1 Aktor dan hak akses

| Aktor | Hak akses |
|---|---|
| **Guest** | Melihat landing page, registrasi, login. |
| **Learner** | Mengikuti pelajaran, menjawab soal, membuka terjemahan, menjelajah dan menyimpan istilah, review kamus, melihat dashboard progres dan profil. |
| **Admin** | Semua akses panel admin: CRUD unit, pelajaran, soal, istilah, serta melihat statistik ringkas. Tidak mengikuti pelajaran sebagai learner. |

### 5.2 In-scope (MVP)

1. Registrasi, login, logout dengan email dan password.
2. Peta belajar: 1 jalur Python Dasar, 4 unit × 3 pelajaran = **12 pelajaran**, terbuka berurutan.
3. Pelajaran 5–10 menit: materi singkat (EN + bantuan ID) + contoh kode + ±8 soal.
4. Empat tipe soal: pilihan ganda, menyusun kode, mengisi bagian kosong, menemukan kesalahan kode.
5. Bantuan terjemahan bertingkat per unit dan tombol "Lihat terjemahan" yang tercatat.
6. Kamus global ±**40 istilah**, kamus pribadi (otomatis dari pelajaran + simpan manual).
7. Sesi review istilah dengan sistem Leitner 5 kotak.
8. XP, level, target harian, streak, dan 8 lencana tetap.
9. Dashboard progres dan profil.
10. Panel admin (Filament) untuk konten dan statistik ringkas.

### 5.3 Out-of-scope (fase berikutnya)

| Fitur | Alasan ditunda |
|---|---|
| Leaderboard mingguan | Diprioritaskan fitur inti; dapat ditambah setelah basis pengguna ada. |
| Placement test | Volume konten MVP (12 pelajaran) belum memerlukan lompatan level. |
| Code runner / eksekusi kode | Butuh sandbox dan menambah risiko keamanan; semua soal MVP dapat dinilai dengan pencocokan jawaban. |
| Aplikasi mobile native | Web mobile-first sudah dapat diakses dari HP; satu codebase untuk tim 3 orang. |
| Login dengan Google / OAuth | Menambah integrasi pihak ketiga tanpa menambah nilai inti. |
| Freemium, premium, payment gateway | Tidak dinilai di UTS; menambah beban keamanan transaksi. |
| Dashboard pengajar / paket B2B | Bagian model bisnis jangka panjang. |
| Jalur bahasa selain Python, streak freeze, notifikasi email/push | Penambahan scope di luar MVP. |

### 5.4 Platform

**Aplikasi web responsif mobile-first** (lebar minimum 360 px). Alasan: persona belajar di HP pada waktu luang; tidak perlu instalasi; satu codebase untuk learner dan admin; interaksi drag-and-drop menyusun kode tetap dapat dibuat di web.

**Stack:** Laravel (monolith) · Blade + Livewire 3 + Alpine.js + Tailwind CSS · Filament (panel admin) · SortableJS (drag-and-drop) · MySQL/MariaDB · VPS (Nginx + PHP-FPM).

### 5.5 Data yang disimpan

| Data | Sumber |
|---|---|
| Akun pengguna (nama, email, hash password, role) | Registrasi pengguna |
| Unit, pelajaran, soal, istilah, lencana | Diinput admin (konten ditulis tim) |
| Percobaan pelajaran dan jawaban per soal (termasuk pembukaan terjemahan) | Aktivitas learner |
| Kotak Leitner dan jadwal review per istilah per pengguna | Sistem (LeitnerService) |
| XP, level, streak, aktivitas harian, lencana yang diperoleh | Sistem (XpService, StreakService, BadgeService) |

Data pribadi dibatasi pada nama dan email. Tidak ada data pembayaran.

### 5.6 Integrasi

Tidak ada integrasi API pihak ketiga pada MVP. Dependensi hanya berupa library open-source (Laravel, Livewire, Filament, Alpine, Tailwind, SortableJS) berlisensi MIT.

### 5.7 Asumsi dan keterbatasan

- Tim 3 orang, ±10 jam/orang/minggu selama 8 minggu (±240 jam total).
- Konten (12 pelajaran, ±96 soal, ±40 istilah) ditulis sendiri oleh tim; akurasi bahasa ditinjau silang antaranggota.
- VPS tersedia minimal sejak minggu ke-6 untuk uji pengguna.
- Zona waktu acuan streak dan target harian: **WIB (Asia/Jakarta)**.
- Bukti masalah berasal dari referensi sekunder, bukan survei primer.

---

## 6. Kebutuhan Fungsional dan Non-Fungsional

Prioritas memakai MoSCoW: **M** = Must, **S** = Should, **C** = Could.

### 6.1 Kebutuhan fungsional

| ID | Kebutuhan | Aktor | Prioritas |
|---|---|---|:-:|
| FR-01 | Sistem memungkinkan guest mendaftar dengan nama, email unik, dan password (min. 8 karakter). | Guest | M |
| FR-02 | Sistem memungkinkan pengguna login dan logout; pengguna diarahkan ke halaman sesuai role. | Guest, Learner, Admin | M |
| FR-03 | Sistem menampilkan peta belajar berisi unit dan pelajaran beserta status (terkunci, terbuka, lulus). | Learner | M |
| FR-04 | Sistem menampilkan pelajaran berisi materi singkat, contoh kode, dan rangkaian soal. | Learner | M |
| FR-05 | Sistem menerima jawaban untuk 4 tipe soal, menilai dengan pencocokan jawaban, dan menampilkan umpan balik benar/salah beserta penjelasan. Soal yang salah diulang sekali di akhir pelajaran. | Learner | M |
| FR-06 | Sistem menampilkan bantuan terjemahan sesuai tingkat unit dan mencatat setiap kali learner membuka terjemahan secara manual. | Learner | M |
| FR-07 | Sistem menghitung akurasi pelajaran, menentukan lulus (≥ 70%), memberikan XP, dan membuka pelajaran/unit berikutnya. | Learner | M |
| FR-08 | Sistem otomatis menambahkan istilah yang ditautkan ke pelajaran ke kamus pribadi learner saat pelajaran lulus. | Learner | M |
| FR-09 | Sistem menampilkan kamus global (cari istilah) dan memungkinkan learner menyimpan istilah ke kamus pribadi secara manual. | Learner | S |
| FR-10 | Sistem menyediakan sesi review berisi istilah yang jatuh tempo menurut Leitner dan memperbarui kotak tiap istilah sesuai jawaban. | Learner | M |
| FR-11 | Sistem mengakumulasi XP dan menghitung level pengguna. | Learner | M |
| FR-12 | Sistem mencatat target harian dan menghitung streak. | Learner | M |
| FR-13 | Sistem memberikan lencana ketika syaratnya terpenuhi dan menampilkannya di profil. | Learner | S |
| FR-14 | Sistem menampilkan dashboard: progres pelajaran, penguasaan istilah, XP/level, streak, lencana, dan riwayat aktivitas 7 hari. | Learner | M |
| FR-15 | Admin dapat membuat, mengubah, menghapus, dan mengurutkan unit dan pelajaran, termasuk tingkat bantuan terjemahan per unit. | Admin | M |
| FR-16 | Admin dapat mengelola soal untuk 4 tipe beserta kunci jawaban dan penjelasan EN/ID. | Admin | M |
| FR-17 | Admin dapat mengelola istilah (term, arti ID, definisi EN, contoh) dan menautkannya ke pelajaran. | Admin | M |
| FR-18 | Admin dapat melihat statistik ringkas: jumlah pengguna, pelajaran diselesaikan, dan 5 pelajaran dengan tingkat gagal tertinggi. | Admin | C |
| FR-19 | Learner dapat mengubah nama dan password. | Learner | C |

### 6.2 Kebutuhan non-fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Usability / responsif | Seluruh halaman learner dapat digunakan pada lebar layar 360 px tanpa scroll horizontal; target sentuh minimal 44 × 44 px. |
| NFR-02 | Performa | Halaman learner termuat < 3 detik pada koneksi 4G; umpan balik jawaban tampil < 1 detik. |
| NFR-03 | Keamanan | Password di-hash (bcrypt); proteksi CSRF bawaan Laravel; validasi input server-side; panel admin hanya untuk role admin (middleware/policy). |
| NFR-04 | Privasi | Data pribadi terbatas pada nama dan email; tidak dibagikan ke pihak ketiga. |
| NFR-05 | Keandalan | Backup database otomatis mingguan; HTTPS aktif di server produksi. |
| NFR-06 | Maintainability | Aturan bisnis (XP, streak, Leitner, lencana, penilaian soal) berada di service class terpisah dan memiliki unit test. |
| NFR-07 | Kompatibilitas | Mendukung dua versi terakhir Chrome, Firefox, Safari, dan Edge, termasuk Chrome Android. |

---

## 7. Aturan Bisnis

| ID | Aturan |
|---|---|
| BR-01 Urutan konten | Pelajaran pertama Unit 1 terbuka sejak registrasi. Pelajaran berikutnya terbuka setelah pelajaran sebelumnya lulus. Unit berikutnya terbuka setelah semua pelajaran unit sebelumnya lulus. |
| BR-02 Kelulusan | Akurasi = jawaban benar pada percobaan pertama ÷ jumlah soal. Lulus jika akurasi ≥ 70%. Pelajaran boleh diulang kapan saja. |
| BR-03 XP pelajaran | Pelajaran lulus: +20 XP, +2 XP per jawaban benar, +10 XP bonus jika akurasi 100%. XP penuh hanya pada kelulusan pertama; pengulangan pelajaran yang sudah lulus memberi +5 XP. Pelajaran tidak lulus: 0 XP. |
| BR-04 XP review | Menyelesaikan satu sesi review: +10 XP. |
| BR-05 Level | Level = ⌊total XP ÷ 100⌋ + 1. |
| BR-06 Target harian | Tercapai jika dalam satu hari kalender WIB learner menyelesaikan ≥ 1 pelajaran (lulus) **atau** ≥ 1 sesi review. |
| BR-07 Streak | Saat target harian pertama kali tercapai pada suatu hari: jika target juga tercapai kemarin, streak +1; jika tidak, streak = 1. Streak tampil 0 bila target kemarin dan hari ini belum tercapai. Tidak ada streak freeze. |
| BR-08 Bantuan terjemahan | Unit 1 = **Penuh** (teks EN + terjemahan ID tampil bersamaan). Unit 2–3 = **Sebagian** (EN saja; terjemahan muncul saat mengetuk "Lihat terjemahan"). Unit 4 = **Minimal** (EN saja; hanya istilah kunci yang dapat diketuk untuk melihat arti dari kamus). Setiap pembukaan manual dicatat. |
| BR-09 Leitner | 5 kotak dengan interval review 1, 2, 4, 7, 14 hari. Istilah baru masuk kotak 1 dengan jatuh tempo besok. Jawaban benar: naik satu kotak; jawaban salah: kembali ke kotak 1. Benar di kotak 5 = **dikuasai** (keluar dari jadwal review). |
| BR-10 Sesi review | Satu sesi berisi maksimal 10 istilah jatuh tempo, diurutkan dari kotak terendah. Format soal: EN→ID atau ID→EN (pilihan ganda) dan melengkapi kalimat dokumentasi singkat. |
| BR-11 Lencana | Dievaluasi setelah pelajaran lulus dan setelah sesi review. Delapan lencana tetap: (1) *Hello World* — pelajaran pertama lulus; (2) *Perfect Run* — satu pelajaran akurasi 100%; (3) *On Fire* — streak 3 hari; (4) *Week Warrior* — streak 7 hari; (5) *Unit Clear* — satu unit selesai; (6) *Pythonista* — semua unit selesai; (7) *Word Collector* — 10 istilah dikuasai; (8) *XP 500* — total XP ≥ 500. |
| BR-12 Penguasaan bahasa Inggris (dashboard) | Ditampilkan sebagai (a) persentase istilah dikuasai dari kamus pribadi dan (b) rasio soal yang dijawab tanpa membuka terjemahan. |

---

## 8. e. Metodologi Pengembangan

### 8.1 Metode terpilih: Scrumban

Scrumban menggabungkan **board Kanban dengan batas WIP** untuk alur kerja harian dan **siklus review 2 mingguan** ala Scrum untuk evaluasi dan perencanaan ulang.

| Karakteristik proyek | Mengapa Scrumban cocok |
|---|---|
| Tim kecil (3 orang) dengan jadwal kuliah yang tidak seragam | Tidak memerlukan daily stand-up sinkron dan ritual Scrum penuh; status cukup dipantau di board. |
| Dua jenis pekerjaan berjalan paralel: fitur (kode) dan konten (soal, istilah) | Kanban menangani aliran item konten kecil yang terus-menerus; fitur tetap direncanakan per siklus. |
| Kebutuhan dapat berubah setelah review dosen dan uji coba | Review tiap 2 minggu menjadi titik resmi untuk menerima perubahan dan menata ulang backlog. |
| Ada tenggat tetap (uji pengguna minggu ke-7) | Siklus 2 mingguan memberi milestone yang jelas tanpa kaku seperti Waterfall. |

**Perbandingan dengan alternatif:**

- **Waterfall** — ditolak: kebutuhan UX dan konten pasti berubah setelah dicoba; perubahan di akhir mahal.
- **Scrum murni** — kurang cocok: sprint planning, daily scrum, dan peran Scrum Master terlalu berat untuk 3 orang dengan ±10 jam/minggu.
- **Prototyping** — dipakai sebagian: prototipe UI soal dibuat lebih dulu di Sprint 1–2, tetapi tidak cukup sebagai kerangka manajemen proyek penuh.

### 8.2 Penerapan

| Elemen | Penerapan |
|---|---|
| Board | Kolom: Backlog → Ready → In Progress (WIP ≤ 2/orang) → Review (code review/uji silang) → Done. Tools: GitHub Projects. |
| Siklus | 4 siklus × 2 minggu. Setiap akhir siklus: review (demo ke tim/dosen) + retrospektif singkat (30 menit) + penataan ulang backlog. |
| Sinkronisasi | Update asinkron di grup chat 3×/minggu; sesi kerja bersama 1×/minggu (1 jam). |
| Definition of Done | Fitur memenuhi kriteria FR terkait, lolos code review satu anggota lain, service memiliki unit test, tampil benar di layar 360 px, ter-merge ke branch `main`. |
| Penanganan perubahan | Permintaan baru masuk Backlog; hanya ditarik ke Ready pada review siklus. Fitur Could (FR-18, FR-19) menjadi yang pertama dikorbankan bila waktu kurang. |
| Alur tahap | Requirement (PRD) → desain (UML/ERD) → implementasi per siklus → testing (unit + black-box) → deployment → evaluasi pengguna. |

### 8.3 Work Breakdown Structure (WBS)

```text
1. ChillCode MVP
├── 1.1 Manajemen Proyek & Dokumentasi
│   ├── 1.1.1 Setup board, repo, dan konvensi kerja
│   ├── 1.1.2 Review & retrospektif siklus (4×)
│   └── 1.1.3 Dokumentasi akhir & panduan penggunaan
├── 1.2 Fondasi Sistem
│   ├── 1.2.1 Setup Laravel, Livewire, Tailwind, Filament
│   ├── 1.2.2 Migrasi, model Eloquent, dan seeder
│   ├── 1.2.3 Autentikasi & role middleware
│   └── 1.2.4 Layout dasar & komponen UI mobile-first
├── 1.3 Modul Pembelajaran
│   ├── 1.3.1 Peta belajar & penguncian konten
│   ├── 1.3.2 LessonPlayer (materi + navigasi soal)
│   ├── 1.3.3 Komponen UI 4 tipe soal
│   ├── 1.3.4 AnswerChecker per tipe soal
│   ├── 1.3.5 Bantuan terjemahan bertingkat + log
│   └── 1.3.6 LessonCompletionService
├── 1.4 Modul Kamus & Spaced Repetition
│   ├── 1.4.1 Kamus global & simpan manual
│   ├── 1.4.2 LeitnerService
│   └── 1.4.3 UI sesi review
├── 1.5 Modul Gamifikasi & Progres
│   ├── 1.5.1 XpService & level
│   ├── 1.5.2 StreakService & target harian
│   ├── 1.5.3 BadgeService & 8 lencana
│   └── 1.5.4 Dashboard progres & profil
├── 1.6 Panel Admin & Konten
│   ├── 1.6.1 Resource unit & pelajaran
│   ├── 1.6.2 Resource soal (form per tipe)
│   ├── 1.6.3 Resource istilah & relasi pelajaran
│   ├── 1.6.4 Statistik ringkas admin
│   └── 1.6.5 Penulisan konten (12 pelajaran, ±96 soal, ±40 istilah)
└── 1.7 Pengujian, Deployment & Evaluasi
    ├── 1.7.1 Unit/feature test service
    ├── 1.7.2 Black-box testing seluruh FR
    ├── 1.7.3 Deployment VPS (Nginx, PHP-FPM, MySQL, SSL, backup)
    └── 1.7.4 Evaluasi pengguna (pre/post test, SUS, analisis)
```

### 8.4 Estimasi effort

Satuan: **jam kerja (person-hour, PH)**. Kapasitas: 3 orang × 10 jam × 8 minggu = **240 PH**.

| ID WBS | Paket kerja | Owner | Effort (PH) | Dependency | Output |
|---|---|---|--:|---|---|
| 1.1.1 | Setup board, repo, konvensi | A3 | 4 | — | Board GitHub Projects, aturan branch |
| 1.1.2 | Review & retro (4×) | Semua | 12 | — | Catatan review per siklus |
| 1.1.3 | Dokumentasi akhir | A3 | 4 | 1.7.2 | Panduan penggunaan |
| 1.2.1 | Setup proyek Laravel | A1 | 6 | 1.1.1 | Skeleton aplikasi berjalan |
| 1.2.2 | Migrasi, model, seeder | A1 | 8 | 1.2.1 | Skema DB sesuai ERD |
| 1.2.3 | Autentikasi & role | A1 | 6 | 1.2.2 | Register/login/logout, middleware admin |
| 1.2.4 | Layout & komponen UI | A2 | 8 | 1.2.1 | Layout mobile-first, komponen dasar |
| 1.3.1 | Peta belajar | A2 | 6 | 1.2.2, 1.2.4 | Halaman `/learn` |
| 1.3.2 | LessonPlayer | A2 | 10 | 1.3.1 | Alur materi → soal → ringkasan |
| 1.3.3 | UI 4 tipe soal | A2 | 14 | 1.3.2 | 4 komponen Livewire soal |
| 1.3.4 | AnswerChecker | A1 | 8 | 1.2.2 | Penilaian 4 tipe + unit test |
| 1.3.5 | Bantuan terjemahan | A2 | 5 | 1.3.2 | Tampilan per tier + log reveal |
| 1.3.6 | LessonCompletionService | A1 | 6 | 1.3.4 | Akurasi, lulus, unlock |
| 1.4.1 | Kamus global & simpan | A2 | 6 | 1.2.4 | Halaman `/dictionary` |
| 1.4.2 | LeitnerService | A1 | 8 | 1.2.2 | Penjadwalan kotak + unit test |
| 1.4.3 | UI sesi review | A2 | 6 | 1.4.2 | Halaman `/review` |
| 1.5.1 | XpService & level | A1 | 4 | 1.3.6 | XP & level ter-update |
| 1.5.2 | StreakService | A1 | 6 | 1.3.6, 1.4.2 | Target harian & streak |
| 1.5.3 | BadgeService | A1 | 6 | 1.5.1, 1.5.2 | 8 lencana otomatis |
| 1.5.4 | Dashboard & profil | A2 | 8 | 1.5.1–1.5.3 | Halaman `/dashboard`, `/profile` |
| 1.6.1 | Resource unit & pelajaran | A3 | 6 | 1.2.2 | CRUD unit/pelajaran |
| 1.6.2 | Resource soal | A3 | 8 | 1.6.1 | Form soal per tipe |
| 1.6.3 | Resource istilah | A3 | 4 | 1.6.1 | CRUD istilah + relasi |
| 1.6.4 | Statistik admin | A3 | 5 | 1.3.6 | Widget statistik |
| 1.6.5 | Penulisan konten | A3 | 20 | 1.6.2, 1.6.3 | 12 pelajaran, ±96 soal, ±40 istilah |
| 1.7.1 | Unit/feature test | A1 | 6 | 1.5.3 | Test suite service |
| 1.7.2 | Black-box testing | A3 | 8 | 1.5.4, 1.6.5 | Laporan uji FR-01–FR-19 |
| 1.7.3 | Deployment VPS | A1 | 6 | 1.7.1 | Aplikasi live dengan HTTPS |
| 1.7.4 | Evaluasi pengguna | A3 | 8 | 1.7.3 | Hasil pre/post test & SUS |
| | **Subtotal pekerjaan** | | **212** | | |
| | **Buffer (integrasi, revisi, bug)** | | **28** | | ±12% kapasitas |
| | **Total** | | **240** | | |

**Beban per anggota** (termasuk 4 PH review/retro masing-masing): Anggota 1 = 74 PH, Anggota 2 = 67 PH, Anggota 3 = 71 PH. Sisa kapasitas Anggota 2 (±13 PH) dialokasikan untuk membantu penulisan konten dan black-box testing.

### 8.5 Jadwal (8 minggu setelah UTS)

Tanggal mulai diasumsikan Senin, 2 November 2026; sesuaikan dengan kalender kelas.

| Siklus | Minggu | Fokus | Milestone |
|---|---|---|---|
| 1 | 1–2 | Fondasi: 1.1.1, 1.2.x, 1.6.1, 1.6.3, mulai 1.6.5 | Login berjalan; admin dapat input unit, pelajaran, istilah |
| 2 | 3–4 | Pembelajaran: 1.3.x, 1.6.2, lanjut 1.6.5 | Learner dapat menyelesaikan satu pelajaran penuh (alur utama end-to-end) |
| 3 | 5–6 | Kamus, gamifikasi, deploy: 1.4.x, 1.5.x, 1.6.4, 1.7.1, 1.7.3, konten selesai | **Feature freeze akhir minggu 6**; aplikasi live di VPS |
| 4 | 7–8 | Uji & evaluasi: 1.7.2, 1.7.4 (uji pengguna 7 hari di minggu 7), perbaikan bug, 1.1.3 | Laporan evaluasi, dokumentasi akhir |

```mermaid
gantt
    title Jadwal Pengembangan ChillCode (8 minggu)
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Fondasi
    Setup & board            :a1, 2026-11-02, 3d
    Migrasi, model, auth     :a2, after a1, 7d
    Layout & UI dasar        :a3, after a1, 7d
    section Pembelajaran
    Peta belajar & LessonPlayer :b1, 2026-11-16, 7d
    UI 4 tipe soal & AnswerChecker :b2, after b1, 7d
    Terjemahan & completion  :b3, 2026-11-23, 7d
    section Kamus & Gamifikasi
    Leitner & sesi review    :c1, 2026-11-30, 10d
    XP, streak, lencana, dashboard :c2, 2026-11-30, 14d
    section Admin & Konten
    Resource admin           :d1, 2026-11-02, 21d
    Penulisan konten         :d2, 2026-11-09, 33d
    section Uji & Rilis
    Unit test & deploy VPS   :e1, 2026-12-07, 7d
    Feature freeze           :milestone, m1, 2026-12-13, 0d
    Uji pengguna 7 hari      :e2, 2026-12-14, 7d
    Black-box & analisis     :e3, 2026-12-14, 13d
```

---

## 9. f. Analisis Kebutuhan dan Desain Solusi

### 9.1 Use Case

| ID | Use case | Aktor | FR |
|---|---|---|---|
| UC-01 | Registrasi | Guest | FR-01 |
| UC-02 | Login/Logout | Guest, Learner, Admin | FR-02 |
| UC-03 | Melihat peta belajar | Learner | FR-03 |
| UC-04 | Mengikuti pelajaran | Learner | FR-04, FR-07, FR-08, FR-11–FR-13 |
| UC-05 | Menjawab soal (*include* dari UC-04) | Learner | FR-05 |
| UC-06 | Melihat terjemahan (*extend* UC-05) | Learner | FR-06 |
| UC-07 | Menjelajah & menyimpan istilah | Learner | FR-09 |
| UC-08 | Review istilah | Learner | FR-10–FR-13 |
| UC-09 | Melihat dashboard & profil | Learner | FR-14, FR-19 |
| UC-10 | Mengelola unit & pelajaran | Admin | FR-15 |
| UC-11 | Mengelola soal | Admin | FR-16 |
| UC-12 | Mengelola istilah | Admin | FR-17 |
| UC-13 | Melihat statistik | Admin | FR-18 |

```mermaid
flowchart LR
    Guest((Guest))
    Learner((Learner))
    Admin((Admin))

    subgraph ChillCode
        UC01([UC-01 Registrasi])
        UC02([UC-02 Login/Logout])
        UC03([UC-03 Melihat peta belajar])
        UC04([UC-04 Mengikuti pelajaran])
        UC05([UC-05 Menjawab soal])
        UC06([UC-06 Melihat terjemahan])
        UC07([UC-07 Menjelajah & menyimpan istilah])
        UC08([UC-08 Review istilah])
        UC09([UC-09 Melihat dashboard & profil])
        UC10([UC-10 Mengelola unit & pelajaran])
        UC11([UC-11 Mengelola soal])
        UC12([UC-12 Mengelola istilah])
        UC13([UC-13 Melihat statistik])
    end

    Guest --- UC01
    Guest --- UC02
    Learner --- UC02
    Learner --- UC03
    Learner --- UC04
    Learner --- UC07
    Learner --- UC08
    Learner --- UC09
    Admin --- UC02
    Admin --- UC10
    Admin --- UC11
    Admin --- UC12
    Admin --- UC13
    UC04 -. include .-> UC05
    UC06 -. extend .-> UC05
```

XP, level, streak, dan lencana bukan use case tersendiri; ketiganya merupakan perilaku sistem yang dipicu di akhir UC-04 dan UC-08.

### 9.2 Activity Diagram

**AD-01 — Mengikuti pelajaran (UC-04, UC-05, UC-06)**

```mermaid
flowchart TD
    S([Mulai]) --> A[Learner memilih pelajaran terbuka di peta belajar]
    A --> B[Sistem membuat LessonAttempt dan menampilkan materi sesuai tier terjemahan unit]
    B --> C[Sistem menampilkan soal berikutnya]
    C --> D{Learner membuka terjemahan?}
    D -- Ya --> E[Sistem menampilkan terjemahan dan mencatat reveal]
    D -- Tidak --> F[Learner mengirim jawaban]
    E --> F
    F --> G[Sistem menilai jawaban dengan AnswerChecker]
    G --> H{Benar?}
    H -- Ya --> I[Tampilkan umpan balik benar]
    H -- Tidak --> J[Tampilkan penjelasan dan masukkan soal ke antrean ulang]
    I --> K{Masih ada soal?}
    J --> K
    K -- Ya --> C
    K -- Tidak --> L[Sistem menghitung akurasi percobaan pertama]
    L --> M{Akurasi >= 70%?}
    M -- Tidak --> N[Tampilkan ringkasan tidak lulus dan opsi ulangi]
    M -- Ya --> O[Berikan XP, buka pelajaran berikutnya, tambahkan istilah ke kamus pribadi]
    O --> P[Perbarui target harian dan streak]
    P --> Q[Evaluasi lencana]
    Q --> R[Tampilkan ringkasan: XP, streak, lencana baru]
    N --> Z([Selesai])
    R --> Z
```

**AD-02 — Review istilah (UC-08)**

```mermaid
flowchart TD
    S([Mulai]) --> A[Learner membuka halaman review]
    A --> B[Sistem mengambil maks. 10 istilah jatuh tempo]
    B --> C{Ada istilah jatuh tempo?}
    C -- Tidak --> D[Tampilkan pesan 'Tidak ada review hari ini' dan jadwal berikutnya]
    C -- Ya --> E[Tampilkan soal istilah]
    E --> F[Learner menjawab]
    F --> G{Benar?}
    G -- Ya --> H{Kotak = 5?}
    H -- Ya --> I[Tandai istilah dikuasai]
    H -- Tidak --> J[Naikkan satu kotak, jadwalkan sesuai interval]
    G -- Tidak --> K[Kembalikan ke kotak 1, jatuh tempo besok]
    I --> L{Masih ada istilah?}
    J --> L
    K --> L
    L -- Ya --> E
    L -- Tidak --> M[Berikan 10 XP, perbarui target harian & streak, evaluasi lencana]
    M --> N[Tampilkan ringkasan sesi]
    D --> Z([Selesai])
    N --> Z
```

**AD-03 — Mengelola soal (UC-11)**

```mermaid
flowchart TD
    S([Mulai]) --> A[Admin membuka menu Soal di panel admin]
    A --> B[Admin memilih pelajaran dan tipe soal]
    B --> C[Sistem menampilkan form sesuai tipe]
    C --> D[Admin mengisi prompt EN/ID, opsi atau blok kode, kunci jawaban, penjelasan]
    D --> E[Sistem memvalidasi input]
    E --> F{Valid?}
    F -- Tidak --> G[Tampilkan pesan kesalahan per field]
    G --> D
    F -- Ya --> H[Simpan soal dan urutannya]
    H --> Z([Selesai])
```

### 9.3 Sequence Diagram

**SD-01 — Menjawab soal dan menyelesaikan pelajaran (UC-04, UC-05)**

```mermaid
sequenceDiagram
    actor L as Learner
    participant LP as LessonPlayer (Livewire)
    participant AC as AnswerChecker
    participant LCS as LessonCompletionService
    participant XP as XpService
    participant LS as LeitnerService
    participant SS as StreakService
    participant BS as BadgeService
    participant DB as MySQL

    L->>LP: buka /lessons/{id}
    LP->>DB: buat LessonAttempt, ambil Lesson + Questions
    LP-->>L: materi + soal pertama (sesuai tier terjemahan)
    loop setiap soal
        opt buka terjemahan
            L->>LP: revealTranslation(questionId)
            LP-->>L: teks terjemahan
        end
        L->>LP: submitAnswer(questionId, answer)
        LP->>AC: check(question, answer)
        AC-->>LP: isCorrect
        LP->>DB: simpan AttemptAnswer(is_correct, translation_revealed)
        LP-->>L: umpan balik + penjelasan
    end
    LP->>LCS: complete(attempt)
    LCS->>DB: hitung akurasi, set passed
    alt lulus (akurasi >= 70%)
        LCS->>XP: awardForLesson(user, attempt)
        XP->>DB: update xp_total, level
        LCS->>LS: addTermsFromLesson(user, lesson)
        LS->>DB: insert UserTerm (kotak 1)
        LCS->>SS: recordActivity(user, today)
        SS->>DB: upsert DailyActivity, update streak
        LCS->>BS: evaluate(user)
        BS->>DB: insert UserBadge baru
    end
    LCS-->>LP: CompletionResult
    LP-->>L: ringkasan (lulus/tidak, XP, streak, lencana)
```

**SD-02 — Review istilah (UC-08)**

```mermaid
sequenceDiagram
    actor L as Learner
    participant RS as ReviewSession (Livewire)
    participant LS as LeitnerService
    participant XP as XpService
    participant SS as StreakService
    participant BS as BadgeService
    participant DB as MySQL

    L->>RS: buka /review
    RS->>LS: dueTerms(user, limit 10)
    LS->>DB: query UserTerm next_review_at <= hari ini
    LS-->>RS: daftar istilah
    loop setiap istilah
        RS-->>L: soal istilah
        L->>RS: answer(userTermId, choice)
        RS->>LS: recordAnswer(userTerm, isCorrect)
        LS->>DB: update box, next_review_at, mastered_at
    end
    RS->>DB: simpan ReviewSession
    RS->>XP: awardForReview(user)
    RS->>SS: recordActivity(user, today)
    RS->>BS: evaluate(user)
    RS-->>L: ringkasan sesi
```

**SD-03 — Admin menambah soal (UC-11)**

```mermaid
sequenceDiagram
    actor A as Admin
    participant QR as QuestionResource (Filament)
    participant P as AdminPolicy
    participant DB as MySQL

    A->>QR: buka form Create Question
    QR->>P: authorize(admin)
    P-->>QR: diizinkan
    QR-->>A: form sesuai tipe soal
    A->>QR: submit data soal
    QR->>QR: validasi (prompt, payload, answer)
    alt valid
        QR->>DB: insert Question
        QR-->>A: notifikasi berhasil
    else tidak valid
        QR-->>A: pesan kesalahan per field
    end
```

### 9.4 Class Diagram

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string role
        +int xp_total
        +int level
        +int current_streak
        +int longest_streak
        +date last_goal_date
        +isAdmin() bool
    }
    class Unit {
        +int id
        +string title_en
        +string title_id
        +int order
        +string translation_tier
    }
    class Lesson {
        +int id
        +string title_en
        +string title_id
        +text content_en
        +text content_id
        +text code_example
        +int order
        +isUnlockedFor(User) bool
    }
    class Question {
        +int id
        +string type
        +text prompt_en
        +text prompt_id
        +json payload
        +json answer
        +text explanation_en
        +text explanation_id
    }
    class Term {
        +int id
        +string term
        +string meaning_id
        +text definition_en
        +text example
    }
    class LessonAttempt {
        +int id
        +int correct_count
        +int total_questions
        +decimal accuracy
        +bool passed
        +int xp_earned
    }
    class AttemptAnswer {
        +json user_answer
        +bool is_correct
        +bool translation_revealed
    }
    class UserTerm {
        +int box
        +date next_review_at
        +string source
        +datetime mastered_at
    }
    class ReviewSession {
        +int total
        +int correct
        +int xp_earned
    }
    class DailyActivity {
        +date activity_date
        +int lessons_passed
        +int reviews_completed
        +bool goal_met
    }
    class Badge {
        +string code
        +string name
        +string rule_type
        +int threshold
    }

    class AnswerChecker {
        +check(Question, mixed answer) bool
    }
    class LessonCompletionService {
        +complete(LessonAttempt) CompletionResult
    }
    class XpService {
        +awardForLesson(User, LessonAttempt) int
        +awardForReview(User) int
        +levelFor(int xp) int
    }
    class StreakService {
        +recordActivity(User, date) void
        +currentStreak(User) int
    }
    class LeitnerService {
        +addTermsFromLesson(User, Lesson) void
        +saveManual(User, Term) void
        +dueTerms(User, int limit) Collection
        +recordAnswer(UserTerm, bool correct) void
    }
    class BadgeService {
        +evaluate(User) Collection
    }

    Unit "1" --> "*" Lesson
    Lesson "1" --> "*" Question
    Lesson "*" --> "*" Term
    User "1" --> "*" LessonAttempt
    LessonAttempt "*" --> "1" Lesson
    LessonAttempt "1" --> "*" AttemptAnswer
    AttemptAnswer "*" --> "1" Question
    User "1" --> "*" UserTerm
    UserTerm "*" --> "1" Term
    User "1" --> "*" ReviewSession
    User "1" --> "*" DailyActivity
    User "*" --> "*" Badge

    LessonCompletionService ..> AnswerChecker
    LessonCompletionService ..> XpService
    LessonCompletionService ..> LeitnerService
    LessonCompletionService ..> StreakService
    LessonCompletionService ..> BadgeService
```

### 9.5 ERD

```mermaid
erDiagram
    users {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        enum role "learner|admin"
        int xp_total
        int level
        int current_streak
        int longest_streak
        date last_goal_date
        timestamp created_at
    }
    units {
        bigint id PK
        varchar title_en
        varchar title_id
        int sort_order
        enum translation_tier "full|partial|minimal"
    }
    lessons {
        bigint id PK
        bigint unit_id FK
        varchar title_en
        varchar title_id
        text content_en
        text content_id
        text code_example
        int sort_order
        tinyint estimated_minutes
    }
    questions {
        bigint id PK
        bigint lesson_id FK
        enum type "multiple_choice|arrange_code|fill_blank|find_bug"
        text prompt_en
        text prompt_id
        json payload
        json answer
        text explanation_en
        text explanation_id
        int sort_order
    }
    terms {
        bigint id PK
        varchar term UK
        varchar meaning_id
        text definition_en
        text example
    }
    lesson_term {
        bigint lesson_id PK, FK
        bigint term_id PK, FK
    }
    lesson_attempts {
        bigint id PK
        bigint user_id FK
        bigint lesson_id FK
        int correct_count
        int total_questions
        decimal accuracy
        boolean passed
        int xp_earned
        timestamp started_at
        timestamp completed_at
    }
    attempt_answers {
        bigint id PK
        bigint lesson_attempt_id FK
        bigint question_id FK
        json user_answer
        boolean is_correct
        boolean translation_revealed
        boolean is_retry
    }
    user_terms {
        bigint id PK
        bigint user_id FK
        bigint term_id FK
        tinyint box
        date next_review_at
        enum source "lesson|manual"
        timestamp mastered_at
    }
    review_sessions {
        bigint id PK
        bigint user_id FK
        int total
        int correct
        int xp_earned
        timestamp completed_at
    }
    daily_activities {
        bigint id PK
        bigint user_id FK
        date activity_date
        int lessons_passed
        int reviews_completed
        int xp_earned
        boolean goal_met
    }
    badges {
        bigint id PK
        varchar code UK
        varchar name
        varchar description
        varchar rule_type
        int threshold
    }
    user_badges {
        bigint user_id PK, FK
        bigint badge_id PK, FK
        timestamp awarded_at
    }

    units ||--o{ lessons : memiliki
    lessons ||--o{ questions : memiliki
    lessons ||--o{ lesson_term : menautkan
    terms ||--o{ lesson_term : ditautkan
    users ||--o{ lesson_attempts : melakukan
    lessons ||--o{ lesson_attempts : dicoba
    lesson_attempts ||--o{ attempt_answers : berisi
    questions ||--o{ attempt_answers : dijawab
    users ||--o{ user_terms : menyimpan
    terms ||--o{ user_terms : disimpan
    users ||--o{ review_sessions : menjalani
    users ||--o{ daily_activities : mencatat
    users ||--o{ user_badges : memperoleh
    badges ||--o{ user_badges : diberikan
```

Catatan desain:
- `user_terms` memiliki unique index (`user_id`, `term_id`); `daily_activities` unique (`user_id`, `activity_date`).
- Status lulus pelajaran diturunkan dari `lesson_attempts` (ada percobaan dengan `passed = true`), sehingga tidak perlu tabel progres terpisah.
- Struktur `payload` dan `answer` per tipe soal:
  - `multiple_choice`: `payload.options[]`, `answer.index`
  - `arrange_code`: `payload.blocks[]` (diacak saat tampil), `answer.order[]`
  - `fill_blank`: `payload.code_with_blanks`, `answer.blanks[]` (pencocokan tanpa memedulikan spasi berlebih)
  - `find_bug`: `payload.code_lines[]`, `answer.line_index`

### 9.6 Arsitektur

**Gaya arsitektur:** monolith berlapis (*layered monolith*) dengan pola MVC dan service layer.

```mermaid
flowchart TB
    subgraph Client
        B[Browser HP/Laptop]
    end
    subgraph VPS
        N[Nginx + TLS]
        subgraph Laravel["Aplikasi Laravel (PHP-FPM)"]
            P["Presentation: Blade views, Livewire components, Filament admin"]
            S["Application/Domain: Services (AnswerChecker, LessonCompletion, Xp, Streak, Leitner, Badge)"]
            M["Data access: Eloquent models"]
        end
        DB[(MySQL)]
        BK[Cron backup mingguan]
    end
    B -- HTTPS --> N --> P
    P --> S --> M --> DB
    BK -. mysqldump .-> DB
```

| Keputusan | Alasan | Trade-off |
|---|---|---|
| Monolith Laravel, bukan client-server SPA + REST API | Satu codebase, satu deployment, auth dan CSRF bawaan; cocok untuk tim 3 orang dalam 8 minggu. | Bila nanti ada aplikasi mobile native, perlu ditambah lapisan REST API. Service layer yang terpisah membuat penambahan ini tidak mengubah logika bisnis. |
| Livewire untuk interaksi soal | Interaktivitas tanpa membangun SPA terpisah; tim tetap menulis PHP/Blade. | Setiap aksi memicu request ke server; latensi lebih tinggi daripada SPA murni. Diterima karena aksi bersifat diskrit (submit jawaban), bukan real-time. |
| Filament untuk admin | CRUD siap pakai, menghemat effort Anggota 3 untuk konten dan QA. | Tampilan admin mengikuti gaya Filament; kustomisasi mendalam lebih sulit. |
| Aturan bisnis di service class | Dapat diuji unit secara terisolasi (NFR-06); tidak tersebar di komponen UI. | Menambah jumlah class dibanding menaruh logika langsung di komponen. |
| Tanpa eksekusi kode | Menghilangkan kebutuhan sandbox dan risiko keamanan. | Learner tidak bisa bereksperimen bebas dengan kode; soal harus dirancang dengan jawaban deterministik. |

### 9.7 Component Diagram

```mermaid
flowchart LR
    subgraph Presentation
        AuthUI[Auth Views]
        LearnMap[LearningMap]
        LP[LessonPlayer]
        QC[Question Components x4]
        Dict[Dictionary]
        Rev[ReviewSession]
        Dash[Dashboard & Profile]
        Admin[Filament Admin Resources]
    end
    subgraph Domain
        ACk[AnswerChecker]
        LCS[LessonCompletionService]
        XPS[XpService]
        STS[StreakService]
        LTS[LeitnerService]
        BGS[BadgeService]
        Pol[Policies & Role Middleware]
    end
    subgraph Data
        Models[Eloquent Models]
        MySQL[(MySQL)]
    end

    LP --> QC
    QC --> ACk
    LP --> LCS
    LCS --> XPS
    LCS --> LTS
    LCS --> STS
    LCS --> BGS
    Rev --> LTS
    Rev --> XPS
    Rev --> STS
    Rev --> BGS
    Dict --> LTS
    Dash --> Models
    LearnMap --> Models
    Admin --> Pol
    Admin --> Models
    AuthUI --> Models
    ACk --> Models
    XPS --> Models
    STS --> Models
    LTS --> Models
    BGS --> Models
    Models --> MySQL
```

### 9.8 Rencana route dan aksi

Karena arsitekturnya monolith, rencana API disajikan sebagai route web dan aksi Livewire.

| Method | Route | Komponen | Akses | FR |
|---|---|---|---|---|
| GET | `/` | Landing page | Publik | — |
| GET/POST | `/register` | Auth | Guest | FR-01 |
| GET/POST | `/login` | Auth | Guest | FR-02 |
| POST | `/logout` | Auth | Login | FR-02 |
| GET | `/learn` | `LearningMap` | Learner | FR-03 |
| GET | `/lessons/{lesson}` | `LessonPlayer` | Learner (pelajaran terbuka) | FR-04–FR-07 |
| GET | `/dictionary` | `Dictionary` | Learner | FR-09 |
| GET | `/review` | `ReviewSession` | Learner | FR-10 |
| GET | `/dashboard` | `Dashboard` | Learner | FR-14 |
| GET/PUT | `/profile` | `Profile` | Learner | FR-13, FR-19 |
| * | `/admin/*` | Filament resources | Admin | FR-15–FR-18 |

| Komponen Livewire | Aksi | Efek |
|---|---|---|
| `LessonPlayer` | `revealTranslation(questionId)` | Tampilkan terjemahan, tandai `translation_revealed` |
| `LessonPlayer` | `submitAnswer(questionId, answer)` | Nilai jawaban, simpan `AttemptAnswer`, kembalikan umpan balik |
| `LessonPlayer` | `finish()` | Panggil `LessonCompletionService::complete` |
| `Dictionary` | `search(query)`, `save(termId)` | Cari istilah; simpan manual ke `user_terms` |
| `ReviewSession` | `answer(userTermId, choice)`, `finish()` | Perbarui kotak Leitner; berikan XP dan streak |

### 9.9 Tabel traceability

| Requirement | Use Case | Activity | Sequence | Class | ERD | Komponen |
|---|---|---|---|---|---|---|
| FR-01, FR-02 | UC-01, UC-02 | — | — | User | users | Auth Views, Policies |
| FR-03 | UC-03 | AD-01 (awal) | — | Unit, Lesson | units, lessons, lesson_attempts | LearningMap |
| FR-04 | UC-04 | AD-01 | SD-01 | Lesson, LessonAttempt | lessons, lesson_attempts | LessonPlayer |
| FR-05 | UC-05 | AD-01 | SD-01 | Question, AttemptAnswer, AnswerChecker | questions, attempt_answers | Question Components, AnswerChecker |
| FR-06 | UC-06 | AD-01 | SD-01 | Unit, AttemptAnswer | units.translation_tier, attempt_answers.translation_revealed | LessonPlayer |
| FR-07 | UC-04 | AD-01 | SD-01 | LessonCompletionService, LessonAttempt | lesson_attempts | LessonCompletionService |
| FR-08 | UC-04 | AD-01 | SD-01 | LeitnerService, UserTerm | lesson_term, user_terms | LeitnerService |
| FR-09 | UC-07 | — | — | Term, UserTerm, LeitnerService | terms, user_terms | Dictionary, LeitnerService |
| FR-10 | UC-08 | AD-02 | SD-02 | LeitnerService, UserTerm, ReviewSession | user_terms, review_sessions | ReviewSession, LeitnerService |
| FR-11 | UC-04, UC-08 | AD-01, AD-02 | SD-01, SD-02 | XpService, User | users.xp_total, users.level | XpService |
| FR-12 | UC-04, UC-08 | AD-01, AD-02 | SD-01, SD-02 | StreakService, DailyActivity | daily_activities, users.current_streak | StreakService |
| FR-13 | UC-04, UC-08 | AD-01, AD-02 | SD-01, SD-02 | BadgeService, Badge | badges, user_badges | BadgeService |
| FR-14 | UC-09 | — | — | User, DailyActivity, UserTerm | users, daily_activities, user_terms | Dashboard |
| FR-15 | UC-10 | — | — | Unit, Lesson | units, lessons | Filament Admin |
| FR-16 | UC-11 | AD-03 | SD-03 | Question | questions | Filament Admin, Policies |
| FR-17 | UC-12 | — | — | Term | terms, lesson_term | Filament Admin |
| FR-18 | UC-13 | — | — | LessonAttempt | lesson_attempts | Filament Admin |

**Alur utama yang ditelusuri lengkap (syarat Checkpoint 6):**
FR-05 Menjawab soal → UC-05 → AD-01 → SD-01 → `Question`, `AttemptAnswer`, `AnswerChecker` → tabel `questions`, `attempt_answers` → komponen Question Components + AnswerChecker (lapisan Domain) → MySQL.

---

## 10. Rencana Evaluasi

| Aspek | Metode | Target |
|---|---|---|
| Pemahaman Python Dasar | Pre-test & post-test (bagian A: 8 soal konsep Python) | Rata-rata naik ≥ 20% |
| Penguasaan istilah teknis | Pre-test & post-test (bagian B: 7 soal istilah/kalimat dokumentasi) | Rata-rata naik ≥ 20% |
| Usability | Kuesioner SUS (10 butir) setelah 7 hari | Skor rata-rata ≥ 68 |
| Fungsionalitas | Black-box testing FR-01–FR-19 | Semua FR Must lulus |
| Logika bisnis | Unit test service (XP, streak, Leitner, lencana, AnswerChecker) | Seluruh test lulus |

**Prosedur uji pengguna:** 10–15 peserta sesuai persona → pre-test (15 soal) → memakai ChillCode 7 hari (disarankan 1 sesi/hari) → post-test (soal setara, urutan berbeda) → kuesioner SUS → analisis rata-rata dan persentase kenaikan.

---

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Penulisan konten (±96 soal) lebih lama dari estimasi | Uji pengguna tertunda | Konten dimulai sejak minggu 2; template soal per tipe; Anggota 2 membantu di siklus 3. |
| Drag-and-drop menyusun kode bermasalah di HP | Satu tipe soal tidak dapat dipakai | Prototipe SortableJS di siklus 2; cadangan berupa tombol naik/turun per blok. |
| Anggota berhalangan (ujian, sakit) | Jadwal mundur | Buffer 28 PH; fitur Could (FR-18, FR-19) dikorbankan lebih dulu; code review silang agar pengetahuan tidak terpusat. |
| VPS belum siap saat minggu 6 | Uji pengguna 7 hari gagal dijalankan | Siapkan VPS di siklus 1; cadangan: hosting PHP murah atau server lokal yang diekspos sementara. |
| Peserta uji kurang dari 10 | Hasil evaluasi lemah | Rekrut sejak minggu 5 dari beberapa komunitas; targetkan 15 agar aman. |
| Bukti latar belakang hanya referensi sekunder | Urgensi dipertanyakan saat defense | Gunakan sumber kredibel dan terbaru; kutip angka langsung dari sumber asli. |

---

## 12. Referensi

> Verifikasi setiap referensi dan angka dari sumber aslinya sebelum dikutip di proposal.

- **[R1]** EF Education First. *EF English Proficiency Index* (edisi terbaru). https://www.ef.com/wwen/epi/
- **[R2]** Guo, P. J. (2018). Non-Native English Speakers Learning Computer Programming: Barriers, Desires, and Design Opportunities. *Proceedings of CHI 2018*.
- **[R3]** Reich, J., & Ruipérez-Valiente, J. A. (2019). The MOOC pivot. *Science, 363*(6423), 130–131.
- **[R4]** Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin, 132*(3), 354–380.
- **[R5]** Guo, P. J., Kim, J., & Rubin, R. (2014). How video production affects student engagement: An empirical study of MOOC videos. *Proceedings of the First ACM Conference on Learning @ Scale*.
- **[R6]** Hamari, J., Koivisto, J., & Sarsa, H. (2014). Does gamification work? A literature review of empirical studies on gamification. *Proceedings of HICSS 2014*.
- **[R7]** Leitner, S. (1972). *So lernt man lernen*. Herder.
- **[R8]** Brooke, J. (1996). SUS: A "quick and dirty" usability scale. Dalam *Usability Evaluation in Industry*. Taylor & Francis.
- **[R9]** Panduan UTS RPL — Proposal Rancangan Perangkat Lunak (`PANDUAN.md`), berdasarkan RPS RPL MK36/INF153 revisi 2026 dan Panduan GEMASTIK XIX 2026.
