# PRD: ChillCode

> **ChillCode: Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis untuk Pemula Pemrograman**
>
> Tagline: *Learn to Code, One Step at a Time*

| Atribut | Nilai |
|---|---|
| Versi dokumen | 1.3 (skema PRD: Executive Summary → Risks & Roadmap) |
| Tanggal | 2 November 2026 |
| Mata kuliah | Rekayasa Perangkat Lunak (INF153 / MK36), Program Studi Informatika, Universitas Jambi; format acuan GEMASTIK XIX 2026 |
| Tim | Kelompok 7: Novindra Augustiar (F1E324002), M. Faris Daffarindra (F1E324003), Diky Bintang Pamungkas (F1E324025) |
| Peran | Anggota 1 (A1): backend & domain logic · Anggota 2 (A2): frontend pengguna · Anggota 3 (A3): admin, konten, QA & evaluasi |
| Status | Baseline produk dari proposal UTS. Untuk detail teknis (stack, nama tabel/kolom, route, payload soal, service), **issue GitHub #2-#34 dan `docs/BSD.md` adalah acuan**; PRD ini diselaraskan dengan keduanya |
| Anggaran biaya | Tidak ditetapkan di baseline (`TBD`). Kendala yang tercatat: 240 *person-hour* dan hosting VPS |

Dokumen ini memakai skema PRD lima bagian. Artefak UTS poin a–f pada `PANDUAN.md` tetap utuh dan dipetakan di bawah. Angka pada tujuan dan evaluasi adalah **target yang direncanakan, bukan hasil yang sudah dicapai**. Klaim dampak belum dianggap terbukti sampai uji pengguna dilakukan.

| Poin UTS | Lokasi di PRD ini |
|---|---|
| a. Judul dan positioning | [1. Proposed Solution](#proposed-solution) |
| b. Latar belakang ide | [1. Problem Statement](#problem-statement) |
| c. Tujuan dan manfaat | [1. Success Criteria](#success-criteria) |
| d. Batasan perangkat lunak | [2. User Personas](#user-personas), [2. Non-Goals](#non-goals), [4. Technical Specifications](#4-technical-specifications) |
| e. Metodologi, WBS, effort, jadwal | [5. Phased Rollout](#phased-rollout) |
| f. Analisis kebutuhan dan desain | [2. User Stories](#user-stories), [2. User Flows](#user-flows), [4. Architecture Overview](#architecture-overview) |

---

## Daftar Isi

1. [Executive Summary](#1-executive-summary)
2. [User Experience & Functionality](#2-user-experience--functionality)
3. [AI System Requirements](#3-ai-system-requirements)
4. [Technical Specifications](#4-technical-specifications)
5. [Risks & Roadmap](#5-risks--roadmap)
6. [Referensi](#6-referensi)
7. [Riwayat Revisi](#7-riwayat-revisi)

---

## 1. Executive Summary

### Problem Statement

Pemula pemrograman berbahasa Indonesia harus mempelajari konsep Python dasar dan bahasa Inggris teknis secara bersamaan, sementara pengalaman belajar yang mereka gunakan belum tentu mengintegrasikan kedua kebutuhan itu dalam satu alur yang bertahap dan terukur.

#### Konteks

Pemrograman dapat dipelajari melalui pendidikan formal, kursus daring, komunitas, maupun belajar mandiri. Bagi pemula berbahasa Indonesia, belajar tidak selalu hanya soal logika pemrograman: banyak nama fungsi, kata kunci, dokumentasi, petunjuk penggunaan *library*, dan pesan kesalahan ditulis dalam bahasa Inggris. Sebagian pemula harus memahami konsep pemrograman sambil menafsirkan bahasa Inggris teknis yang belum familier.

#### Landasan penelitian

- **Guo (2018)** menganalisis 840 respons dari 86 negara dan 74 bahasa ibu. Hambatan yang dilaporkan mencakup pemahaman materi instruksional, komunikasi teknis, membaca dan menulis kode, serta kebutuhan mempelajari bahasa Inggris dan pemrograman secara bersamaan [2]. Temuan ini tidak otomatis menggambarkan seluruh pemula Indonesia, tetapi menjadi dasar bahwa bahasa dapat menjadi bagian dari hambatan belajar pemrograman.
- **EF English Proficiency Index 2025** menempatkan Indonesia pada peringkat ke-80 dari 123 negara dan wilayah, skor 471, kategori "rendah" menurut indeks tersebut [1][6]. Ini indikator konteks kemampuan bahasa Inggris, **bukan** pengukuran langsung terhadap mahasiswa atau pemula pemrograman Indonesia, sehingga tidak dipakai sebagai bukti tunggal.

> **Keterbatasan bukti yang harus tetap dicatat:** landasan saat ini berasal dari literatur sekunder. Observasi primer dari target pengguna belum tercatat, dan urgensi di kalangan calon pengguna ChillCode masih perlu divalidasi melalui wawancara atau survei singkat sebelum proposal final.

#### Tiga bentuk masalah

1. **Hambatan memahami instruksi teknis.** Pemula dapat memahami konsep dalam bahasa Indonesia, tetapi kesulitan membaca dokumentasi, instruksi soal, atau istilah dalam bahasa Inggris.
2. **Istilah dipelajari tanpa konteks dan pengulangan terencana.** Istilah seperti *variable*, *loop*, *return*, *argument*, dan *debugging* mudah terlupakan bila hanya ditemui sesekali atau diterjemahkan terpisah.
3. **Kesulitan membangun kebiasaan belajar.** Materi panjang atau pasif terasa berat bagi pengguna dengan waktu terbatas. Guo, Kim, dan Rubin (2014) menemukan bahwa video pembelajaran daring yang lebih pendek cenderung memiliki keterlibatan lebih tinggi pada konteks yang mereka teliti [3]. Temuan ini menjadi pertimbangan desain konten singkat, **bukan** jaminan bahwa format pendek selalu meningkatkan hasil belajar.

Ketika dua kebutuhan dipisahkan sepenuhnya, pengguna berpindah antara materi coding, penerjemah umum, dan sumber kosakata teknis. Alur itu berpotensi menambah beban belajar dan menyulitkan pengguna menilai apakah mereka sudah memahami konsep dan istilah.

#### Rumusan masalah

1. Bagaimana merancang aplikasi web yang membantu pemula memahami Python dasar sambil mempelajari bahasa Inggris teknis dalam satu alur belajar yang terstruktur?
2. Bagaimana memberikan bantuan bahasa secara bertahap agar pemula dapat berlatih memahami instruksi Inggris tanpa selalu bergantung pada terjemahan?
3. Bagaimana mencatat perkembangan istilah teknis dan menjadwalkan pengulangannya agar proses belajar dapat dipantau serta dievaluasi?

#### Pola belajar saat ini

Tabel ini adalah pemetaan awal, bukan hasil survei kuantitatif.

| Pola belajar yang umum | Keterbatasan yang ingin ditangani ChillCode |
|---|---|
| Video tutorial berbahasa Indonesia | Mudah diikuti, tetapi istilah Inggris bisa hanya disebut sekilas; latihan dan pelacakan penguasaan istilah tidak selalu terintegrasi. |
| Dokumentasi atau kursus berbahasa Inggris | Memberi paparan bahasa teknis, tetapi sulit bagi pemula yang masih belajar konsep dasar dan istilah. |
| Belajar bahasa Inggris umum secara terpisah | Membantu bahasa Inggris umum, tetapi tidak selalu berfokus pada istilah dan kalimat dalam konteks coding. |
| Menerjemahkan istilah secara manual | Membantu pemahaman sesaat, tetapi tidak membangun ingatan istilah dalam konteks dan jadwal pengulangan. |

#### Solusi sejenis (benchmark konseptual awal)

Tabel ini bukan audit fitur menyeluruh. Ketersediaan bahasa, fitur, dan kebijakan tiap layanan harus diperiksa kembali pada penelitian kompetitor final.

| Produk | Fokus umum | Celah yang ingin diuji oleh ChillCode |
|---|---|---|
| SoloLearn | Belajar pemrograman daring dengan latihan dan elemen gamifikasi. | Memadukan latihan Python dengan penguatan bahasa Inggris teknis serta bantuan terjemahan bertingkat. |
| Mimo | Pembelajaran coding melalui pelajaran singkat dan praktik di perangkat digital. | Menempatkan kamus istilah IT pribadi sebagai bagian dari alur belajar. |
| Duolingo | Pembelajaran bahasa dengan pelajaran terstruktur dan gamifikasi. | Menggabungkan bahasa Inggris teknis dengan konsep dan soal Python, bukan bahasa umum saja. |
| Dicoding Academy | Pembelajaran teknologi dan pemrograman dengan jalur materi terstruktur. | Sesi ringkas 5–10 menit yang menggabungkan konsep coding dan latihan istilah teknis sekaligus. |

Pembanding ini menunjukkan *positioning* yang ingin diuji, **bukan** kesimpulan bahwa produk tersebut sama sekali tidak punya dukungan bahasa, pelajaran singkat, atau fitur serupa. Sebelum klaim kebaruan dikunci, tim perlu mendokumentasikan penelusuran situs resmi, percobaan produk, tanggal pengamatan, dan fitur yang benar-benar tersedia.

### Proposed Solution

ChillCode adalah aplikasi web responsif *mobile-first* yang memadukan praktik Python dasar, bantuan terjemahan yang dikurangi per unit, dan pengulangan istilah (Leitner) dalam pelajaran 5–10 menit, lalu mencatat kelulusan, XP, streak, dan penguasaan istilah pada satu akun.

**Judul:** ChillCode: Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis untuk Pemula Pemrograman
**Nama produk:** ChillCode · **Tagline:** *Learn to Code, One Step at a Time*

Judul menegaskan empat hal: produk berupa aplikasi web, pendekatan pembelajaran berupa microlearning, materi inti berupa Python dasar dan bahasa Inggris teknis, serta target pengguna berupa pemula pemrograman. Judul tidak memakai klaim AI, adaptif, atau pembelajaran cerdas karena kemampuan tersebut tidak termasuk dalam rancangan MVP.

#### Tujuan umum

Merancang dan mengembangkan aplikasi web *mobile-first* yang membantu pemula mempelajari Python dasar dan bahasa Inggris teknis melalui microlearning, latihan interaktif, terjemahan bertingkat, pengulangan istilah, dan pelacakan progres.

#### Lima pembeda dalam satu alur

1. **Dual learning:** setiap pelajaran melatih konsep Python dan istilah Inggris teknis yang berkaitan.
2. **Bantuan terjemahan bertingkat:** Unit 1 terjemahan penuh; Unit 2–3 terjemahan saat diminta; Unit 4 bantuan hanya pada istilah kunci.
3. **Kamus pribadi dan pengulangan berjarak:** istilah dari pelajaran masuk ke kamus pengguna dan dijadwalkan untuk diulang.
4. **Pelajaran singkat dan latihan aktif:** materi 5–10 menit diikuti soal pilihan ganda, menyusun kode, mengisi bagian kosong, dan menemukan kesalahan kode.
5. **Umpan balik progres:** XP, level, target harian, streak, lencana, dan dashboard.

Dasar pendukung: kajian meta-analisis Cepeda dkk. (2006) menemukan jarak waktu antarsesi belajar berhubungan dengan retensi pada tes akhir, dengan hasil bergantung pada interval dan waktu retensi [4]. Gamifikasi dipakai sebagai strategi pendukung, bukan jaminan motivasi; Hamari, Koivisto, dan Sarsa (2014) melaporkan banyak hasil positif tetapi menekankan pengaruhnya bergantung pada konteks dan pengguna [5].

#### Penilaian judul (Checkpoint 1, penilaian internal)

| Kriteria | Skor (0–2) | Alasan |
|---|:-:|---|
| Spesifik | 2 | Menyebut platform (web), metode (microlearning), dan materi (Python dasar + bahasa Inggris teknis). |
| Masalah/hasil jelas | 2 | Hasil yang dituju: meningkatkan pemahaman; direncanakan diukur dengan pre-test/post-test. |
| Target/konteks jelas | 2 | Pemula pemrograman. |
| Diferensiasi | 2 | Gabungan coding + bahasa Inggris teknis dalam satu alur belajar. |
| Tidak overclaim | 2 | Tidak memakai istilah AI/adaptif/cerdas. |
| Konsisten dengan scope | 2 | Python dasar, web, microlearning: semuanya in-scope. |
| Layak dikerjakan | 2 | 12 pelajaran, monolith Laravel, tanpa code runner. |
| Ringkas dan mudah diingat | 1 | Judul agak panjang; nama produk dan tagline membantu presentasi. |
| **Total** | **15/16** | **GREEN**, tidak ada skor 0 pada item kritis. |

#### Manfaat

**Bagi pengguna**

- Pembelajaran Python dasar dan istilah Inggris teknis dalam satu sesi 5–10 menit.
- Penjelasan istilah dalam konteks materi dan jadwal ulang untuk istilah yang belum dikuasai.
- Progres pelajaran, latihan, XP, streak, dan lencana terlihat pada dashboard.
- Akses melalui browser ponsel maupun laptop tanpa memasang aplikasi native.

**Bagi admin/pengelola konten**

- Pengelolaan materi, soal, tingkat bantuan terjemahan, dan istilah melalui panel admin.
- Pengenalan pelajaran dengan tingkat kegagalan tinggi sebagai bahan revisi konten, apabila statistik tersebut diaktifkan (FR-18, prioritas Could).

**Bagi pengembangan pembelajaran selanjutnya**

- Dasar untuk penambahan jalur Python lanjutan, bahasa pemrograman lain, dan fitur institusi.
- Pendekatan evaluasi yang dapat diulang untuk menilai pemahaman konsep, penguasaan istilah, dan usability.

Model freemium/premium/B2B pada README adalah potensi keberlanjutan, bukan bagian implementasi MVP.

#### Tujuan teknis MVP

- Membangun aplikasi web monolith Laravel dengan 4 tipe soal yang dinilai otomatis dengan pencocokan jawaban.
- Mengimplementasikan aturan XP, level, streak, lencana, dan Leitner sebagai service class yang dapat diuji unit (NFR-06).
- Men-deploy aplikasi ke VPS dengan HTTPS agar dapat dipakai pada uji pengguna tujuh hari.

### Success Criteria

Lima KPI berikut adalah target evaluasi, bukan hasil. Kenaikan skor pre/post-test harus dibaca bersama ukuran sampel dan desain soal, dan tidak boleh dilaporkan sebagai dampak terverifikasi sebelum uji pengguna dilakukan.

| ID | KPI | Ambang lulus | Fitur terkait |
|---|---|---|---|
| G-01 | Rata-rata skor post-test bagian Python (8 soal konsep) dibanding pre-test | Naik ≥ 20% | Materi, contoh kode, empat tipe soal, umpan balik (FR-04, FR-05, FR-07) |
| G-02 | Rata-rata skor post-test bagian istilah (7 soal istilah/kalimat dokumentasi) dibanding pre-test; istilah berstatus dikuasai tercatat | Naik ≥ 20% | Terjemahan bertingkat, kamus, review (FR-06, FR-08–FR-10) |
| G-03 | Skor rata-rata System Usability Scale setelah pemakaian 7 hari | ≥ 68 | Antarmuka pada lebar 360 px tanpa scroll horizontal, navigasi pelajaran, dashboard (NFR-01, FR-14) |
| G-04 | Admin menambah satu unit, satu pelajaran, soal, dan istilah tanpa mengubah kode aplikasi | Berhasil pada panel admin | Panel admin Filament (FR-15–FR-17) |
| G-05 | Kebutuhan fungsional prioritas Must lulus pengujian; aplikasi tersedia di lingkungan uji | 100% FR Must lulus; HTTPS aktif | Seluruh sistem dan deployment (NFR-05) |

Prosedur yang mengikat KPI G-01, G-02, dan G-03 ada di [Verification](#verification).

---

## 2. User Experience & Functionality

### User Personas

| Pihak | Karakteristik dan kebutuhan | Hak akses |
|---|---|---|
| Pengunjung (guest) | Belum punya akun. Perlu melihat halaman informasi serta mendaftar atau masuk. | Landing page, registrasi, login. |
| Pengguna (learner) | Siswa SMA/SMK, mahasiswa awal, atau pembelajar mandiri yang baru mulai belajar Python dan masih membutuhkan dukungan memahami istilah Inggris. | Mengikuti pelajaran terbuka, menjawab soal, membuka bantuan terjemahan, mencari/menyimpan istilah, menjalankan review, melihat dashboard/profil, dan mengubah nama/password. |
| Admin konten | Anggota tim atau pengelola yang menulis dan memperbarui unit, materi, soal, istilah, dan penjelasan. | Mengelola unit, pelajaran, soal, istilah, serta melihat statistik ringkas. Admin tidak memakai panel admin sebagai pengguna dalam MVP. |
| Institusi pendidikan | Pemangku kepentingan potensial untuk laporan pembelajaran kelompok. | **Bukan bagian MVP.** |

**Persona kerja untuk perekrutan peserta uji:** usia sekitar 16–25 tahun, belum pernah atau baru kurang dari 3 bulan belajar coding, bahasa Inggris dasar–menengah, belajar mandiri dari ponsel atau laptop pada waktu luang singkat.

### User Stories

Kriteria selesai tiap cerita berada langsung di bawah cerita itu. Indeks prioritas MoSCoW (**M** = Must, **S** = Should, **C** = Could) mengikuti tabel kebutuhan. Aturan angka (XP, ambang lulus, interval Leitner) bersifat normatif di [Business Rules](#business-rules).

> **Catatan konsistensi dengan proposal:** tabel FR pada proposal PDF hanya memuat FR-01–FR-18 dan tidak memuat baris review istilah (sehingga FR-10 dst. bergeser), padahal tabel use case, WBS, rute, dan traceability proposal memakai FR-01–FR-19. PRD ini mempertahankan penomoran FR-01–FR-19 supaya semua rujukan silang konsisten. Pada proposal final, tabel FR perlu ditambah baris review istilah (FR-10) dan baris ubah profil (FR-19).

| ID | Kebutuhan | Aktor | Prioritas |
|---|---|---|:-:|
| FR-01 | Sistem memungkinkan pengunjung mendaftar dengan nama, email unik, dan password minimal 8 karakter. | Pengunjung | M |
| FR-02 | Sistem memungkinkan pengguna login/logout dan mengarahkan pengguna ke halaman sesuai role. | Pengunjung, Pengguna, Admin | M |
| FR-03 | Sistem menampilkan peta unit dan pelajaran beserta status terkunci, terbuka, atau lulus. | Pengguna | M |
| FR-04 | Sistem menampilkan materi singkat, contoh kode, dan kumpulan soal untuk setiap pelajaran. | Pengguna | M |
| FR-05 | Sistem menerima empat tipe jawaban, menilai secara otomatis, menampilkan umpan balik benar/salah beserta penjelasan, dan mengulang soal salah sekali di akhir pelajaran. | Pengguna | M |
| FR-06 | Sistem menampilkan bantuan terjemahan sesuai tingkat unit dan mencatat saat pengguna membuka terjemahan manual. | Pengguna | M |
| FR-07 | Sistem menghitung akurasi, menentukan kelulusan minimal 70%, memberi XP, dan membuka pelajaran/unit berikutnya. | Pengguna | M |
| FR-08 | Sistem menambahkan istilah terkait ke kamus pribadi saat pelajaran lulus. | Pengguna | M |
| FR-09 | Sistem menampilkan kamus global dan memungkinkan pengguna mencari serta menyimpan istilah secara manual. | Pengguna | S |
| FR-10 | Sistem menyediakan sesi review istilah jatuh tempo menurut Leitner dan memperbarui kotak tiap istilah sesuai jawaban. | Pengguna | M |
| FR-11 | Sistem mengakumulasi XP dan menghitung level pengguna. | Pengguna | M |
| FR-12 | Sistem mencatat target harian dan menghitung streak. | Pengguna | M |
| FR-13 | Sistem memberi lencana saat syarat terpenuhi dan menampilkannya pada profil. | Pengguna | S |
| FR-14 | Sistem menampilkan dashboard progres pelajaran, penguasaan istilah, XP/level, streak, lencana, dan riwayat aktivitas tujuh hari. | Pengguna | M |
| FR-15 | Admin dapat membuat, mengubah, menghapus, serta mengurutkan unit dan pelajaran, termasuk tingkat terjemahan unit. | Admin | M |
| FR-16 | Admin dapat mengelola soal empat tipe, kunci jawaban, dan penjelasan EN/ID. | Admin | M |
| FR-17 | Admin dapat mengelola istilah, arti bahasa Indonesia, definisi bahasa Inggris, contoh, serta relasinya ke pelajaran. | Admin | M |
| FR-18 | Admin dapat melihat jumlah pengguna, jumlah pelajaran selesai, dan lima pelajaran dengan tingkat kegagalan tertinggi. | Admin | C |
| FR-19 | Pengguna dapat mengubah nama dan password. | Pengguna | C |

#### US-01 Registrasi (FR-01, UC-01) — Must

Sebagai pengunjung, saya ingin mendaftar dengan nama, email yang belum terpakai, dan password minimal 8 karakter agar saya memiliki akun untuk memulai jalur Python.

**Acceptance Criteria**

- Formulir menolak submit bila nama, email, atau password kosong.
- Email yang sudah terdaftar ditolak.
- Password kurang dari 8 karakter ditolak.
- Registrasi yang valid membuat akun dengan role `learner`.

#### US-02 Login dan logout (FR-02, UC-02) — Must

Sebagai pengunjung, pengguna, atau admin, saya ingin masuk dan keluar agar sesi saya sesuai role dan berakhir saat saya logout.

**Acceptance Criteria**

- Kredensial valid membuat sesi; kredensial tidak valid ditolak tanpa membuka data pengguna lain.
- Setelah login, pengguna diarahkan ke halaman yang sesuai role. URL tujuan per role tidak dikunci di baseline di luar ketersediaan rute pengguna dan `/admin` untuk admin.
- Logout mengakhiri sesi.
- Role `learner` tidak dapat membuka `/admin/*` (NFR-03).

#### US-03 Melihat peta belajar (FR-03, UC-03) — Must

Sebagai pengguna, saya ingin melihat peta unit dan pelajaran beserta status terkunci, terbuka, atau lulus agar saya tahu pelajaran mana yang boleh dikerjakan.

**Acceptance Criteria**

- Pelajaran pertama Unit 1 berstatus terbuka sejak registrasi (BR-01).
- Pelajaran lain berstatus terkunci sampai pelajaran sebelumnya lulus.
- Unit berikutnya terkunci sampai seluruh pelajaran unit sebelumnya lulus.
- Pelajaran yang sudah punya percobaan `passed = true` (tabel `lesson_attempts`) tampil lulus.

#### US-04 Mengikuti pelajaran (FR-04, UC-04) — Must

Sebagai pengguna, saya ingin membaca materi singkat, contoh kode, dan kumpulan soal pada pelajaran yang terbuka agar saya berlatih Python dan istilah teknis dalam satu sesi.

**Acceptance Criteria**

- Hanya pelajaran berstatus terbuka yang dapat dibuka.
- Satu pelajaran menampilkan konten bahasa Inggris, bantuan bahasa Indonesia sesuai tier unit, contoh kode, dan kumpulan soal.
- Durasi target konten per pelajaran adalah 5–10 menit. MVP memuat 4 unit × 3 pelajaran = 12 pelajaran, masing-masing sekitar 8 soal.
- Sistem membuat `LessonAttempt` saat pelajaran dimulai.

#### US-05 Menjawab soal (FR-05, UC-05) — Must

Sebagai pengguna, saya ingin menjawab empat tipe soal dan langsung melihat benar atau salah beserta penjelasannya agar saya tahu bagian mana yang belum saya pahami.

**Acceptance Criteria**

- Tipe yang diterima: pilihan ganda, menyusun kode, mengisi bagian kosong, dan menemukan kesalahan kode.
- Setiap jawaban dinilai dengan pencocokan kunci, disimpan, lalu menampilkan umpan balik benar/salah dan penjelasan.
- Soal yang salah pada percobaan pertama diulang sekali di akhir pelajaran.
- Akurasi kelulusan hanya menghitung jawaban pada percobaan pertama (BR-02).
- Umpan balik jawaban tampil dalam waktu < 1 detik pada kondisi uji yang dicatat (NFR-02).

#### US-06 Membuka terjemahan (FR-06, UC-06) — Must

Sebagai pengguna, saya ingin melihat bantuan bahasa Indonesia sesuai tingkat unit agar saya dapat membaca instruksi Inggris dengan bantuan yang berkurang seiring unit.

**Acceptance Criteria**

- Unit 1 (tier Penuh): teks Inggris dan terjemahan Indonesia tampil bersamaan.
- Unit 2–3 (tier Sebagian): teks Inggris tampil; terjemahan muncul hanya setelah tombol "Lihat terjemahan".
- Unit 4 (tier Minimal): teks Inggris tampil; bantuan yang dapat dibuka terbatas pada arti istilah kunci.
- Setiap pembukaan manual tercatat pada percobaan (`lesson_attempts.translation_open_count`, issue #15; tabel `translation_logs` masih usulan).

#### US-07 Menyelesaikan pelajaran (FR-07, FR-08, FR-11, FR-12, UC-04) — Must

Sebagai pengguna, saya ingin sistem menghitung kelulusan, memberi XP, membuka pelajaran berikutnya, dan memasukkan istilah terkait ke kamus saya agar progres belajar tercatat.

**Acceptance Criteria**

- Akurasi = jumlah benar pada percobaan pertama ÷ jumlah soal. Lulus bila akurasi ≥ 70% (BR-02).
- Kelulusan pertama: +20 XP, +2 XP per jawaban benar, +10 XP bila akurasi 100%. Pengulangan pelajaran yang sudah lulus: +5 XP. Tidak lulus: 0 XP (BR-03).
- Level = ⌊total XP ÷ 100⌋ + 1 (BR-05).
- Bila lulus, pelajaran berikutnya terbuka dan istilah yang terhubung ke pelajaran masuk ke kamus pribadi pada kotak Leitner 1 (BR-01, BR-09).
- Bila tidak lulus, sistem menampilkan ringkasan dan opsi mengulang; konten berikutnya tetap terkunci.
- Setiap pelajaran lulus pada hari kalender WIB dihitung untuk target harian (BR-06, BR-07); percobaan tidak lulus tidak dihitung.

#### US-08 Mencari dan menyimpan istilah (FR-09, UC-07) — Should

Sebagai pengguna, saya ingin mencari kamus global dan menyimpan istilah secara manual agar saya bisa mengulang istilah di luar alur kelulusan pelajaran.

**Acceptance Criteria**

- Kamus global MVP memuat ±40 istilah.
- Pencarian mengembalikan istilah yang cocok dengan kueri.
- Menyimpan istilah manual membuat `UserTerm` dengan `source = manual` bila pasangan pengguna–istilah belum ada.
- Pasangan (`user_id`, `term_id`) unik.

#### US-09 Review istilah (FR-10, UC-08) — Must

Sebagai pengguna, saya ingin mengulang istilah yang jatuh tempo agar istilah yang belum dikuasai kembali pada jadwal yang tetap.

**Acceptance Criteria**

- Satu sesi memuat maksimal 10 istilah yang jatuh tempo (`next_review_at` ≤ tanggal WIB saat ini), diurutkan dari `next_review_at` terlama lalu kotak terendah (BR-10).
- Bentuk latihan: kartu balik. Kartu depan menampilkan istilah (Inggris); tombol "Tampilkan arti" membalik kartu ke arti, definisi, dan contoh; pengguna menilai diri "Saya tahu" (benar) atau "Belum hafal" (salah). Progres `x/10` tampil di atas.
- Jawaban benar menaikkan satu kotak; jawaban salah mengembalikan istilah ke kotak 1 dan menjadwalkan ulang besok (BR-09).
- Jawaban benar pada kotak 5 menandai istilah dikuasai dan mengeluarkannya dari jadwal review.
- Bila tidak ada istilah jatuh tempo, sistem menampilkan pesan itu dan jadwal review berikutnya.
- Menyelesaikan satu sesi memberi +10 XP (BR-04); sesi review tidak dihitung untuk target harian (BR-06).

#### US-10 Melihat progres (FR-11, FR-12, FR-13, FR-14, UC-09) — Must, kecuali lencana Should

Sebagai pengguna, saya ingin melihat pelajaran, penguasaan istilah, XP, level, streak, lencana, dan aktivitas tujuh hari agar saya dapat memantau kebiasaan belajar.

**Acceptance Criteria**

- Dashboard menampilkan progres pelajaran, persentase istilah dikuasai di kamus pribadi, rasio soal yang dijawab tanpa membuka terjemahan, XP, level, streak, lencana, dan riwayat aktivitas 7 hari (BR-12, FR-14).
- Target harian tercapai bila pada hari kalender WIB jumlah pelajaran lulus ≥ `daily_goal` (default 1); sesi review tidak dihitung (BR-06).
- Streak bertambah 1 bila target hari ini dan kemarin tercapai; menjadi 1 bila hanya hari ini; tampil 0 bila target kemarin dan hari ini belum tercapai. Tidak ada streak freeze (BR-07). Zona waktu: Asia/Jakarta.
- Delapan lencana tetap dievaluasi setelah pelajaran lulus dan setelah sesi review, lalu tampil di profil (BR-11). Pemberian lencana adalah prioritas Should (FR-13).

#### US-11 Mengelola unit dan pelajaran (FR-15, UC-10) — Must

Sebagai admin, saya ingin membuat, mengubah, menghapus, dan mengurutkan unit serta pelajaran, termasuk tingkat terjemahan unit, agar konten dapat diperbarui tanpa mengubah kode.

**Acceptance Criteria**

- Hanya role `admin` yang dapat mengakses resource ini.
- Admin dapat menyimpan `translation_tier` unit: `full`, `partial`, atau `minimal`.
- Perubahan urutan tersimpan dan terlihat pada peta belajar pengguna.

#### US-12 Mengelola soal (FR-16, UC-11) — Must

Sebagai admin, saya ingin mengelola soal empat tipe beserta kunci jawaban dan penjelasan Inggris serta Indonesia agar penilaian otomatis punya kunci yang deterministik.

**Acceptance Criteria**

- Form mengikuti tipe: `multiple_choice`, `arrange_code`, `fill_blank`, `find_bug`.
- Simpan ditolak bila prompt, payload, atau kunci jawaban tidak valid, dengan pesan per field.
- Soal yang valid tersimpan beserta urutannya pada pelajaran.

#### US-13 Mengelola istilah (FR-17, UC-12) — Must

Sebagai admin, saya ingin mengelola istilah, arti bahasa Indonesia, definisi bahasa Inggris, contoh, dan relasinya ke pelajaran agar kamus dan review memakai data yang sama dengan materi.

**Acceptance Criteria**

- Satu istilah punya `term` unik, `meaning_id`, `definition_en`, dan contoh.
- Admin dapat menautkan istilah ke satu atau lebih pelajaran lewat `lesson_term`.
- Istilah yang tertaut ditambahkan ke kamus pengguna saat pelajaran terkait lulus (US-07).

#### US-14 Melihat statistik admin (FR-18, UC-13) — Could

Sebagai admin, saya ingin melihat jumlah pengguna, jumlah pelajaran selesai, dan lima pelajaran dengan tingkat kegagalan tertinggi agar saya tahu konten yang perlu ditinjau.

**Acceptance Criteria**

- Widget menampilkan tiga angka itu dari data percobaan.
- Fitur ini boleh ditunda bila kapasitas 240 PH tidak cukup; penundaan tidak menggagalkan G-05.

#### US-15 Mengubah profil (FR-19, UC-09) — Could

Sebagai pengguna, saya ingin mengubah nama dan password agar data akun tetap sesuai.

**Acceptance Criteria**

- Nama baru tersimpan pada akun yang sedang login.
- Password baru ditolak bila kurang dari 8 karakter; password yang valid disimpan sebagai hash.
- Fitur ini boleh ditunda bila kapasitas tidak cukup; penundaan tidak menggagalkan G-05.

### Business Rules

| ID | Aturan |
|---|---|
| BR-01 Urutan konten | Pelajaran pertama Unit 1 terbuka sejak registrasi. Pelajaran berikutnya terbuka setelah pelajaran sebelumnya lulus. Unit berikutnya terbuka setelah seluruh pelajaran unit sebelumnya lulus. |
| BR-02 Kelulusan | Akurasi = jawaban benar pada percobaan pertama ÷ jumlah soal. Lulus jika akurasi ≥ 70%; pelajaran boleh diulang. |
| BR-03 XP pelajaran | Kelulusan pertama: +20 XP, +2 XP per jawaban benar, +10 XP bonus jika akurasi 100%. Pengulangan pelajaran yang sudah lulus: +5 XP. Pelajaran tidak lulus: 0 XP. |
| BR-04 XP review | Menyelesaikan satu sesi review: +10 XP. |
| BR-05 Level | Level = ⌊total XP ÷ 100⌋ + 1. |
| BR-06 Target harian | Tercapai jika dalam hari kalender WIB jumlah pelajaran **lulus** ≥ `users.daily_goal` (default 1, dapat diubah 1-5 di profil). Sesi review tidak dihitung untuk target harian (tetap +10 XP). *Catatan: proposal PDF menghitung juga satu sesi review; keputusan tim saat ini hanya pelajaran lulus.* |
| BR-07 Streak | Saat target harian pertama kali tercapai pada suatu hari: bila target juga tercapai kemarin, streak +1; bila tidak, streak = 1. Streak tampil 0 bila target kemarin dan hari ini belum tercapai. Tidak ada streak freeze. |
| BR-08 Terjemahan | Unit 1 = tier **Penuh** (EN + terjemahan ID tampil bersamaan). Unit 2–3 = tier **Sebagian** (EN saja; tombol "Lihat terjemahan"). Unit 4 = tier **Minimal** (EN saja; arti istilah kunci dapat dibuka). Setiap pembukaan manual dicatat. |
| BR-09 Leitner | Lima kotak dengan interval 1, 2, 4, 7, 14 hari. Istilah baru masuk kotak 1 dan jatuh tempo besok. Benar: naik satu kotak; salah: kembali ke kotak 1. Benar di kotak 5 = **dikuasai** (keluar dari jadwal review). |
| BR-10 Sesi review | Maksimal 10 istilah jatuh tempo per sesi, diurutkan dari `next_review_at` terlama lalu kotak terendah. Bentuk latihan: kartu balik dengan penilaian diri "Saya tahu"/"Belum hafal" (issue #21). |
| BR-11 Lencana | Delapan lencana tetap, dievaluasi setelah pelajaran lulus dan setelah sesi review: (1) *Hello World*: pelajaran pertama lulus; (2) *Perfect Run*: satu pelajaran akurasi 100%; (3) *On Fire*: streak 3 hari; (4) *Week Warrior*: streak 7 hari; (5) *Unit Clear*: satu unit selesai; (6) *Pythonista*: semua unit selesai; (7) *Word Collector*: minimal 20 istilah di kamus pribadi; (8) *XP 500*: total XP ≥ 500. (Syarat tiap lencana mengikuti issue #24; proposal hanya menyebut nama.) |
| BR-12 Indikator penguasaan bahasa | Dashboard menampilkan persentase istilah dikuasai di kamus pribadi dan rasio soal yang dijawab tanpa membuka terjemahan. |

### User Flows

XP, level, streak, dan lencana bukan use case tersendiri. Semuanya perilaku sistem yang dipicu di akhir UC-04 dan UC-08.

| ID | Use case | Aktor | Requirement |
|---|---|---|---|
| UC-01 | Registrasi | Pengunjung | FR-01 |
| UC-02 | Login/logout | Pengunjung, Pengguna, Admin | FR-02 |
| UC-03 | Melihat peta belajar | Pengguna | FR-03 |
| UC-04 | Mengikuti pelajaran | Pengguna | FR-04, FR-07, FR-08, FR-11–FR-13 |
| UC-05 | Menjawab soal | Pengguna | FR-05; bagian dari UC-04 |
| UC-06 | Membuka terjemahan | Pengguna | FR-06; memperluas alur UC-05 |
| UC-07 | Mencari/menyimpan istilah | Pengguna | FR-09 |
| UC-08 | Review istilah | Pengguna | FR-10–FR-13 |
| UC-09 | Melihat dashboard dan profil | Pengguna | FR-14, FR-19 |
| UC-10 | Mengelola unit dan pelajaran | Admin | FR-15 |
| UC-11 | Mengelola soal | Admin | FR-16 |
| UC-12 | Mengelola istilah | Admin | FR-17 |
| UC-13 | Melihat statistik admin | Admin | FR-18 |

```mermaid
flowchart LR
    Pengunjung((Pengunjung))
    Pengguna((Pengguna))
    Admin((Admin))

    subgraph ChillCode
        UC01([UC-01 Registrasi])
        UC02([UC-02 Login/logout])
        UC03([UC-03 Melihat peta belajar])
        UC04([UC-04 Mengikuti pelajaran])
        UC05([UC-05 Menjawab soal])
        UC06([UC-06 Membuka terjemahan])
        UC07([UC-07 Mencari/menyimpan istilah])
        UC08([UC-08 Review istilah])
        UC09([UC-09 Dashboard dan profil])
        UC10([UC-10 Mengelola unit dan pelajaran])
        UC11([UC-11 Mengelola soal])
        UC12([UC-12 Mengelola istilah])
        UC13([UC-13 Melihat statistik admin])
    end

    Pengunjung --- UC01
    Pengunjung --- UC02
    Pengguna --- UC02
    Pengguna --- UC03
    Pengguna --- UC04
    Pengguna --- UC07
    Pengguna --- UC08
    Pengguna --- UC09
    Admin --- UC02
    Admin --- UC10
    Admin --- UC11
    Admin --- UC12
    Admin --- UC13
    UC04 -. include .-> UC05
    UC06 -. extend .-> UC05
```

#### AD-01 Mengikuti pelajaran (UC-04, UC-05, UC-06)

Alur: pengguna memilih pelajaran terbuka; sistem menampilkan materi dan soal sesuai tier terjemahan; pengguna dapat membuka terjemahan lalu menjawab; jawaban dinilai, disimpan, dan diberi umpan balik; setelah semua soal, sistem menghitung akurasi percobaan pertama; bila ≥ 70% sistem mencatat kelulusan, memberi XP, membuka konten berikutnya, memperbarui kamus, aktivitas harian, streak, dan lencana; bila tidak lulus sistem menampilkan ringkasan dan opsi mengulang.

```mermaid
flowchart TD
    S([Mulai]) --> A[Pengguna memilih pelajaran terbuka di peta belajar]
    A --> B[Sistem membuat LessonAttempt dan menampilkan materi sesuai tier terjemahan unit]
    B --> C[Sistem menampilkan soal berikutnya]
    C --> D{Pengguna membuka terjemahan?}
    D -- Ya --> E[Sistem menampilkan terjemahan dan mencatat pembukaan]
    D -- Tidak --> F[Pengguna mengirim jawaban]
    E --> F
    F --> G[AnswerChecker menilai jawaban]
    G --> H{Benar?}
    H -- Ya --> I[Tampilkan umpan balik benar]
    H -- Tidak --> J[Tampilkan penjelasan dan masukkan soal ke antrean ulang]
    I --> K{Masih ada soal?}
    J --> K
    K -- Ya --> C
    K -- Tidak --> L[Sistem menghitung akurasi percobaan pertama]
    L --> M{Akurasi >= 70%?}
    M -- Tidak --> N[Tampilkan ringkasan tidak lulus dan opsi ulangi]
    M -- Ya --> O[Beri XP, buka pelajaran berikutnya, tambahkan istilah ke kamus pribadi]
    O --> P[Perbarui target harian dan streak]
    P --> Q[Evaluasi lencana]
    Q --> R[Tampilkan ringkasan: XP, streak, lencana baru]
    N --> Z([Selesai])
    R --> Z
```

#### AD-02 Review istilah (UC-08)

```mermaid
flowchart TD
    S([Mulai]) --> A[Pengguna membuka halaman review]
    A --> B[Sistem mengambil maks. 10 istilah jatuh tempo]
    B --> C{Ada istilah jatuh tempo?}
    C -- Tidak --> D[Tampilkan pesan tidak ada review hari ini dan jadwal berikutnya]
    C -- Ya --> E[Tampilkan soal istilah]
    E --> F[Pengguna menjawab]
    F --> G{Benar?}
    G -- Ya --> H{Kotak = 5?}
    H -- Ya --> I[Tandai istilah dikuasai]
    H -- Tidak --> J[Naikkan satu kotak, jadwalkan sesuai interval]
    G -- Tidak --> K[Kembalikan ke kotak 1, jatuh tempo besok]
    I --> L{Masih ada istilah?}
    J --> L
    K --> L
    L -- Ya --> E
    L -- Tidak --> M[Beri 10 XP, perbarui target harian dan streak, evaluasi lencana]
    M --> N[Tampilkan ringkasan sesi]
    D --> Z([Selesai])
    N --> Z
```

#### AD-03 Mengelola soal (UC-11)

```mermaid
flowchart TD
    S([Mulai]) --> A[Admin membuka menu Pertanyaan di panel admin]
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

#### SD-01 Menjawab soal dan menyelesaikan pelajaran (UC-04, UC-05)

Menggambarkan interaksi Pengguna, halaman `Lessons/Show` (LessonPlayer), AnswerChecker, LessonCompletionService, service XP/Leitner/streak/lencana, dan MySQL. Diagram meringkas urutan utama; cabang dan aturan bisnis dijelaskan di BR-01 sampai BR-12.

```mermaid
sequenceDiagram
    actor P as Pengguna
    participant UI as Lessons/Show.tsx (React + Inertia)
    participant PC as LessonAttemptController
    participant PJ as AnswerChecker
    participant MCS as LessonCompletionService
    participant XP as XpService
    participant SS as StreakService
    participant LS as LeitnerService
    participant BS as BadgeService
    participant DB as MySQL

    P->>UI: buka /lessons/{lesson} (lessons.show)
    UI->>PC: POST lessons.start
    PC->>DB: insert lesson_attempts
    PC-->>UI: attempt_id + questions (tanpa answer_key)
    loop setiap soal
        opt buka terjemahan
            UI->>PC: POST attempts.translation
            PC->>DB: increment translation_open_count
        end
        P->>UI: jawab
        UI->>PC: POST attempts.answer {question_id, answer}
        PC->>PJ: check(question, answer)
        PJ-->>PC: CheckResult
        PC->>DB: insert answer_attempts (is_correct, is_retry)
        PC-->>UI: is_correct, explanation, correct_answer, retry
    end
    UI->>PC: POST attempts.complete
    PC->>MCS: complete(attempt)
    MCS->>DB: update lesson_attempts (accuracy, passed)
    MCS->>XP: forLessonCompletion()
    alt passed (accuracy >= 70%)
        MCS->>SS: recordActivity(user, 'lesson')
        SS->>DB: upsert daily_activities, update streak
        MCS->>LS: add(user, term, 'lesson')
        LS->>DB: insert user_terms (box = 1, next_review_at = besok)
    end
    MCS->>BS: evaluate(user)
    BS->>DB: insert user_badges baru
    MCS-->>PC: CompletionResult
    PC-->>UI: ringkasan (lulus/tidak, XP, streak, lencana, materi berikutnya)
```

#### SD-02 Review istilah (UC-08)

```mermaid
sequenceDiagram
    actor P as Pengguna
    participant UI as Review/Index.tsx (React + Inertia)
    participant RC as ReviewController
    participant LS as LeitnerService
    participant XP as XpService
    participant SS as StreakService
    participant BS as BadgeService
    participant DB as MySQL

    P->>UI: buka /review (review)
    UI->>RC: POST review.start
    RC->>LS: due(user) (maks 10)
    LS->>DB: query user_terms mastered = false, next_review_at <= tanggal WIB
    RC->>DB: insert review_sessions
    RC-->>UI: daftar kartu
    loop setiap kartu
        UI-->>P: kartu depan (istilah)
        P->>UI: Tampilkan arti, lalu "Saya tahu" / "Belum hafal"
        UI->>RC: POST review.answer {user_term_id, is_correct}
        RC->>LS: recordAnswer(userTerm, is_correct)
        LS->>DB: update box, next_review_at, mastered
    end
    UI->>RC: POST review.complete
    RC->>XP: forReview() (+10 XP)
    RC->>SS: recordActivity(user, 'review') (tidak menghitung target harian)
    RC->>BS: evaluate(user)
    RC-->>UI: ringkasan sesi
```

#### SD-03 Admin menambah soal (UC-11)

```mermaid
sequenceDiagram
    actor A as Admin
    participant PR as QuestionResource (Filament)
    participant PO as Policy/Role Middleware
    participant DB as MySQL

    A->>PR: buka form Create Question
    PR->>PO: authorize(admin)
    PO-->>PR: diizinkan
    PR-->>A: form sesuai tipe soal
    A->>PR: submit data soal
    PR->>PR: validasi (prompt, payload, answer)
    alt valid
        PR->>DB: insert Question
        PR-->>A: notifikasi berhasil
    else tidak valid
        PR-->>A: pesan kesalahan per field
    end
```

### Non-Goals

Yang berikut **tidak** dibangun pada MVP. Pengelompokan v1.1 dan v2.0 adalah usulan urutan dari daftar yang sudah ada di baseline, bukan keputusan versi yang sudah dikunci. Proposal tidak memberi nomor versi. Urutan boleh diubah pada review siklus.

| Tidak dibangun di MVP | Alasan | Usulan fase |
|---|---|---|
| Leaderboard mingguan | Tidak diperlukan untuk membuktikan fungsi inti dual learning. | v1.1 |
| Placement test | Konten MVP hanya 12 pelajaran; penempatan level belum menjadi kebutuhan utama. | v1.1 |
| Streak freeze, notifikasi email/push, simulasi wawancara | Pengembangan lanjutan setelah validasi versi awal. | v1.1 |
| Code runner | Memerlukan sandbox dan kontrol keamanan tambahan; soal MVP dinilai dengan pencocokan jawaban. | v2.0 |
| Aplikasi mobile native | Web responsif memenuhi target akses awal dan mengurangi beban pengembangan untuk tim tiga orang. | v2.0 |
| Login Google/OAuth | Membutuhkan integrasi pihak ketiga yang tidak esensial untuk MVP. | v2.0 |
| Pembayaran, langganan premium, freemium aktif, payment gateway | Model bisnis dicatat sebagai potensi keberlanjutan, bukan fitur MVP. | v2.0 |
| Dashboard pengajar dan paket institusi/B2B | Membutuhkan kebutuhan serta peran pengguna tambahan. | v2.0 |
| Jalur bahasa selain Python | Pengembangan lanjutan setelah validasi versi awal. | v2.0 |
| Fitur AI, model bahasa, atau pembelajaran adaptif | Tidak dirancang; judul tidak boleh mengklaim kemampuan ini. | Tidak dijadwalkan |

**In-scope MVP**, supaya batasnya tetap eksplisit:

1. Registrasi, login, dan logout dengan email serta password.
2. Satu jalur Python dasar: 4 unit × 3 pelajaran = **12 pelajaran**, dibuka berurutan.
3. Pelajaran 5–10 menit: materi singkat bahasa Inggris, bantuan bahasa Indonesia, contoh kode, dan sekitar 8 soal.
4. Empat tipe soal: pilihan ganda, menyusun kode, mengisi bagian kosong, menemukan kesalahan kode.
5. Tingkat terjemahan per unit dan pencatatan saat pengguna membuka terjemahan secara manual.
6. Kamus global ±**40 istilah**, kamus pribadi, penyimpanan istilah manual, dan penambahan istilah terkait setelah pelajaran lulus.
7. Review istilah dengan sistem Leitner lima kotak.
8. XP, level, target harian, streak, dan **8 lencana tetap**.
9. Dashboard progres dan profil pengguna.
10. Panel admin untuk mengelola unit, pelajaran, soal, istilah, serta statistik ringkas sesuai prioritas.

---

## 3. AI System Requirements

Tidak berlaku. MVP tidak memanggil model, tidak menghasilkan jawaban dari sistem AI, dan tidak menyesuaikan jalur belajar secara adaptif. Penilaian soal memakai pencocokan kunci yang deterministik.

### Tool Requirements

Tidak ada tool atau API model. Integrasi pihak ketiga pada MVP tidak ada; rinciannya di [Integration Points](#integration-points). Daftar tool AI tetap kosong sampai cakupan produk berubah dan dicatat di Non-Goals.

### Evaluation Strategy

Tidak ada metrik kualitas keluaran model, precision, atau benchmark prompt karena tidak ada komponen AI. Kualitas produk diukur dengan KPI G-01 sampai G-05 dan rencana [Verification](#verification): pre-test/post-test, SUS, black-box FR-01–FR-19, dan unit test service domain.

---

## 4. Technical Specifications

### Architecture Overview

**Gaya arsitektur:** *layered monolith* dengan pola MVC dan service layer. Satu jalur Python dasar (12 pelajaran) dibangun dengan metode Scrumban, empat siklus dua mingguan, kapasitas 240 *person-hour* selama delapan minggu oleh tiga anggota.

**Aplikasi web responsif, mobile-first.** Alasan: pengguna belajar dari ponsel maupun laptop, tanpa instalasi, dan satu codebase melayani pengguna serta admin.

| Lapisan | Teknologi | Peran |
|---|---|---|
| Backend dan domain | Laravel 12 (PHP sesuai kebutuhan Laravel 12, minimal 8.2) | Routing, autentikasi, validasi, model data, aturan bisnis. |
| Antarmuka pengguna | Inertia.js + React (TypeScript `.tsx`), Vite, Tailwind CSS, Ziggy, @dnd-kit | Halaman web, interaksi soal, layout responsif. |
| Panel admin | Filament 5 (`filament/filament:^5.0`) | CRUD konten dan statistik ringkas. |
| Database | MySQL | Akun, konten, percobaan, jawaban, istilah, review, aktivitas, XP, lencana. |
| Deployment | VPS, Nginx, PHP-FPM, HTTPS, backup database mingguan | Lingkungan uji dan produksi awal. |

Drag-and-drop menyusun kode memakai `@dnd-kit/core` + `@dnd-kit/sortable` (sensor pointer dan touch), dengan tombol naik/turun sebagai *fallback* (issue #13).

Proposal memakai nama domain berbahasa Indonesia. Sejak 2 Nov 2026 seluruh nama tabel, kolom, model, service, controller, parameter route, dan variabel di PRD, BSD, IPD, dan issue memakai bahasa Inggris (konvensi Laravel); teks UI, isi materi, dan prosa dokumen tetap berbahasa Indonesia. Pemetaan nama lama ke baru ada di `RENAME_MAPPING.md`.

| Konsep | Nama di PRD dan kode |
|---|---|
| Aktor | Pengunjung (guest), Pengguna (learner), Admin |
| Pelajaran | `Lesson` (tabel `lessons`) |
| Soal | `Question` (tabel `questions`) |
| Istilah IT | `Term` (tabel `terms`); relasi ke materi: `lesson_term` |
| Istilah milik pengguna | `UserTerm` (tabel `user_terms`) |
| Percobaan pelajaran | `LessonAttempt` (tabel `lesson_attempts`) |
| Jawaban dalam percobaan | `AnswerAttempt` (tabel `answer_attempts`) |
| Aktivitas harian | `DailyActivity` (tabel `daily_activities`) |
| Halaman Inertia (React `.tsx`) | `Learn/Map`, `Lessons/Show` (LessonPlayer), `Dictionary/Index`, `Review/Index`, `Dashboard`, `Profile/Edit` |
| Service | `AnswerChecker`, `LessonCompletionService`, `XpService`, `StreakService`, `LeitnerService`, `BadgeService`, `ProgressService`, `TranslationService`, `AdminStatisticsService` |

Browser mengakses aplikasi melalui HTTPS dan Nginx. Aplikasi Laravel menyediakan lapisan presentasi (Inertia + React untuk pengguna, Filament untuk admin), service layer mengelola aturan domain, Eloquent menangani akses data, dan MySQL menyimpan data persisten. Backup mingguan berjalan melalui cron.

```mermaid
flowchart TB
    subgraph Client
        B[Browser HP/Laptop]
    end
    subgraph VPS
        N[Nginx + HTTPS]
        subgraph Laravel["Aplikasi Laravel (PHP-FPM)"]
            P["Presentasi: Inertia + React (.tsx), Filament"]
            S["Service layer: AnswerChecker, LessonCompletionService, Xp, Streak, Leitner, Badge"]
            M["Akses data: Eloquent"]
        end
        DB[(MySQL)]
        BK[Cron backup mingguan]
    end
    B -- HTTPS --> N --> P
    P --> S --> M --> DB
    BK -. dump .-> DB
```

| Keputusan | Alasan | Trade-off |
|---|---|---|
| Layered monolith Laravel | Satu codebase dan deployment; autentikasi dan CSRF terintegrasi; sesuai kapasitas tim tiga orang. | Skala tiap service tidak dipisah. Bila kelak perlu klien native atau API publik, endpoint API harus ditambahkan. |
| Inertia.js + React untuk interaksi | Halaman React tanpa membangun API/SPA terpisah; routing, auth, dan validasi tetap di Laravel. Jawaban soal dikirim via `axios` (JSON). | Membutuhkan build Vite dan TypeScript; setiap pemeriksaan jawaban tetap request ke server. Target: umpan balik jawaban < 1 detik pada kondisi uji yang dicatat. |
| Filament untuk admin | CRUD siap pakai mengurangi jam pengembangan panel. | Penyesuaian UI admin mengikuti batasan framework. |
| Service class untuk aturan bisnis | Logika dapat diuji terpisah dari komponen UI. | Menambah struktur class. |
| Tidak ada code runner | Tidak perlu sandbox dan tidak mengeksekusi kode pengguna. | Pengguna tidak menjalankan kode bebas. Setiap soal punya kunci jawaban deterministik. |

#### Kebutuhan non-fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Usability/responsif | Halaman pengguna dapat digunakan pada lebar 360 px tanpa scroll horizontal. |
| NFR-02 | Performa | Halaman pengguna ditargetkan termuat < 3 detik pada koneksi 4G; umpan balik jawaban < 1 detik, pada kondisi pengujian yang dicatat. |
| NFR-03 | Keamanan | Password di-hash dengan mekanisme aman Laravel; proteksi CSRF; panel admin hanya untuk role admin (middleware/policy). |
| NFR-04 | Privasi | Data pribadi dibatasi pada nama dan email dan tidak dibagikan ke pihak ketiga dalam MVP. |
| NFR-05 | Keandalan | Backup database otomatis mingguan dan HTTPS aktif pada server produksi/uji. |
| NFR-06 | Maintainability | Aturan XP, streak, Leitner, lencana, serta penilaian soal dipisahkan ke service class dan memiliki unit test. |
| NFR-07 | Kompatibilitas | Mendukung dua versi terbaru Chrome, Firefox, Safari, dan Edge, termasuk Chrome Android. |

#### Komponen

```mermaid
flowchart LR
    subgraph Presentasi
        AuthUI["Auth pages (auth/*)"]
        Peta["Learn/Map"]
        MP["Lessons/Show (LessonPlayer)"]
        QC["components/Question x4 + QuestionRenderer"]
        Kamus["Dictionary/Index"]
        Rev["Review/Index"]
        Dash["Dashboard dan Profile/Edit"]
        Admin[Filament Admin]
    end
    subgraph Domain
        PJ[AnswerChecker]
        MCS[LessonCompletionService]
        XPS[XpService]
        STS[StreakService]
        LTS[LeitnerService]
        BGS[BadgeService]
        Pol[Policies dan Role Middleware]
    end
    subgraph Data
        Models[Model Eloquent]
        MySQL[(MySQL)]
    end

    MP --> QC
    QC --> PJ
    MP --> MCS
    MCS --> XPS
    MCS --> LTS
    MCS --> STS
    MCS --> BGS
    Rev --> LTS
    Rev --> XPS
    Rev --> STS
    Rev --> BGS
    Kamus --> LTS
    Dash --> Models
    Peta --> Models
    Admin --> Pol
    Admin --> Models
    AuthUI --> Models
    PJ --> Models
    XPS --> Models
    STS --> Models
    LTS --> Models
    BGS --> Models
    Models --> MySQL
```

#### Model domain

Model inti (nama kolom final mengikuti issue #4 dan BSD bagian 5): `User`, `Unit`, `Lesson`, `Question`, `LessonAttempt`, `AnswerAttempt`, `Term`, `UserTerm`, ditambah `ReviewSession`, `DailyActivity`, dan `Badge`. Service dipisahkan dari entitas domain agar logika bisnis terpusat dan tidak tercampur dengan pengelolaan data.

Hubungan antarmodel:

- Unit 1:N Lesson; Lesson 1:N Question.
- User 1:N LessonAttempt; setiap LessonAttempt terhubung ke satu Lesson.
- LessonAttempt 1:N AnswerAttempt; Question 1:N AnswerAttempt.
- User 1:N UserTerm; Term 1:N UserTerm.
- Lesson M:N Term (tabel `lesson_term`); User M:N Badge.

```mermaid
classDiagram
    class User {
        +int id
        +string name
        +string email
        +string role
        +int xp
        +int level
        +int current_streak
        +int longest_streak
        +date last_streak_date
        +int daily_goal
    }
    class Unit {
        +int id
        +string title
        +int position
        +string translation_level
    }
    class Lesson {
        +int id
        +string title
        +text content
        +text content_translation
        +text code_example
        +int position
    }
    class Question {
        +int id
        +string type
        +text question
        +text question_translation
        +json options
        +json answer_key
        +text explanation
        +text explanation_translation
    }
    class Term {
        +int id
        +string term
        +string meaning
        +text definition
        +text example
    }
    class LessonAttempt {
        +int attempt_number
        +int total_questions
        +int correct_count
        +decimal accuracy
        +bool passed
        +int xp_earned
        +int translation_open_count
    }
    class AnswerAttempt {
        +json answer
        +bool is_correct
        +bool is_retry
    }
    class UserTerm {
        +int box
        +bool mastered
        +string source
        +date next_review_at
    }
    class ReviewSession {
        +int total_terms
        +int correct_count
        +int xp_earned
    }
    class DailyActivity {
        +date date
        +int lessons_passed
        +int reviews_completed
        +int xp_earned
        +bool goal_reached
    }
    class Badge {
        +string code
        +string name
        +string description
    }

    class AnswerChecker {
        +check(Question, array answer) CheckResult
    }
    class LessonCompletionService {
        +complete(LessonAttempt) CompletionResult
    }
    class XpService {
        +forLessonCompletion(LessonAttempt) int
        +forReview(ReviewSession) int
        +level(int xp) int
    }
    class StreakService {
        +recordActivity(User, string type) DailyActivity
        +effectiveStreak(User) int
    }
    class LeitnerService {
        +add(User, Term, string source) UserTerm
        +due(User) Collection
        +recordAnswer(UserTerm, bool is_correct) UserTerm
    }
    class BadgeService {
        +evaluate(User) Collection
    }

    Unit "1" --> "*" Lesson
    Lesson "1" --> "*" Question
    Lesson "*" --> "*" Term
    User "1" --> "*" LessonAttempt
    LessonAttempt "*" --> "1" Lesson
    LessonAttempt "1" --> "*" AnswerAttempt
    AnswerAttempt "*" --> "1" Question
    User "1" --> "*" UserTerm
    UserTerm "*" --> "1" Term
    User "1" --> "*" ReviewSession
    User "1" --> "*" DailyActivity
    User "*" --> "*" Badge

    LessonCompletionService ..> XpService
    LessonCompletionService ..> LeitnerService
    LessonCompletionService ..> StreakService
    LessonCompletionService ..> BadgeService
```

#### ERD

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

Keputusan data utama:

- **Indeks unik:** (`user_id`, `term_id`) pada `user_terms`; (`user_id`, `date`) pada `daily_activities`; `email` pada `users`; `code` pada `badges`.
- **Status lulus** pelajaran diturunkan dari `lesson_attempts` dengan `passed = true`, sehingga tabel progres terpisah tidak diperlukan pada MVP.
- **Payload soal per tipe** (kolom `questions.options` dan `questions.answer_key`, JSON; rincian di BSD bagian 6):
  - `multiple_choice`: `options` = daftar pilihan; kunci/jawaban `{"index": n}` (0-based)
  - `arrange_code`: `options` = baris kode (diacak saat tampil); kunci/jawaban `{"position": [...]}`
  - `fill_blank`: `question` memuat penanda `___`, `options` = `null`; kunci `{"answer": [[variants...], ...]}` (satu array variasi per blank); jawaban `{"answer": ["..."]}`
  - `find_bug`: `options` = baris kode bernomor; kunci/jawaban `{"line": n}` (1-based)
- `user_terms` menyimpan kotak Leitner (`box`), jadwal review (`next_review_at`, istilah baru jatuh tempo besok), sumber penambahan (`source`: `lesson`/`manual`), dan status `mastered`.

#### Rute web

MVP berupa monolith web. Halaman dirender dengan Inertia (`Inertia::render`), sedangkan aksi soal dan review memakai endpoint JSON internal (`axios`), bukan REST API publik. Daftar lengkap beserta kontrak ada di BSD bagian 9.

| Method | Route | Nama route | Halaman/tujuan | Akses | Requirement |
|---|---|---|---|---|---|
| GET | `/` | - | Landing page | Publik | - |
| GET/POST | `/register` | `register` | `auth/register` | Pengunjung | FR-01 |
| GET/POST | `/login` | `login` | `auth/login` | Pengunjung | FR-02 |
| POST | `/logout` | `logout` | Logout | Pengguna login | FR-02 |
| GET | `/learn` | `learn` | `Learn/Map` | Pengguna | FR-03 |
| GET | `/lessons/{lesson}` | `lessons.show` | `Lessons/Show` (materi dan soal) | Pengguna; pelajaran harus terbuka | FR-04–FR-08 |
| POST | `/lessons/{lesson}/attempts` | `lessons.start` | Mulai percobaan (JSON) | Pengguna | FR-04 |
| POST | `/attempts/{attempt}/answers` | `attempts.answer` | Periksa jawaban (JSON) | Pemilik percobaan | FR-05 |
| POST | `/attempts/{attempt}/translation-views` | `attempts.translation` | Catat pembukaan terjemahan | Pemilik percobaan | FR-06 |
| POST | `/attempts/{attempt}/complete` | `attempts.complete` | Selesaikan percobaan (JSON) | Pemilik percobaan | FR-07, FR-08 |
| GET | `/dictionary` | `dictionary` | `Dictionary/Index` | Pengguna | FR-09 |
| POST/DELETE | `/dictionary/{term}` | `dictionary.store` / `dictionary.destroy` | Simpan/hapus istilah manual | Pengguna | FR-09 |
| GET | `/review` | `review` | `Review/Index` | Pengguna | FR-10 |
| POST | `/review/sessions`, `/review/sessions/{session}/answers`, `/review/sessions/{session}/complete` | `review.start`, `review.answer`, `review.complete` | Sesi review (JSON) | Pengguna / pemilik sesi | FR-10 |
| GET | `/dashboard` | `dashboard` | `Dashboard` | Pengguna | FR-14 |
| GET/PATCH | `/profile` | `profile` / `profile.update` | `Profile/Edit` | Pengguna | FR-19 (Could) |
| PUT | `/password` | `password.update` | Ubah password | Pengguna | FR-19 |
| * | `/admin/*` | `filament.admin.*` | Resource Filament | Admin | FR-15–FR-18 |

#### Traceability

ID diagram (AD/SD) adalah penamaan internal dan dapat diperinci saat diagram UML final dibuat. Tabel ini harus diperbarui bila kebutuhan atau struktur data berubah.

| Requirement | Use case | Activity/Sequence | Entitas/class utama | Tabel data | Komponen utama |
|---|---|---|---|---|---|
| FR-01 | UC-01 | Alur autentikasi | User | users | `auth/register` |
| FR-02 | UC-02 | Alur autentikasi | User, Role | users | `auth/login`, middleware `learner` |
| FR-03 | UC-03 | AD-01 (awal) | Unit, Lesson | units, lessons, lesson_attempts | `Learn/Map` |
| FR-04 | UC-04 | AD-01, SD-01 | Lesson, LessonAttempt | lessons, lesson_attempts | `Lessons/Show` |
| FR-05 | UC-05 | AD-01, SD-01 | Question, AnswerAttempt, AnswerChecker | questions, answer_attempts | `components/Question/*`, AnswerChecker |
| FR-06 | UC-06 | AD-01, SD-01 | Unit, AnswerAttempt | units, answer_attempts | `Lessons/Show` |
| FR-07 | UC-04 | AD-01, SD-01 | LessonCompletionService, LessonAttempt | lesson_attempts | LessonCompletionService |
| FR-08 | UC-04 | AD-01, SD-01 | Term, UserTerm, LeitnerService | terms, lesson_term, user_terms | LeitnerService |
| FR-09 | UC-07 | Alur kamus | Term, UserTerm | terms, user_terms | `Dictionary/Index` |
| FR-10 | UC-08 | AD-02, SD-02 | UserTerm, `Review/Index`, LeitnerService | user_terms, review_sessions | `Review/Index`, LeitnerService |
| FR-11 | UC-04, UC-08 | AD-01/AD-02 | User, XpService | users, review_sessions | XpService |
| FR-12 | UC-04, UC-08 | AD-01/AD-02 | User, DailyActivity, StreakService | users, daily_activities | StreakService |
| FR-13 | UC-04, UC-08 | AD-01/AD-02 | Badge, UserBadge, BadgeService | badges, user_badges | BadgeService |
| FR-14 | UC-09 | - | User, DailyActivity, UserTerm | users, daily_activities, user_terms | `Dashboard` |
| FR-15 | UC-10 | Aktivitas admin | Unit, Lesson | units, lessons | Filament Admin |
| FR-16 | UC-11 | AD-03, SD-03 | Question | questions | Filament Admin, Role Middleware |
| FR-17 | UC-12 | Aktivitas admin | Term | terms, lesson_term | Filament Admin |
| FR-18 | UC-13 | Statistik admin | LessonAttempt | lesson_attempts | Filament Admin |
| FR-19 | UC-09 | Alur profil | User | users | `Profile/Edit` |

**Alur end-to-end baseline validasi desain:** FR-05 → UC-05 → AD-01 → SD-01 → `Question`, `AnswerAttempt`, `AnswerChecker` → tabel `questions` dan `answer_attempts` → `components/Question/*` dan `AnswerChecker` → MySQL.

### Integration Points

| Titik | Peran pada MVP | Pihak ketiga |
|---|---|---|
| MySQL | Penyimpanan akun, konten, percobaan, jawaban, istilah, review, aktivitas, XP, dan lencana. | Tidak. Database dikelola di VPS. |
| Autentikasi sesi Laravel | Registrasi, login, logout, CSRF, dan pemisahan role `learner` / `admin`. | Tidak. Bukan OAuth. |
| Filament `/admin/*` | CRUD unit, pelajaran, soal, istilah, dan statistik Could. | Library di dalam aplikasi, bukan API eksternal. |
| @dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`) | Menyusun blok kode di klien, dengan tombol naik/turun sebagai fallback. | Library front-end open-source (MIT). |
| Nginx, PHP-FPM, cron backup | HTTPS dan dump database mingguan. | Infrastruktur milik deployment, bukan API produk. |

MVP tidak menggunakan API pihak ketiga. Dependensi utama berupa *library* open-source.

### Security & Privacy

| Kelompok data | Sumber | Tujuan pemrosesan |
|---|---|---|
| Akun pengguna: nama, email, hash password, role | Registrasi dan autentikasi | Identifikasi akun dan pengaturan hak akses. |
| Unit, pelajaran, pertanyaan, penjelasan, istilah, lencana | Konten yang dibuat dan dimasukkan admin | Menyediakan materi pembelajaran. |
| Percobaan pelajaran, jawaban, hasil penilaian, penggunaan terjemahan | Aktivitas pengguna | Menghitung nilai, status lulus, dan mendukung evaluasi. |
| Status istilah dan jadwal review | Aktivitas pengguna dan sistem | Menentukan istilah yang perlu diulang. |
| XP, level, streak, aktivitas harian, lencana | Dihitung sistem | Menyajikan perkembangan dan aktivitas belajar. |

- Data pribadi dibatasi pada nama dan email.
- Tidak ada data pembayaran.
- Tidak ada berbagi data ke layanan pihak ketiga pada MVP.
- Password wajib disimpan sebagai hash dengan mekanisme Laravel. Password polos tidak disimpan dan tidak dicatat di log.
- Permintaan yang mengubah state memakai proteksi CSRF.
- Panel admin hanya untuk role `admin`, ditegakkan dengan middleware atau policy.
- Lingkungan uji dan produksi awal memakai HTTPS.
- Backup database otomatis berjalan mingguan.
- Kode pengguna tidak dieksekusi di server pada MVP.

#### Asumsi dan keterbatasan

- Tim terdiri atas tiga mahasiswa; kapasitas ±10 jam/orang/minggu (total 240 PH).
- Tim menulis sendiri 12 pelajaran, ±96 soal, dan ±40 istilah; akurasi materi dan terjemahan ditinjau silang.
- Hosting dipersiapkan paling lambat pada siklus ketiga agar uji pengguna dapat berjalan.
- Zona waktu target harian dan streak: **WIB (Asia/Jakarta)**.
- Bukti masalah saat ini berasal dari referensi sekunder; survei atau wawancara primer belum tercatat.
- Kualitas jaringan dan perangkat pengguna memengaruhi waktu muat, sehingga uji performa dilakukan pada kondisi yang terdokumentasi.
- Anggaran biaya dalam mata uang tidak ditetapkan (`TBD`).
- Fitur yang memerlukan keamanan atau lingkup tambahan (code runner, OAuth, pembayaran, dashboard institusi, AI) berada di luar MVP.

---

## 5. Risks & Roadmap

### Phased Rollout

#### MVP (delapan minggu)

Cakupan MVP adalah daftar in-scope di [Non-Goals](#non-goals). Metode kerja: Scrumban. Kapasitas: 3 orang × 10 jam × 8 minggu = **240 PH**. Tanggal mulai diasumsikan **Sabtu, 24 Oktober 2026**. Satu minggu dihitung Sabtu–Jumat.

Scrumban menggabungkan papan alur kerja dengan evaluasi berkala. Pekerjaan dikelola di board dengan kolom Backlog, Ready, In Progress, Review, dan Done. Batas WIP maksimal dua item per orang. Setiap dua minggu tim melakukan review, retrospektif, dan penataan ulang prioritas.

| Karakteristik proyek | Mengapa Scrumban cocok |
|---|---|
| Tim kecil dengan jadwal kuliah berbeda | Board asinkron membantu anggota melihat status tanpa rapat harian wajib. |
| Konten dan perangkat lunak dikembangkan paralel | Penulisan materi, soal, dan istilah berjalan bersama implementasi fitur melalui paket kerja kecil. |
| Kebutuhan dapat berubah setelah review dan uji pengguna | Evaluasi dua mingguan menjadi titik resmi memeriksa asumsi dan mengatur ulang backlog. |
| Tenggat delapan minggu | Empat siklus memberi milestone terukur sebelum rilis uji. |

**Alternatif yang dipertimbangkan**

- **Waterfall:** tidak dipilih sebagai kerangka utama. Rancangan konten dan UX berpotensi berubah setelah prototipe; perubahan besar di tahap akhir menambah waktu pengerjaan.
- **Scrum murni:** tidak dipilih. Ritual sinkron harian dan peran formal menambah overhead bagi tiga anggota berjadwal berbeda. Review dan retrospektif tetap dipakai.
- **Prototyping:** dipakai sebagai praktik pendukung untuk menguji antarmuka soal sebelum fitur lengkap. Prototyping tidak menggantikan manajemen proyek.

| Elemen | Rencana penerapan |
|---|---|
| Board | GitHub Projects/Plane: Backlog → Ready → In Progress → Review → Done. |
| Batas WIP | Maksimal dua item aktif per orang. Item baru tidak ditarik sebelum ada kapasitas. |
| Siklus kerja | Empat siklus, masing-masing dua minggu. |
| Review dan retrospektif | Setiap akhir siklus: demo hasil dan tinjauan cara kerja tim. |
| Komunikasi | Pembaruan asinkron di grup tim 3×/minggu; sesi kerja bersama ±1 jam/minggu. |
| Code review | Setiap perubahan kode ditinjau minimal satu anggota lain sebelum digabung ke branch utama. |
| Definition of Done | Requirement terpenuhi, lulus review, test layanan domain tersedia, tampilan diuji pada lebar 360 px, dan perubahan di-merge. |
| Penanganan perubahan | Permintaan baru masuk Backlog. Prioritas diubah saat review siklus. Fitur Could dikurangi terlebih dahulu bila waktu tidak cukup. |
| Alur kerja | Requirement → desain UML/ERD → implementasi per siklus → unit/feature test → black-box test → deployment → evaluasi pengguna. |

| Siklus | Minggu | Periode | Fokus | Milestone |
|---|---|---|---|---|
| 1 | 1–2 | 24 Okt – 6 Nov | Fondasi aplikasi, autentikasi, model data, layout dasar, resource admin awal, mulai konten | Login berfungsi; admin dapat memasukkan unit, pelajaran, dan istilah. |
| 2 | 3–4 | 7 – 20 Nov | Peta belajar, LessonPlayer, empat tipe soal, AnswerChecker, terjemahan, resource soal | Pengguna dapat menuntaskan satu pelajaran dari awal sampai akhir. |
| 3 | 5–6 | 21 Nov – 4 Des | Kamus, XP, streak, lencana, dashboard, pengujian awal, deployment | Konten inti selesai; **feature freeze akhir minggu 6 (4 Des)**; aplikasi tersedia di VPS. |
| 4 | 7–8 | 5 – 18 Des | Uji fungsional menyeluruh, uji pengguna 7 hari, analisis hasil, perbaikan bug, dokumentasi | Laporan evaluasi, perbaikan prioritas, dan panduan penggunaan selesai. |

```mermaid
gantt
    title Jadwal Pengembangan ChillCode (8 minggu, mulai 24 Okt 2026)
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Fondasi
    Setup board dan repo        :a1, 2026-10-24, 3d
    Migrasi, model, auth        :a2, after a1, 7d
    Layout dan UI dasar         :a3, after a1, 7d
    section Pembelajaran
    Peta belajar dan LessonPlayer :b1, 2026-11-07, 7d
    UI 4 tipe soal dan AnswerChecker :b2, after b1, 7d
    Terjemahan dan completion   :b3, 2026-11-14, 7d
    section Kamus dan Gamifikasi
    Leitner dan sesi review     :c1, 2026-11-21, 10d
    XP, streak, lencana, dashboard :c2, 2026-11-21, 14d
    section Admin dan Konten
    Resource admin              :d1, 2026-10-24, 21d
    Penulisan konten            :d2, 2026-10-31, 33d
    section Uji dan Rilis
    Unit test dan deploy VPS    :e1, 2026-11-28, 7d
    Feature freeze              :milestone, m1, 2026-12-04, 0d
    Uji pengguna 7 hari         :e2, 2026-12-05, 7d
    Black-box dan analisis      :e3, 2026-12-05, 14d
```

**Ketergantungan**

- Peta belajar dan LessonPlayer bergantung pada fondasi data, autentikasi, dan layout dasar.
- Penilaian soal bergantung pada definisi tipe soal dan model `Question`.
- Progres pelajaran, XP, streak, dan lencana bergantung pada penyelesaian percobaan pelajaran dan data aktivitas.
- Review istilah bergantung pada kamus, relasi istilah–pelajaran, dan LeitnerService.
- Uji pengguna tujuh hari bergantung pada deployment yang stabil paling lambat minggu keenam.
- Buffer 28 PH untuk integrasi, revisi, dan bug. Jika kapasitas kurang, fitur Could (statistik admin dan perubahan profil) dikurangi sebelum fitur Must.

#### v1.1

Usulan setelah MVP terbukti lewat uji tujuh hari. Masih berupa aplikasi web yang sama, tanpa sandbox kode, tanpa pembayaran, dan tanpa peran baru. Daftar fitur dan alasan penundaan ada di [Non-Goals](#non-goals): leaderboard mingguan, placement test, streak freeze, notifikasi email atau push, dan simulasi wawancara. Estimasi jam v1.1 belum dihitung (`TBD`).

#### v2.0

Usulan untuk perubahan platform, pihak ketiga, atau peran baru: code runner, aplikasi native, login Google/OAuth, pembayaran, dashboard pengajar atau paket institusi, dan jalur bahasa selain Python. Estimasi jam v2.0 belum dihitung (`TBD`). Fitur AI tidak masuk v1.1 maupun v2.0 pada baseline ini.

#### Work Breakdown Structure

```text
1. ChillCode MVP
├── 1.1 Manajemen proyek dan dokumentasi
│   ├── 1.1.1 Setup board, repository, dan konvensi kerja
│   ├── 1.1.2 Review dan retrospektif setiap siklus
│   └── 1.1.3 Dokumentasi akhir dan panduan penggunaan
├── 1.2 Fondasi sistem
│   ├── 1.2.1 Setup Laravel 12, Inertia + React (TypeScript), Tailwind, dan Filament 5
│   ├── 1.2.2 Migrasi database, model Eloquent, dan seeder
│   ├── 1.2.3 Autentikasi dan middleware role
│   └── 1.2.4 Layout dasar dan komponen UI mobile-first
├── 1.3 Modul pembelajaran
│   ├── 1.3.1 Peta belajar dan penguncian pelajaran
│   ├── 1.3.2 LessonPlayer (`Lessons/Show`)
│   ├── 1.3.3 Empat komponen UI tipe soal
│   ├── 1.3.4 AnswerChecker dan unit test
│   ├── 1.3.5 Bantuan terjemahan bertingkat dan pencatatan
│   └── 1.3.6 LessonCompletionService
├── 1.4 Modul kamus dan pengulangan berjarak
│   ├── 1.4.1 Kamus global dan penyimpanan istilah
│   ├── 1.4.2 LeitnerService
│   └── 1.4.3 UI sesi review
├── 1.5 Modul gamifikasi dan progres
│   ├── 1.5.1 XP dan level
│   ├── 1.5.2 Target harian dan streak
│   ├── 1.5.3 Delapan lencana
│   └── 1.5.4 Dashboard dan profil
├── 1.6 Panel admin dan konten
│   ├── 1.6.1 Resource admin unit dan pelajaran
│   ├── 1.6.2 Resource admin soal
│   ├── 1.6.3 Resource admin istilah
│   ├── 1.6.4 Statistik admin
│   └── 1.6.5 Penulisan konten pembelajaran
└── 1.7 Pengujian, deployment, dan evaluasi
    ├── 1.7.1 Unit/feature test layanan
    ├── 1.7.2 Black-box testing kebutuhan fungsional
    ├── 1.7.3 Deployment VPS, HTTPS, dan backup
    └── 1.7.4 Evaluasi pengguna dengan pre/post-test dan SUS
```

WBS dibuat minimal tiga tingkat dan dihubungkan dengan komponen arsitektur: autentikasi, modul belajar, checker, kamus/Leitner, gamifikasi, panel admin, database, pengujian, deployment, dan evaluasi.

#### Estimasi effort

Satuan: *person-hour* (PH).

| ID WBS | Paket kerja | Owner | Effort (PH) | Dependency | Output |
|---|---|---|--:|---|---|
| 1.1.1 | Setup board, repo, dan konvensi kerja | A3 | 4 | - | Board GitHub Projects dan aturan branch |
| 1.1.2 | Review dan retrospektif 4 siklus | Semua | 12 | - | Catatan review/retrospektif |
| 1.1.3 | Dokumentasi akhir | A3 | 4 | 1.7.2 | Panduan penggunaan |
| 1.2.1 | Setup proyek Laravel | A1 | 6 | 1.1.1 | Skeleton aplikasi berjalan |
| 1.2.2 | Migrasi, model, dan seeder | A1 | 8 | 1.2.1 | Skema database sesuai ERD |
| 1.2.3 | Autentikasi dan role | A1 | 6 | 1.2.2 | Register/login/logout dan middleware admin |
| 1.2.4 | Layout dan komponen UI | A2 | 8 | 1.2.1 | Layout mobile-first dan komponen dasar |
| 1.3.1 | Peta belajar | A2 | 6 | 1.2.2, 1.2.4 | Halaman `/learn` |
| 1.3.2 | LessonPlayer (`Lessons/Show`) | A2 | 10 | 1.3.1 | Alur materi → soal → ringkasan |
| 1.3.3 | UI empat tipe soal | A2 | 14 | 1.3.2 | Empat komponen soal React (`.tsx`) |
| 1.3.4 | AnswerChecker | A1 | 8 | 1.2.2 | Penilaian empat tipe soal dan unit test |
| 1.3.5 | Bantuan terjemahan | A2 | 5 | 1.3.2 | Tampilan tier dan log pembukaan terjemahan |
| 1.3.6 | LessonCompletionService | A1 | 6 | 1.3.4 | Akurasi, status lulus, dan unlock pelajaran |
| 1.4.1 | Kamus global dan penyimpanan istilah | A2 | 6 | 1.2.4 | Halaman `/dictionary` |
| 1.4.2 | LeitnerService | A1 | 8 | 1.2.2 | Penjadwalan kotak dan unit test |
| 1.4.3 | UI sesi review | A2 | 6 | 1.4.2 | Halaman `/review` |
| 1.5.1 | XpService dan level | A1 | 4 | 1.3.6 | XP dan level terbarui |
| 1.5.2 | StreakService | A1 | 6 | 1.3.6, 1.4.2 | Target harian dan streak |
| 1.5.3 | BadgeService | A1 | 6 | 1.5.1, 1.5.2 | Delapan lencana diberikan otomatis |
| 1.5.4 | Dashboard dan profil | A2 | 8 | 1.5.1–1.5.3 | Halaman `/dashboard` dan `/profile` |
| 1.6.1 | Resource unit dan pelajaran | A3 | 6 | 1.2.2 | CRUD unit/pelajaran |
| 1.6.2 | Resource soal | A3 | 8 | 1.6.1 | Form soal per tipe |
| 1.6.3 | Resource istilah | A3 | 4 | 1.6.1 | CRUD istilah dan relasi pelajaran |
| 1.6.4 | Statistik admin | A3 | 5 | 1.3.6 | Widget statistik ringkas |
| 1.6.5 | Penulisan konten | A3 | 20 | 1.6.2, 1.6.3 | 12 pelajaran, ±96 soal, ±40 istilah |
| 1.7.1 | Unit/feature test | A1 | 6 | 1.5.3 | Test suite layanan |
| 1.7.2 | Black-box testing | A3 | 8 | 1.5.4, 1.6.5 | Laporan uji FR-01 sampai FR-19 |
| 1.7.3 | Deployment VPS | A1 | 6 | 1.7.1 | Aplikasi live dengan HTTPS |
| 1.7.4 | Evaluasi pengguna | A3 | 8 | 1.7.3 | Hasil pre/post-test dan SUS |
| | **Subtotal pekerjaan** | | **212** | | |
| | **Buffer integrasi, revisi, dan bug** | Semua | **28** | Seluruh paket kerja | Cadangan ±12% kapasitas |
| | **Total kapasitas** | | **240** | | |

**Distribusi awal** (termasuk 4 PH review/retro per orang): A1 = 74 PH, A2 = 67 PH, A3 = 71 PH. Angka effort adalah baseline perencanaan. Anggota perlu memeriksa kembali distribusi beban setelah tugas dipecah pada board. Sisa kapasitas A2 (±13 PH) dapat membantu penulisan konten dan black-box testing.

#### Verification

| Aspek | Metode | Target |
|---|---|---|
| Pemahaman Python dasar (G-01) | Pre-test dan post-test bagian A, 8 soal konsep Python | Rata-rata post-test naik ≥ 20% dibanding pre-test. |
| Penguasaan bahasa Inggris teknis (G-02) | Pre-test dan post-test bagian B, 7 soal istilah atau kalimat dokumentasi | Rata-rata post-test naik ≥ 20%; jumlah istilah dikuasai tercatat. |
| Usability (G-03) | Kuesioner SUS setelah penggunaan tujuh hari | Skor rata-rata SUS ≥ 68. |
| Fungsionalitas (G-05) | Black-box testing FR-01 sampai FR-19 | Seluruh requirement prioritas Must lulus. |
| Logika bisnis (NFR-06) | Unit test pada AnswerChecker, XP, streak, Leitner, dan lencana | Seluruh test yang direncanakan lulus. |
| Responsivitas dan performa (NFR-01, NFR-02) | Uji pada lebar layar 360 px dan pengukuran waktu muat serta umpan balik jawaban | Halaman tanpa scroll horizontal; muat < 3 detik pada 4G; umpan balik < 1 detik, pada kondisi yang dicatat. |

**Prosedur uji pengguna:** rekrut 10–15 peserta sesuai persona → pre-test 15 soal (8 Python + 7 istilah) → peserta memakai ChillCode selama tujuh hari (disarankan satu sesi per hari) → post-test dengan soal setara dan urutan berbeda → kuesioner SUS → analisis perubahan skor dan umpan balik. Bila jumlah sampel atau kepatuhan peserta rendah, keterbatasan itu harus dilaporkan dan tidak boleh disajikan sebagai dampak yang sudah terbukti.

### Technical Risks

| Risiko | Jenis | Dampak | Mitigasi |
|---|---|---|---|
| Penulisan ±96 soal lebih lama dari perkiraan | Ketergantungan konten | Konten belum siap saat uji pengguna | Mulai menulis konten pada siklus 1 dan 2; gunakan template per tipe; review silang. |
| Drag-and-drop menyusun kode bermasalah di ponsel | Ketergantungan @dnd-kit (sensor touch) | Satu tipe soal sulit dipakai pada layar 360 px | Prototipe @dnd-kit pada siklus 2; sediakan tombol naik/turun sebagai fallback. |
| Anggota berhalangan karena ujian atau sakit | Kapasitas | Pekerjaan dan integrasi terlambat | Gunakan buffer 28 PH, code review silang, dan kurangi fitur Could lebih dahulu. |
| VPS belum siap pada minggu keenam | Ketergantungan infrastruktur | Uji pengguna tujuh hari tertunda | Siapkan infrastruktur sejak siklus pertama dan tentukan alternatif hosting PHP. |
| Latensi request jawaban (Inertia/axios) pada koneksi yang tidak memenuhi kondisi uji | Latensi | Umpan balik jawaban melewati target 1 detik atau halaman melewati target 3 detik | Catat perangkat, browser, dan jenis koneksi pada uji NFR-02. Jangan mengeksekusi kode pengguna di server. |
| Biaya hosting tidak dianggarkan | Biaya | Deployment uji tidak tersedia | Anggaran mata uang tetap `TBD`. Yang terikat jadwal adalah VPS dengan HTTPS paling lambat 4 Desember 2026. |
| Jumlah peserta uji kurang dari 10 | Evaluasi | G-01 sampai G-03 kurang kuat secara sampel | Rekrut peserta sejak minggu kelima; target 10–15 orang sesuai persona. Laporkan n yang benar-benar selesai. |
| Latar belakang hanya memiliki bukti sekunder | Validitas masalah | Urgensi masalah dapat dipertanyakan | Lakukan wawancara atau observasi singkat dan dokumentasikan temuan tanpa menggeneralisasi berlebihan. |
| Materi atau terjemahan kurang tepat | Kualitas konten | Peserta mempelajari konsep atau istilah yang keliru | Tinjauan silang konten oleh anggota lain dan uji coba soal sebelum rilis. |

---

## 6. Referensi

Daftar mengikuti proposal.

- **[1]** EF Education First. (2025). *EF English Proficiency Index: Indonesia*. Skor 471, peringkat 80 dari 123 negara dan wilayah, kategori "rendah" menurut halaman profil Indonesia. https://www.ef.com/wwen/epi/regions/asia/indonesia/ (diakses 17 Oktober 2026).
- **[2]** Guo, P. J. (2018). Non-Native English Speakers Learning Computer Programming: Barriers, Desires, and Design Opportunities. *Proceedings of the 2018 CHI Conference on Human Factors in Computing Systems*. https://doi.org/10.1145/3173574.3173970
- **[3]** Guo, P. J., Kim, J., & Rubin, R. (2014). How Video Production Affects Student Engagement: An Empirical Study of MOOC Videos. *Proceedings of the First ACM Conference on Learning @ Scale*, 41–50. https://doi.org/10.1145/2556325.2566239
- **[4]** Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed Practice in Verbal Recall Tasks: A Review and Quantitative Synthesis. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354
- **[5]** Hamari, J., Koivisto, J., & Sarsa, H. (2014). Does Gamification Work? A Literature Review of Empirical Studies on Gamification. *Proceedings of the 47th Hawaii International Conference on System Sciences*. https://doi.org/10.1109/HICSS.2014.377
- **[6]** EF Education First. (2025). *EF EPI 2025*. https://www.ef.com/wwen/epi/ (diakses 17 Oktober 2026).

Referensi pendukung khusus PRD (tidak tercantum di proposal): Leitner, S. (1972). *So lernt man lernen*. Herder · Brooke, J. (1996). SUS: A "quick and dirty" usability scale. · `PANDUAN.md` (Panduan UTS RPL, berdasarkan RPS RPL MK36/INF153 revisi 2026 dan Panduan GEMASTIK XIX 2026).

---

## 7. Riwayat Revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 17 Okt 2026 | PRD awal hasil sesi grilling. |
| 1.1 | 19 Okt 2026 | Diselaraskan dengan proposal PDF: identitas tim; penamaan domain berbahasa Indonesia; latar belakang dengan Guo (2018) dan EF EPI 2025 beserta batasannya; rumusan masalah; tujuan G-05; benchmark; jadwal mulai 24 Okt 2026; penerapan Scrumban; risiko materi/terjemahan; NFR; referensi mengikuti proposal. |
| 1.2 | 1 Nov 2026 | Disusun ulang ke skema PRD lima bagian. Kebutuhan menjadi user story dengan acceptance criteria terukur. Bagian AI dinyatakan tidak berlaku. Non-goals dipetakan sebagai usulan MVP → v1.1 → v2.0. Anggaran biaya yang tidak ada di baseline ditandai `TBD`. Artefak UTS a–f, aturan bisnis, diagram, dan angka target tidak diubah. |
| 1.3 | 2 Nov 2026 | Diselaraskan dengan issue GitHub dan BSD: stack Laravel 12 + Inertia + React (TypeScript `.tsx`) + @dnd-kit + Filament 5; route `/learn`, `/lessons/{lesson}`, `/dictionary`; nama tabel/kolom (`lesson_attempts`, `answer_attempts`, `xp`, `title`, `box`, `passed`, dst.); payload soal; nama method service; ERD dan class diagram; Word Collector 20 istilah; sesi review kartu balik; target harian dari pelajaran lulus saja; istilah baru jatuh tempo besok; backup mingguan. |
