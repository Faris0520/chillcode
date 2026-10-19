# PRD: ChillCode

> **ChillCode: Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis untuk Meningkatkan Pemahaman Pemula Pemrograman**
>
> Tagline: *Learn to Code, One Step at a Time*

| Atribut | Nilai |
|---|---|
| Versi dokumen | 1.1 (diselaraskan dengan proposal `UTS_RPL_R001_Kelompok 7_ChillCode.pdf`) |
| Tanggal | 19 Oktober 2026 |
| Mata kuliah | Rekayasa Perangkat Lunak (INF153 / MK36), Program Studi Informatika, Universitas Jambi; format acuan GEMASTIK XIX 2026 |
| Tim | Kelompok 7: Novindra Augustiar (F1E324002), M. Faris Daffarindra (F1E324003), Diky Bintang Pamungkas (F1E324025) |
| Peran | Anggota 1 (A1): backend & domain logic · Anggota 2 (A2): frontend pengguna · Anggota 3 (A3): admin, konten, QA & evaluasi |
| Status | Baseline proposal UTS; proposal PDF adalah sumber utama bila ada perbedaan |

Dokumen ini mengikuti struktur poin a–f pada `PANDUAN.md`. Angka pada bagian tujuan dan evaluasi adalah **target yang direncanakan, bukan hasil yang sudah dicapai**; klaim dampak belum dianggap terbukti sampai uji pengguna dilakukan.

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
10. [Rencana Pengujian dan Evaluasi](#10-rencana-pengujian-dan-evaluasi)
11. [Risiko](#11-risiko)
12. [Referensi](#12-referensi)
13. [Riwayat Revisi](#13-riwayat-revisi)

---

## 1. Ringkasan Produk

ChillCode adalah aplikasi web responsif dengan pendekatan *mobile-first* untuk membantu pemula mempelajari **Python dasar** sekaligus **bahasa Inggris teknis** melalui pelajaran singkat 5–10 menit, empat tipe latihan interaktif, bantuan terjemahan yang dikurangi bertahap, kamus istilah pribadi dengan pengulangan berjarak (Leitner), serta gamifikasi dan dashboard progres.

**Masalah:** pemula pemrograman berbahasa Indonesia harus mempelajari konsep Python dasar dan bahasa Inggris teknis secara bersamaan, sementara pengalaman belajar yang mereka gunakan belum tentu mengintegrasikan kedua kebutuhan itu dalam satu alur yang bertahap dan terukur.

**Ruang lingkup MVP:** satu jalur Python dasar (4 unit × 3 pelajaran = 12 pelajaran), dibangun sebagai *layered monolith* (Laravel, Blade, Livewire, Filament, Tailwind CSS, MySQL), dengan metode Scrumban empat siklus dua mingguan dan kapasitas 240 *person-hour* selama delapan minggu oleh tiga anggota.

### Konvensi penamaan

Proposal memakai nama domain berbahasa Indonesia. PRD ini mengikutinya.

| Konsep | Nama di PRD dan kode |
|---|---|
| Aktor | Pengunjung (guest), Pengguna (learner), Admin |
| Pelajaran | `Materi` (tabel `materis`) |
| Soal | `Pertanyaan` (tabel `pertanyaans`) |
| Istilah IT | `Istilah` (tabel `istilahs`); relasi ke materi: `materi_istilah` |
| Istilah milik pengguna | `UserIstilah` (tabel `user_istilahs`) |
| Percobaan pelajaran | `PercobaanMateri` (tabel `percobaan_materi`) |
| Jawaban dalam percobaan | `PercobaanJawaban` (tabel `percobaan_jawaban`) |
| Aktivitas harian | `AktivitasHarian` (tabel `aktivitas_harian`) |
| Komponen UI | `PetaPembelajaran`, `MateriPlayer`, `Kamus`, `ReviewSession`, `Dashboard`, `Profile` |
| Service | `PeriksaJawaban`, `MateriCompletionService`, `XpService`, `StreakService`, `LeitnerService`, `BadgeService` |

---

## 2. a. Judul dan Positioning

**Judul:** ChillCode: Aplikasi Web Microlearning Python Dasar dan Bahasa Inggris Teknis untuk Meningkatkan Pemahaman Pemula Pemrograman
**Nama produk:** ChillCode · **Tagline:** *Learn to Code, One Step at a Time*

Judul menegaskan empat hal: produk berupa aplikasi web, pendekatan pembelajaran berupa microlearning, materi inti berupa Python dasar dan bahasa Inggris teknis, serta target pengguna berupa pemula pemrograman. Judul **tidak** memakai klaim seperti AI, adaptif, atau pembelajaran cerdas karena kemampuan tersebut tidak termasuk dalam rancangan MVP.

### Penilaian judul (Checkpoint 1, penilaian internal)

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

---

## 3. b. Latar Belakang Ide

### 3.1 Konteks

Pemrograman dapat dipelajari melalui pendidikan formal, kursus daring, komunitas, maupun belajar mandiri. Bagi pemula berbahasa Indonesia, belajar tidak selalu hanya soal logika pemrograman: banyak nama fungsi, kata kunci, dokumentasi, petunjuk penggunaan *library*, dan pesan kesalahan ditulis dalam bahasa Inggris. Sebagian pemula harus memahami konsep pemrograman sambil menafsirkan bahasa Inggris teknis yang belum familier.

### 3.2 Landasan penelitian

- **Guo (2018)** menganalisis 840 respons dari 86 negara dan 74 bahasa ibu. Hambatan yang dilaporkan mencakup pemahaman materi instruksional, komunikasi teknis, membaca dan menulis kode, serta kebutuhan mempelajari bahasa Inggris dan pemrograman secara bersamaan [2]. Temuan ini tidak otomatis menggambarkan seluruh pemula Indonesia, tetapi menjadi dasar bahwa bahasa dapat menjadi bagian dari hambatan belajar pemrograman.
- **EF English Proficiency Index 2025** menempatkan Indonesia pada peringkat ke-80 dari 123 negara dan wilayah, skor 471, kategori "rendah" menurut indeks tersebut [1][6]. Ini indikator konteks kemampuan bahasa Inggris, **bukan** pengukuran langsung terhadap mahasiswa atau pemula pemrograman Indonesia, sehingga tidak dipakai sebagai bukti tunggal.

> **Keterbatasan bukti yang harus tetap dicatat:** landasan saat ini berasal dari literatur sekunder. Observasi primer dari target pengguna belum tercatat, dan urgensi di kalangan calon pengguna ChillCode masih perlu divalidasi melalui wawancara atau survei singkat sebelum proposal final.

### 3.3 Masalah inti

Pemula pemrograman berbahasa Indonesia harus mempelajari konsep Python dasar dan bahasa Inggris teknis secara bersamaan, sementara pengalaman belajar yang mereka gunakan belum tentu mengintegrasikan keduanya dalam satu alur yang bertahap dan terukur.

Masalah ini diturunkan menjadi tiga bentuk:

1. **Hambatan memahami instruksi teknis.** Pemula dapat memahami konsep dalam bahasa Indonesia, tetapi kesulitan membaca dokumentasi, instruksi soal, atau istilah dalam bahasa Inggris.
2. **Istilah dipelajari tanpa konteks dan pengulangan terencana.** Istilah seperti *variable*, *loop*, *return*, *argument*, dan *debugging* mudah terlupakan bila hanya ditemui sesekali atau diterjemahkan terpisah.
3. **Kesulitan membangun kebiasaan belajar.** Materi panjang atau pasif terasa berat bagi pengguna dengan waktu terbatas. Guo, Kim, dan Rubin (2014) menemukan bahwa video pembelajaran daring yang lebih pendek cenderung memiliki keterlibatan lebih tinggi pada konteks yang mereka teliti [3]. Temuan ini menjadi pertimbangan desain konten singkat, **bukan** jaminan bahwa format pendek selalu meningkatkan hasil belajar.

Ketika dua kebutuhan dipisahkan sepenuhnya, pengguna berpindah antara materi coding, penerjemah umum, dan sumber kosakata teknis. Alur itu berpotensi menambah beban belajar dan menyulitkan pengguna menilai apakah mereka sudah memahami konsep dan istilah.

### 3.4 Rumusan masalah

1. Bagaimana merancang aplikasi web yang membantu pemula memahami Python dasar sambil mempelajari bahasa Inggris teknis dalam satu alur belajar yang terstruktur?
2. Bagaimana memberikan bantuan bahasa secara bertahap agar pemula dapat berlatih memahami instruksi Inggris tanpa selalu bergantung pada terjemahan?
3. Bagaimana mencatat perkembangan istilah teknis dan menjadwalkan pengulangannya agar proses belajar dapat dipantau serta dievaluasi?

### 3.5 Target pengguna dan pemangku kepentingan

| Pihak | Karakteristik/kebutuhan |
|---|---|
| Pengguna utama (learner) | Siswa SMA/SMK, mahasiswa awal, atau pembelajar mandiri yang baru mulai belajar Python dan masih membutuhkan dukungan memahami istilah Inggris. |
| Pengunjung (guest) | Belum punya akun; perlu mengakses halaman informasi serta registrasi/login. |
| Admin konten | Anggota tim/pengelola yang menulis dan memperbarui unit, materi, soal, istilah, dan penjelasan. |
| Institusi pendidikan (potensial, **bukan** bagian MVP) | Dapat menjadi pemangku kepentingan pada pengembangan selanjutnya bila dibutuhkan laporan pembelajaran kelompok. |

**Persona kerja (rincian khusus PRD, untuk perekrutan peserta uji):** usia sekitar 16–25 tahun, belum pernah atau baru kurang dari 3 bulan belajar coding, bahasa Inggris dasar–menengah, belajar mandiri dari ponsel atau laptop pada waktu luang singkat.

### 3.6 Pola belajar saat ini dan keterbatasannya

Tabel ini adalah pemetaan awal, bukan hasil survei kuantitatif.

| Pola belajar yang umum | Keterbatasan yang ingin ditangani ChillCode |
|---|---|
| Video tutorial berbahasa Indonesia | Mudah diikuti, tetapi istilah Inggris bisa hanya disebut sekilas; latihan dan pelacakan penguasaan istilah tidak selalu terintegrasi. |
| Dokumentasi atau kursus berbahasa Inggris | Memberi paparan bahasa teknis, tetapi sulit bagi pemula yang masih belajar konsep dasar dan istilah. |
| Belajar bahasa Inggris umum secara terpisah | Membantu bahasa Inggris umum, tetapi tidak selalu berfokus pada istilah dan kalimat dalam konteks coding. |
| Menerjemahkan istilah secara manual | Membantu pemahaman sesaat, tetapi tidak membangun ingatan istilah dalam konteks dan jadwal pengulangan. |

### 3.7 Solusi sejenis (benchmark konseptual awal)

Tabel ini bukan audit fitur menyeluruh. Ketersediaan bahasa, fitur, dan kebijakan tiap layanan harus diperiksa kembali pada penelitian kompetitor final.

| Produk | Fokus umum | Celah yang ingin diuji oleh ChillCode |
|---|---|---|
| SoloLearn | Belajar pemrograman daring dengan latihan dan elemen gamifikasi. | Memadukan latihan Python dengan penguatan bahasa Inggris teknis serta bantuan terjemahan bertingkat. |
| Mimo | Pembelajaran coding melalui pelajaran singkat dan praktik di perangkat digital. | Menempatkan kamus istilah IT pribadi sebagai bagian dari alur belajar. |
| Duolingo | Pembelajaran bahasa dengan pelajaran terstruktur dan gamifikasi. | Menggabungkan bahasa Inggris teknis dengan konsep dan soal Python, bukan bahasa umum saja. |
| Dicoding Academy | Pembelajaran teknologi dan pemrograman dengan jalur materi terstruktur. | Sesi ringkas 5–10 menit yang menggabungkan konsep coding dan latihan istilah teknis sekaligus. |

Pembanding ini menunjukkan *positioning* yang ingin diuji, **bukan** kesimpulan bahwa produk tersebut sama sekali tidak punya dukungan bahasa, pelajaran singkat, atau fitur serupa. Sebelum klaim kebaruan dikunci, tim perlu mendokumentasikan penelusuran situs resmi, percobaan produk, tanggal pengamatan, dan fitur yang benar-benar tersedia.

### 3.8 Arah solusi dan pembeda

Peluang yang diuji: pengalaman belajar yang memadukan tiga aspek dalam satu alur: (1) praktik Python dasar, (2) pemahaman bahasa Inggris teknis dengan bantuan terjemahan yang dikurangi bertahap, dan (3) pengulangan istilah berdasarkan performa pengguna. Pembeda ChillCode bukan sekadar materi coding dalam dua bahasa, melainkan **keterhubungan pembelajaran, latihan, penguasaan istilah, dan progres dalam satu sistem**.

1. **Dual learning:** setiap pelajaran melatih konsep Python dan istilah Inggris teknis yang berkaitan.
2. **Bantuan terjemahan bertingkat:** Unit 1 terjemahan penuh; Unit 2–3 terjemahan saat diminta; Unit 4 bantuan hanya pada istilah kunci.
3. **Kamus pribadi dan pengulangan berjarak:** istilah dari pelajaran masuk ke kamus pengguna dan dijadwalkan untuk diulang.
4. **Pelajaran singkat dan latihan aktif:** materi 5–10 menit diikuti soal pilihan ganda, menyusun kode, mengisi bagian kosong, dan menemukan kesalahan kode.
5. **Umpan balik progres:** XP, level, target harian, streak, lencana, dan dashboard.

Dasar pendukung: kajian meta-analisis Cepeda dkk. (2006) menemukan jarak waktu antarsesi belajar berhubungan dengan retensi pada tes akhir, dengan hasil bergantung pada interval dan waktu retensi [4]. Gamifikasi dipakai sebagai strategi pendukung, bukan jaminan motivasi; Hamari, Koivisto, dan Sarsa (2014) melaporkan banyak hasil positif tetapi menekankan pengaruhnya bergantung pada konteks dan pengguna [5].

---

## 4. c. Tujuan dan Manfaat

### 4.1 Tujuan umum

Merancang dan mengembangkan aplikasi web mobile-first yang membantu pemula mempelajari Python dasar dan bahasa Inggris teknis melalui microlearning, latihan interaktif, terjemahan bertingkat, pengulangan istilah, dan pelacakan progres.

### 4.2 Tujuan khusus

| ID | Tujuan | Indikator evaluasi yang direncanakan | Fitur terkait |
|---|---|---|---|
| G-01 | Meningkatkan pemahaman konsep Python dasar. | Rata-rata skor post-test bagian Python naik ≥ 20% dibanding pre-test. | Materi, contoh kode, empat tipe soal, umpan balik (FR-04, FR-05, FR-07) |
| G-02 | Meningkatkan penguasaan istilah bahasa Inggris teknis. | Rata-rata skor post-test bagian istilah naik ≥ 20%; istilah berstatus dikuasai dicatat. | Terjemahan bertingkat, kamus (FR-06, FR-08–FR-10) |
| G-03 | Menyediakan pengalaman belajar yang nyaman dipakai di perangkat mobile. | Skor rata-rata SUS ≥ 68 setelah uji pengguna. | Antarmuka responsif, navigasi pelajaran, dashboard (NFR-01, FR-14) |
| G-04 | Memungkinkan admin mengelola konten tanpa mengubah kode aplikasi. | Admin berhasil menambah satu unit/pelajaran, soal, dan istilah melalui panel admin. | Panel admin Filament (FR-15–FR-17) |
| G-05 | Menyediakan aplikasi MVP yang dapat diuji secara nyata. | Seluruh kebutuhan fungsional prioritas Must lulus pengujian; aplikasi tersedia di lingkungan uji dengan HTTPS. | Seluruh sistem dan deployment (NFR-05) |

Angka di atas adalah target evaluasi, bukan hasil. Kenaikan skor pre/post-test harus dibaca bersama ukuran sampel dan desain soal, dan tidak boleh dilaporkan sebagai dampak terverifikasi sebelum uji pengguna dilakukan.

### 4.3 Tujuan teknis

- Membangun aplikasi web monolith Laravel dengan 4 tipe soal yang dinilai otomatis dengan pencocokan jawaban.
- Mengimplementasikan aturan XP, level, streak, lencana, dan Leitner sebagai service class yang dapat diuji unit (NFR-06).
- Men-deploy aplikasi ke VPS dengan HTTPS agar dapat dipakai pada uji pengguna tujuh hari.

### 4.4 Manfaat

**Bagi pengguna**
- Pembelajaran Python dasar dan istilah Inggris teknis dalam satu sesi singkat.
- Penjelasan istilah dalam konteks materi dan kesempatan mengulang istilah yang belum dikuasai.
- Progres pelajaran, latihan, XP, streak, dan lencana terlihat sehingga aktivitas dapat dipantau.
- Akses melalui browser ponsel maupun laptop tanpa memasang aplikasi native.

**Bagi admin/pengelola konten**
- Pengelolaan materi, soal, tingkat bantuan terjemahan, dan istilah melalui panel admin.
- Pengenalan pelajaran dengan tingkat kegagalan tinggi sebagai bahan revisi konten, apabila statistik tersebut diaktifkan (FR-17, prioritas Could).

**Bagi pengembangan pembelajaran selanjutnya**
- Dasar untuk penambahan jalur Python lanjutan, bahasa pemrograman lain, dan fitur institusi.
- Pendekatan evaluasi yang dapat diulang untuk menilai pemahaman konsep, penguasaan istilah, dan usability.

Model freemium/premium/B2B pada README adalah potensi keberlanjutan, bukan bagian implementasi MVP.

---

## 5. d. Batasan Perangkat Lunak

### 5.1 Aktor dan hak akses

| Aktor | Hak akses |
|---|---|
| **Pengunjung** | Melihat landing page, registrasi, dan login. |
| **Pengguna** | Mengikuti pelajaran terbuka, menjawab soal, membuka bantuan terjemahan, mencari/menyimpan istilah, menjalankan review, melihat dashboard/profil, dan mengubah nama/password. |
| **Admin** | Mengelola unit, pelajaran, soal, istilah, serta melihat statistik ringkas. Admin tidak menggunakan panel admin sebagai pengguna dalam MVP. |

### 5.2 In-scope (MVP)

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

### 5.3 Out-of-scope (fase berikutnya)

| Fitur | Alasan tidak termasuk MVP |
|---|---|
| Leaderboard mingguan | Tidak diperlukan untuk membuktikan fungsi inti dual learning. |
| Placement test | Konten MVP hanya 12 pelajaran; penempatan level belum menjadi kebutuhan utama. |
| Code runner | Memerlukan sandbox dan kontrol keamanan tambahan; soal MVP dinilai dengan pencocokan jawaban. |
| Aplikasi mobile native | Web responsif memenuhi target akses awal dan mengurangi beban pengembangan untuk tim tiga orang. |
| Login Google/OAuth | Membutuhkan integrasi pihak ketiga yang tidak esensial untuk MVP. |
| Pembayaran, langganan premium, freemium aktif, payment gateway | Model bisnis dicatat sebagai potensi keberlanjutan, bukan fitur MVP. |
| Dashboard pengajar dan paket institusi/B2B | Membutuhkan kebutuhan serta peran pengguna tambahan. |
| Jalur bahasa selain Python, streak freeze, notifikasi email/push, simulasi wawancara | Pengembangan lanjutan setelah validasi versi awal. |

### 5.4 Platform dan teknologi

**Aplikasi web responsif, mobile-first.** Alasan: sesuai kebutuhan belajar dari ponsel maupun laptop, tanpa instalasi, dan satu codebase untuk pengguna serta admin.

| Lapisan | Teknologi | Peran |
|---|---|---|
| Backend dan domain | Laravel (PHP) | Routing, autentikasi, validasi, model data, aturan bisnis. |
| Antarmuka pengguna | Blade, Livewire 3, Alpine.js, Tailwind CSS | Halaman web, interaksi soal, layout responsif. |
| Panel admin | Filament | CRUD konten dan statistik ringkas. |
| Database | MySQL | Akun, konten, percobaan, jawaban, istilah, review, aktivitas, XP, lencana. |
| Deployment | VPS, Nginx, PHP-FPM, HTTPS, backup database | Lingkungan uji dan produksi awal. |

Drag-and-drop menyusun kode memakai SortableJS (prototipe di siklus 2, dengan tombol naik/turun sebagai *fallback*).

### 5.5 Data

| Kelompok data | Sumber | Tujuan pemrosesan |
|---|---|---|
| Akun pengguna: nama, email, hash password, role | Registrasi dan autentikasi | Identifikasi akun dan pengaturan hak akses. |
| Unit, pelajaran, pertanyaan, penjelasan, istilah, lencana | Konten yang dibuat dan dimasukkan admin | Menyediakan materi pembelajaran. |
| Percobaan pelajaran, jawaban, hasil penilaian, penggunaan terjemahan | Aktivitas pengguna | Menghitung nilai, status lulus, dan mendukung evaluasi. |
| Status istilah dan jadwal review | Aktivitas pengguna dan sistem | Menentukan istilah yang perlu diulang. |
| XP, level, streak, aktivitas harian, lencana | Dihitung sistem | Menyajikan perkembangan dan aktivitas belajar. |

Data pribadi dibatasi pada nama dan email. Tidak ada data pembayaran dan tidak ada berbagi data ke layanan pihak ketiga pada MVP. Password wajib disimpan dalam bentuk hash.

### 5.6 Integrasi

MVP tidak menggunakan API pihak ketiga. Dependensi utama berupa *library* open-source; tim wajib memeriksa lisensi versi paket aktual saat implementasi.

### 5.7 Asumsi dan keterbatasan

- Tim terdiri atas tiga mahasiswa; kapasitas ±10 jam/orang/minggu (total 240 PH).
- Tim menulis sendiri 12 pelajaran, ±96 soal, dan ±40 istilah; akurasi materi dan terjemahan ditinjau silang.
- Hosting dipersiapkan paling lambat pada siklus ketiga agar uji pengguna dapat berjalan.
- Zona waktu target harian dan streak: **WIB (Asia/Jakarta)**.
- Bukti masalah saat ini berasal dari referensi sekunder; survei/wawancara primer belum tercatat.
- Kualitas jaringan dan perangkat pengguna memengaruhi persepsi performa, sehingga uji performa dilakukan pada kondisi yang terdokumentasi.
- Fitur yang memerlukan keamanan/lingkup tambahan (code runner, OAuth, pembayaran, dashboard institusi) berada di luar MVP.

---

## 6. Kebutuhan Fungsional dan Non-Fungsional

Prioritas MoSCoW: **M** = Must, **S** = Should, **C** = Could.

### 6.1 Kebutuhan fungsional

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

> **Catatan konsistensi dengan proposal:** tabel FR pada proposal PDF hanya memuat FR-01–FR-18 dan tidak memuat baris review istilah (sehingga FR-10 dst. bergeser), padahal tabel use case, WBS, rute, dan traceability proposal memakai FR-01–FR-19. PRD ini mempertahankan penomoran FR-01–FR-19 supaya semua rujukan silang konsisten. Pada proposal final, tabel FR perlu ditambah baris review istilah (FR-10) dan baris ubah profil (FR-19).

### 6.2 Kebutuhan non-fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Usability/responsif | Halaman pengguna dapat digunakan pada lebar 360 px tanpa scroll horizontal. |
| NFR-02 | Performa | Halaman pengguna ditargetkan termuat < 3 detik pada koneksi 4G; umpan balik jawaban < 1 detik, pada kondisi pengujian yang dicatat. |
| NFR-03 | Keamanan | Password di-hash dengan mekanisme aman Laravel; proteksi CSRF; panel admin hanya untuk role admin (middleware/policy). |
| NFR-04 | Privasi | Data pribadi dibatasi pada nama dan email dan tidak dibagikan ke pihak ketiga dalam MVP. |
| NFR-05 | Keandalan | Backup database otomatis mingguan dan HTTPS aktif pada server produksi/uji. |
| NFR-06 | Maintainability | Aturan XP, streak, Leitner, lencana, serta penilaian soal dipisahkan ke service class dan memiliki unit test. |
| NFR-07 | Kompatibilitas | Mendukung dua versi terbaru Chrome, Firefox, Safari, dan Edge, termasuk Chrome Android. |

---

## 7. Aturan Bisnis

| ID | Aturan |
|---|---|
| BR-01 Urutan konten | Pelajaran pertama Unit 1 terbuka sejak registrasi. Pelajaran berikutnya terbuka setelah pelajaran sebelumnya lulus. Unit berikutnya terbuka setelah seluruh pelajaran unit sebelumnya lulus. |
| BR-02 Kelulusan | Akurasi = jawaban benar pada percobaan pertama ÷ jumlah soal. Lulus jika akurasi ≥ 70%; pelajaran boleh diulang. |
| BR-03 XP pelajaran | Kelulusan pertama: +20 XP, +2 XP per jawaban benar, +10 XP bonus jika akurasi 100%. Pengulangan pelajaran yang sudah lulus: +5 XP. Pelajaran tidak lulus: 0 XP. |
| BR-04 XP review | Menyelesaikan satu sesi review: +10 XP. |
| BR-05 Level | Level = ⌊total XP ÷ 100⌋ + 1. |
| BR-06 Target harian | Tercapai jika dalam hari kalender WIB pengguna menyelesaikan ≥ 1 pelajaran (lulus) **atau** ≥ 1 sesi review. |
| BR-07 Streak | Saat target harian pertama kali tercapai pada suatu hari: bila target juga tercapai kemarin, streak +1; bila tidak, streak = 1. Streak tampil 0 bila target kemarin dan hari ini belum tercapai. Tidak ada streak freeze. |
| BR-08 Terjemahan | Unit 1 = tier **Penuh** (EN + terjemahan ID tampil bersamaan). Unit 2–3 = tier **Sebagian** (EN saja; tombol "Lihat terjemahan"). Unit 4 = tier **Minimal** (EN saja; arti istilah kunci dapat dibuka). Setiap pembukaan manual dicatat. |
| BR-09 Leitner | Lima kotak dengan interval 1, 2, 4, 7, 14 hari. Istilah baru masuk kotak 1 dan jatuh tempo besok. Benar: naik satu kotak; salah: kembali ke kotak 1. Benar di kotak 5 = **dikuasai** (keluar dari jadwal review). |
| BR-10 Sesi review | Maksimal 10 istilah jatuh tempo per sesi, diurutkan dari kotak terendah. Bentuk latihan: EN→ID/ID→EN dan melengkapi kalimat dokumentasi singkat. |
| BR-11 Lencana | Delapan lencana tetap, dievaluasi setelah pelajaran lulus dan setelah sesi review: (1) *Hello World*: pelajaran pertama lulus; (2) *Perfect Run*: satu pelajaran akurasi 100%; (3) *On Fire*: streak 3 hari; (4) *Week Warrior*: streak 7 hari; (5) *Unit Clear*: satu unit selesai; (6) *Pythonista*: semua unit selesai; (7) *Word Collector*: 10 istilah dikuasai; (8) *XP 500*: total XP ≥ 500. (Syarat tiap lencana adalah rincian PRD; proposal hanya menyebut nama.) |
| BR-12 Indikator penguasaan bahasa | Dashboard menampilkan persentase istilah dikuasai di kamus pribadi dan rasio soal yang dijawab tanpa membuka terjemahan. |

---

## 8. e. Metodologi Pengembangan

### 8.1 Metode terpilih: Scrumban

Scrumban menggabungkan pengelolaan alur kerja visual ala Kanban dengan evaluasi dan perencanaan ulang berkala. Pekerjaan dikelola di board dengan kolom Backlog, Ready, In Progress, Review, dan Done; batas WIP maksimal dua item per orang; setiap dua minggu tim melakukan review, retrospektif, dan penataan ulang prioritas.

| Karakteristik proyek | Mengapa Scrumban cocok |
|---|---|
| Tim kecil dengan jadwal kuliah berbeda | Board asinkron membantu anggota melihat status tanpa rapat harian wajib. |
| Konten dan perangkat lunak dikembangkan paralel | Penulisan materi/soal/istilah berjalan bersama implementasi fitur melalui paket kerja kecil. |
| Kebutuhan dapat berubah setelah review dan uji pengguna | Evaluasi dua mingguan menjadi titik resmi memeriksa asumsi, menerima umpan balik, dan mengatur ulang backlog. |
| Tenggat delapan minggu | Empat siklus memberi milestone terukur dan ruang untuk integrasi serta pengujian sebelum rilis. |

**Alternatif yang dipertimbangkan**

- **Waterfall**: tidak dipilih sebagai kerangka utama: rancangan konten dan UX berpotensi berubah setelah prototipe dan uji coba; perubahan besar di tahap akhir meningkatkan waktu pengerjaan.
- **Scrum murni**: tidak dipilih: ritual sinkron harian dan peran formal menambah overhead bagi tiga anggota berjadwal berbeda. Praktik Scrum yang berguna (review dan retrospektif) tetap dipakai.
- **Prototyping**: dipakai sebagai praktik pendukung, terutama untuk menguji antarmuka soal sebelum fitur lengkap; tidak menggantikan metode manajemen proyek.

### 8.2 Penerapan

| Elemen | Rencana penerapan |
|---|---|
| Board | GitHub Projects/Plane: Backlog → Ready → In Progress → Review → Done. |
| Batas WIP | Maksimal dua item aktif per orang; item baru tidak ditarik sebelum ada kapasitas. |
| Siklus kerja | Empat siklus, masing-masing dua minggu. |
| Review dan retrospektif | Setiap akhir siklus: demo hasil dan tinjauan cara kerja tim. |
| Komunikasi | Pembaruan asinkron di grup tim 3×/minggu; sesi kerja bersama ±1 jam/minggu. |
| Code review | Setiap perubahan kode ditinjau minimal satu anggota lain sebelum digabung ke branch utama. |
| Definition of Done | Requirement terpenuhi, lulus review, test layanan domain tersedia, tampilan diuji pada lebar 360 px, dan perubahan di-merge. |
| Penanganan perubahan | Permintaan baru masuk Backlog; prioritas diubah saat review siklus. Fitur Could dikurangi terlebih dahulu bila waktu tidak cukup. |
| Alur kerja | Requirement → desain UML/ERD → implementasi per siklus → unit/feature test → black-box test → deployment → evaluasi pengguna. |

### 8.3 Work Breakdown Structure (WBS)

```text
1. ChillCode MVP
├── 1.1 Manajemen proyek dan dokumentasi
│   ├── 1.1.1 Setup board, repository, dan konvensi kerja
│   ├── 1.1.2 Review dan retrospektif setiap siklus
│   └── 1.1.3 Dokumentasi akhir dan panduan penggunaan
├── 1.2 Fondasi sistem
│   ├── 1.2.1 Setup Laravel, Livewire, Tailwind, dan Filament
│   ├── 1.2.2 Migrasi database, model Eloquent, dan seeder
│   ├── 1.2.3 Autentikasi dan middleware role
│   └── 1.2.4 Layout dasar dan komponen UI mobile-first
├── 1.3 Modul pembelajaran
│   ├── 1.3.1 Peta belajar dan penguncian pelajaran
│   ├── 1.3.2 MateriPlayer
│   ├── 1.3.3 Empat komponen UI tipe soal
│   ├── 1.3.4 PeriksaJawaban dan unit test
│   ├── 1.3.5 Bantuan terjemahan bertingkat dan pencatatan
│   └── 1.3.6 MateriCompletionService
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

### 8.4 Estimasi effort

Satuan: *person-hour* (PH). Kapasitas: 3 orang × 10 jam × 8 minggu = **240 PH**.

| ID WBS | Paket kerja | Owner | Effort (PH) | Dependency | Output |
|---|---|---|--:|---|---|
| 1.1.1 | Setup board, repo, dan konvensi kerja | A3 | 4 | - | Board GitHub Projects dan aturan branch |
| 1.1.2 | Review dan retrospektif 4 siklus | Semua | 12 | - | Catatan review/retrospektif |
| 1.1.3 | Dokumentasi akhir | A3 | 4 | 1.7.2 | Panduan penggunaan |
| 1.2.1 | Setup proyek Laravel | A1 | 6 | 1.1.1 | Skeleton aplikasi berjalan |
| 1.2.2 | Migrasi, model, dan seeder | A1 | 8 | 1.2.1 | Skema database sesuai ERD |
| 1.2.3 | Autentikasi dan role | A1 | 6 | 1.2.2 | Register/login/logout dan middleware admin |
| 1.2.4 | Layout dan komponen UI | A2 | 8 | 1.2.1 | Layout mobile-first dan komponen dasar |
| 1.3.1 | Peta belajar | A2 | 6 | 1.2.2, 1.2.4 | Halaman `/belajar` |
| 1.3.2 | MateriPlayer | A2 | 10 | 1.3.1 | Alur materi → soal → ringkasan |
| 1.3.3 | UI empat tipe soal | A2 | 14 | 1.3.2 | Empat komponen soal Livewire |
| 1.3.4 | PeriksaJawaban | A1 | 8 | 1.2.2 | Penilaian empat tipe soal dan unit test |
| 1.3.5 | Bantuan terjemahan | A2 | 5 | 1.3.2 | Tampilan tier dan log pembukaan terjemahan |
| 1.3.6 | MateriCompletionService | A1 | 6 | 1.3.4 | Akurasi, status lulus, dan unlock pelajaran |
| 1.4.1 | Kamus global dan penyimpanan istilah | A2 | 6 | 1.2.4 | Halaman `/kamus` |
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

**Distribusi awal** (termasuk 4 PH review/retro per orang): A1 = 74 PH, A2 = 67 PH, A3 = 71 PH. Angka effort adalah *baseline* perencanaan; anggota perlu memeriksa kembali distribusi beban dan dependency setelah tugas dipecah pada board. Sisa kapasitas A2 (±13 PH) dapat membantu penulisan konten dan black-box testing.

### 8.5 Jadwal

Tanggal mulai diasumsikan **Sabtu, 24 Oktober 2026**. Satu minggu dihitung Sabtu–Jumat.

| Siklus | Minggu | Periode | Fokus | Milestone |
|---|---|---|---|---|
| 1 | 1–2 | 24 Okt – 6 Nov | Fondasi aplikasi, autentikasi, model data, layout dasar, resource admin awal, mulai konten | Login berfungsi; admin dapat memasukkan unit, pelajaran, dan istilah. |
| 2 | 3–4 | 7 – 20 Nov | Peta belajar, MateriPlayer, empat tipe soal, PeriksaJawaban, terjemahan, resource soal | Pengguna dapat menuntaskan satu pelajaran dari awal sampai akhir. |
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
    Peta belajar dan MateriPlayer :b1, 2026-11-07, 7d
    UI 4 tipe soal dan PeriksaJawaban :b2, after b1, 7d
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

### 8.6 Dependency dan mitigasi keterlambatan

- Peta belajar dan MateriPlayer bergantung pada fondasi data, autentikasi, dan layout dasar.
- Penilaian soal bergantung pada definisi tipe soal dan model Pertanyaan.
- Progres pelajaran, XP, streak, dan lencana bergantung pada penyelesaian percobaan pelajaran dan data aktivitas.
- Review istilah bergantung pada kamus, relasi istilah–pelajaran, dan LeitnerService.
- Uji pengguna tujuh hari bergantung pada deployment yang stabil paling lambat minggu keenam.
- Buffer 28 PH untuk integrasi, revisi, dan bug. Jika kapasitas kurang, fitur Could (statistik admin dan perubahan profil) dikurangi sebelum fitur Must.

---

## 9. f. Analisis Kebutuhan dan Desain Solusi

### 9.1 Use Case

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

XP, level, streak, dan lencana bukan use case tersendiri; semuanya perilaku sistem yang dipicu di akhir UC-04 dan UC-08.

### 9.2 Activity Diagram

**AD-01: Mengikuti pelajaran (UC-04, UC-05, UC-06)**

Alur: pengguna memilih pelajaran terbuka; sistem menampilkan materi dan soal sesuai tier terjemahan; pengguna dapat membuka terjemahan lalu menjawab; jawaban dinilai, disimpan, dan diberi umpan balik; setelah semua soal, sistem menghitung akurasi percobaan pertama; bila ≥ 70% sistem mencatat kelulusan, memberi XP, membuka konten berikutnya, memperbarui kamus, aktivitas harian, streak, dan lencana; bila tidak lulus sistem menampilkan ringkasan dan opsi mengulang.

```mermaid
flowchart TD
    S([Mulai]) --> A[Pengguna memilih pelajaran terbuka di peta belajar]
    A --> B[Sistem membuat PercobaanMateri dan menampilkan materi sesuai tier terjemahan unit]
    B --> C[Sistem menampilkan soal berikutnya]
    C --> D{Pengguna membuka terjemahan?}
    D -- Ya --> E[Sistem menampilkan terjemahan dan mencatat pembukaan]
    D -- Tidak --> F[Pengguna mengirim jawaban]
    E --> F
    F --> G[PeriksaJawaban menilai jawaban]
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

**AD-02: Review istilah (UC-08)**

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

**AD-03: Mengelola soal (UC-11)**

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

### 9.3 Sequence Diagram

**SD-01: Menjawab soal dan menyelesaikan pelajaran (UC-04, UC-05)**

Menggambarkan interaksi Pengguna, MateriPlayer, PeriksaJawaban, MateriCompletionService, service XP/Leitner/streak/lencana, dan MySQL. Diagram meringkas urutan utama; cabang dan aturan bisnis dijelaskan di BR-01 sampai BR-12.

```mermaid
sequenceDiagram
    actor P as Pengguna
    participant MP as MateriPlayer (Livewire)
    participant PJ as PeriksaJawaban
    participant MCS as MateriCompletionService
    participant XP as XpService
    participant LS as LeitnerService
    participant SS as StreakService
    participant BS as BadgeService
    participant DB as MySQL

    P->>MP: buka /materi/{materi}
    MP->>DB: buat PercobaanMateri, ambil Materi + Pertanyaan
    MP-->>P: materi + soal pertama (sesuai tier terjemahan)
    loop setiap soal
        opt buka terjemahan
            P->>MP: revealTranslation(pertanyaanId)
            MP-->>P: teks terjemahan
        end
        P->>MP: submitAnswer(pertanyaanId, jawaban)
        MP->>PJ: check(pertanyaan, jawaban)
        PJ-->>MP: isCorrect
        MP->>DB: simpan PercobaanJawaban (is_correct, translation_revealed)
        MP-->>P: umpan balik + penjelasan
    end
    MP->>MCS: complete(percobaan)
    MCS->>DB: hitung akurasi, set passed
    alt lulus (akurasi >= 70%)
        MCS->>XP: awardForMateri(user, percobaan)
        XP->>DB: update xp_total, level
        MCS->>LS: addIstilahFromMateri(user, materi)
        LS->>DB: insert UserIstilah (kotak 1)
        MCS->>SS: recordActivity(user, hari ini)
        SS->>DB: upsert AktivitasHarian, update streak
        MCS->>BS: evaluate(user)
        BS->>DB: insert UserBadge baru
    end
    MCS-->>MP: hasil penyelesaian
    MP-->>P: ringkasan (lulus/tidak, XP, streak, lencana)
```

**SD-02: Review istilah (UC-08)**

```mermaid
sequenceDiagram
    actor P as Pengguna
    participant RS as ReviewSession (Livewire)
    participant LS as LeitnerService
    participant XP as XpService
    participant SS as StreakService
    participant BS as BadgeService
    participant DB as MySQL

    P->>RS: buka /review
    RS->>LS: dueIstilah(user, limit 10)
    LS->>DB: query UserIstilah next_review_at <= hari ini
    LS-->>RS: daftar istilah
    loop setiap istilah
        RS-->>P: soal istilah
        P->>RS: answer(userIstilahId, pilihan)
        RS->>LS: recordAnswer(userIstilah, isCorrect)
        LS->>DB: update box, next_review_at, mastered_at
    end
    RS->>DB: simpan ReviewSession
    RS->>XP: awardForReview(user)
    RS->>SS: recordActivity(user, hari ini)
    RS->>BS: evaluate(user)
    RS-->>P: ringkasan sesi
```

**SD-03: Admin menambah soal (UC-11)**

```mermaid
sequenceDiagram
    actor A as Admin
    participant PR as PertanyaanResource (Filament)
    participant PO as Policy/Role Middleware
    participant DB as MySQL

    A->>PR: buka form Create Pertanyaan
    PR->>PO: authorize(admin)
    PO-->>PR: diizinkan
    PR-->>A: form sesuai tipe soal
    A->>PR: submit data soal
    PR->>PR: validasi (prompt, payload, answer)
    alt valid
        PR->>DB: insert Pertanyaan
        PR-->>A: notifikasi berhasil
    else tidak valid
        PR-->>A: pesan kesalahan per field
    end
```

### 9.4 Class / Domain Model

Model inti: `User`, `Unit`, `Materi`, `Pertanyaan`, `PercobaanMateri`, `PercobaanJawaban`, `Istilah`, `UserIstilah` (ditambah `ReviewSession`, `AktivitasHarian`, `Badge`). Service dipisahkan dari entitas domain agar logika bisnis terpusat dan tidak tercampur dengan pengelolaan data.

Hubungan antarmodel:
- Unit 1:N Materi; Materi 1:N Pertanyaan.
- User 1:N PercobaanMateri; setiap PercobaanMateri terhubung ke satu Materi (satu materi dapat dikerjakan lewat banyak percobaan).
- PercobaanMateri 1:N PercobaanJawaban; Pertanyaan 1:N PercobaanJawaban.
- User 1:N UserIstilah; Istilah 1:N UserIstilah (satu istilah dipelajari banyak pengguna dengan status penguasaan masing-masing).
- Materi M:N Istilah (tabel `materi_istilah`); User M:N Badge.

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
        +int sort_order
        +string translation_tier
    }
    class Materi {
        +int id
        +string title_en
        +string title_id
        +text content_en
        +text content_id
        +text code_example
        +int sort_order
        +isUnlockedFor(User) bool
    }
    class Pertanyaan {
        +int id
        +string type
        +text prompt_en
        +text prompt_id
        +json payload
        +json answer
        +text explanation_en
        +text explanation_id
    }
    class Istilah {
        +int id
        +string term
        +string meaning_id
        +text definition_en
        +text example
    }
    class PercobaanMateri {
        +int id
        +int correct_count
        +int total_questions
        +decimal accuracy
        +bool passed
        +int xp_earned
    }
    class PercobaanJawaban {
        +json user_answer
        +bool is_correct
        +bool translation_revealed
        +bool is_retry
    }
    class UserIstilah {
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
    class AktivitasHarian {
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

    class PeriksaJawaban {
        +check(Pertanyaan, mixed jawaban) bool
    }
    class MateriCompletionService {
        +complete(PercobaanMateri) CompletionResult
    }
    class XpService {
        +awardForMateri(User, PercobaanMateri) int
        +awardForReview(User) int
        +levelFor(int xp) int
    }
    class StreakService {
        +recordActivity(User, date) void
        +currentStreak(User) int
    }
    class LeitnerService {
        +addIstilahFromMateri(User, Materi) void
        +saveManual(User, Istilah) void
        +dueIstilah(User, int limit) Collection
        +recordAnswer(UserIstilah, bool correct) void
    }
    class BadgeService {
        +evaluate(User) Collection
    }

    Unit "1" --> "*" Materi
    Materi "1" --> "*" Pertanyaan
    Materi "*" --> "*" Istilah
    User "1" --> "*" PercobaanMateri
    PercobaanMateri "*" --> "1" Materi
    PercobaanMateri "1" --> "*" PercobaanJawaban
    PercobaanJawaban "*" --> "1" Pertanyaan
    User "1" --> "*" UserIstilah
    UserIstilah "*" --> "1" Istilah
    User "1" --> "*" ReviewSession
    User "1" --> "*" AktivitasHarian
    User "*" --> "*" Badge

    MateriCompletionService ..> PeriksaJawaban
    MateriCompletionService ..> XpService
    MateriCompletionService ..> LeitnerService
    MateriCompletionService ..> StreakService
    MateriCompletionService ..> BadgeService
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
    materis {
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
    pertanyaans {
        bigint id PK
        bigint materi_id FK
        enum type "multiple_choice|arrange_code|fill_blank|find_bug"
        text prompt_en
        text prompt_id
        json payload
        json answer
        text explanation_en
        text explanation_id
        int sort_order
    }
    istilahs {
        bigint id PK
        varchar term UK
        varchar meaning_id
        text definition_en
        text example
    }
    materi_istilah {
        bigint materi_id PK, FK
        bigint istilah_id PK, FK
    }
    percobaan_materi {
        bigint id PK
        bigint user_id FK
        bigint materi_id FK
        int correct_count
        int total_questions
        decimal accuracy
        boolean passed
        int xp_earned
        timestamp started_at
        timestamp completed_at
    }
    percobaan_jawaban {
        bigint id PK
        bigint percobaan_materi_id FK
        bigint pertanyaan_id FK
        json user_answer
        boolean is_correct
        boolean translation_revealed
        boolean is_retry
    }
    user_istilahs {
        bigint id PK
        bigint user_id FK
        bigint istilah_id FK
        tinyint box
        date next_review_at
        enum source "materi|manual"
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
    aktivitas_harian {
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

    units ||--o{ materis : memiliki
    materis ||--o{ pertanyaans : memiliki
    materis ||--o{ materi_istilah : menautkan
    istilahs ||--o{ materi_istilah : ditautkan
    users ||--o{ percobaan_materi : melakukan
    materis ||--o{ percobaan_materi : dicoba
    percobaan_materi ||--o{ percobaan_jawaban : berisi
    pertanyaans ||--o{ percobaan_jawaban : dijawab
    users ||--o{ user_istilahs : menyimpan
    istilahs ||--o{ user_istilahs : disimpan
    users ||--o{ review_sessions : menjalani
    users ||--o{ aktivitas_harian : mencatat
    users ||--o{ user_badges : memperoleh
    badges ||--o{ user_badges : diberikan
```

Keputusan data utama:
- **Indeks unik:** (`user_id`, `istilah_id`) pada `user_istilahs`; (`user_id`, `activity_date`) pada `aktivitas_harian`; `email` pada `users`; `code` pada `badges`.
- **Status lulus** pelajaran diturunkan dari `percobaan_materi` dengan `passed = true`, sehingga tabel progres terpisah tidak diperlukan pada MVP.
- **Payload soal per tipe:**
  - `multiple_choice`: `payload.options[]`, `answer.index`
  - `arrange_code`: `payload.blocks[]` (diacak saat tampil), `answer.order[]`
  - `fill_blank`: `payload.code_with_blanks`, `answer.blanks[]`
  - `find_bug`: `payload.code_lines[]`, `answer.line_index`
- `user_istilahs` menyimpan kotak Leitner, jadwal review, sumber penambahan istilah, dan waktu istilah dikuasai.

### 9.6 Arsitektur

**Gaya arsitektur:** *layered monolith* dengan pola MVC dan service layer. Browser mengakses aplikasi melalui HTTPS dan Nginx. Aplikasi Laravel menyediakan lapisan presentasi (Blade, Livewire, Filament), service layer mengelola aturan domain, Eloquent menangani akses data, dan MySQL menyimpan data persisten. Backup berkala berjalan melalui cron.

```mermaid
flowchart TB
    subgraph Client
        B[Browser HP/Laptop]
    end
    subgraph VPS
        N[Nginx + HTTPS]
        subgraph Laravel["Aplikasi Laravel (PHP-FPM)"]
            P["Presentasi: Blade, Livewire, Filament"]
            S["Service layer: PeriksaJawaban, MateriCompletionService, Xp, Streak, Leitner, Badge"]
            M["Akses data: Eloquent"]
        end
        DB[(MySQL)]
        BK[Cron backup mingguan]
    end
    B -- HTTPS --> N --> P
    P --> S --> M --> DB
    BK -. dump .-> DB
```

| Keputusan | Alasan | Trade-off/keterbatasan |
|---|---|---|
| Layered monolith Laravel | Satu codebase dan deployment; autentikasi/CSRF terintegrasi; sesuai kapasitas tim tiga orang. | Tidak memisahkan skala tiap service; bila kelak perlu mobile native/API publik, endpoint API harus ditambahkan. |
| Livewire untuk interaksi | Interaksi soal dapat dibuat tanpa membangun SPA terpisah. | Setiap aksi memerlukan request server; dapat terasa lambat bila koneksi buruk. |
| Filament untuk admin | CRUD siap pakai menghemat waktu pengembangan. | Penyesuaian UI admin mengikuti batasan framework. |
| Service class untuk aturan bisnis | Logika dapat diuji terpisah dan tidak tersebar di komponen UI. | Menambah struktur class dan kebutuhan disiplin desain. |
| Tidak ada code runner | Mengurangi kebutuhan sandbox dan risiko eksekusi kode tak tepercaya. | Pengguna tidak bisa menjalankan kode bebas; soal harus punya kunci jawaban deterministik. |

### 9.7 Component Diagram

```mermaid
flowchart LR
    subgraph Presentasi
        AuthUI[Auth Views]
        Peta[PetaPembelajaran]
        MP[MateriPlayer]
        QC[PertanyaanComponents x4]
        Kamus[Kamus]
        Rev[ReviewSession]
        Dash[Dashboard dan Profile]
        Admin[Filament Admin]
    end
    subgraph Domain
        PJ[PeriksaJawaban]
        MCS[MateriCompletionService]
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

### 9.8 Rencana route dan aksi

MVP berupa monolith web, sehingga rancangan memakai route web dan aksi Livewire, **bukan** REST API publik.

| Method | Route | Komponen/tujuan | Akses | Requirement |
|---|---|---|---|---|
| GET | `/` | Landing page | Publik | - |
| GET/POST | `/register` | Registrasi | Pengunjung | FR-01 |
| GET/POST | `/login` | Login | Pengunjung | FR-02 |
| POST | `/logout` | Logout | Pengguna login | FR-02 |
| GET | `/belajar` | `PetaPembelajaran` | Pengguna | FR-03 |
| GET | `/materi/{materi}` | `MateriPlayer` (materi dan soal) | Pengguna; pelajaran harus terbuka | FR-04–FR-08 |
| GET | `/kamus` | `Kamus` | Pengguna | FR-09 |
| GET | `/review` | `ReviewSession` | Pengguna | FR-10 |
| GET | `/dashboard` | `Dashboard` | Pengguna | FR-14 |
| GET/PUT | `/profile` | `Profile` | Pengguna | FR-19 (Could) |
| * | `/admin/*` | Resource Filament | Admin | FR-15–FR-18 |

| Komponen Livewire | Aksi | Efek |
|---|---|---|
| `MateriPlayer` | `revealTranslation(pertanyaanId)` | Tampilkan terjemahan, tandai `translation_revealed`. |
| `MateriPlayer` | `submitAnswer(pertanyaanId, jawaban)` | Nilai jawaban, simpan `PercobaanJawaban`, kembalikan umpan balik. |
| `MateriPlayer` | `finish()` | Panggil `MateriCompletionService::complete`. |
| `Kamus` | `search(query)`, `save(istilahId)` | Cari istilah; simpan manual ke `user_istilahs`. |
| `ReviewSession` | `answer(userIstilahId, pilihan)`, `finish()` | Perbarui kotak Leitner; beri XP dan streak. |

### 9.9 Tabel traceability

ID diagram (AD/SD) adalah penamaan internal dan dapat diperinci saat diagram UML final dibuat. Tabel ini harus diperbarui bila kebutuhan atau struktur data berubah.

| Requirement | Use case | Activity/Sequence | Entitas/class utama | Tabel data | Komponen utama |
|---|---|---|---|---|---|
| FR-01 | UC-01 | Alur autentikasi | User | users | Auth Views |
| FR-02 | UC-02 | Alur autentikasi | User, Role | users | Auth Views, Role Middleware |
| FR-03 | UC-03 | AD-01 (awal) | Unit, Materi | units, materis, percobaan_materi | PetaPembelajaran |
| FR-04 | UC-04 | AD-01, SD-01 | Materi, PercobaanMateri | materis, percobaan_materi | MateriPlayer |
| FR-05 | UC-05 | AD-01, SD-01 | Pertanyaan, PercobaanJawaban, PeriksaJawaban | pertanyaans, percobaan_jawaban | PertanyaanComponents, PeriksaJawaban |
| FR-06 | UC-06 | AD-01, SD-01 | Unit, PercobaanJawaban | units, percobaan_jawaban | MateriPlayer |
| FR-07 | UC-04 | AD-01, SD-01 | MateriCompletionService, PercobaanMateri | percobaan_materi | MateriCompletionService |
| FR-08 | UC-04 | AD-01, SD-01 | Istilah, UserIstilah, LeitnerService | istilahs, materi_istilah, user_istilahs | LeitnerService |
| FR-09 | UC-07 | Alur kamus | Istilah, UserIstilah | istilahs, user_istilahs | Kamus |
| FR-10 | UC-08 | AD-02, SD-02 | UserIstilah, ReviewSession, LeitnerService | user_istilahs, review_sessions | ReviewSession, LeitnerService |
| FR-11 | UC-04, UC-08 | AD-01/AD-02 | User, XpService | users, review_sessions | XpService |
| FR-12 | UC-04, UC-08 | AD-01/AD-02 | User, AktivitasHarian, StreakService | users, aktivitas_harian | StreakService |
| FR-13 | UC-04, UC-08 | AD-01/AD-02 | Badge, UserBadge, BadgeService | badges, user_badges | BadgeService |
| FR-14 | UC-09 | - | User, AktivitasHarian, UserIstilah | users, aktivitas_harian, user_istilahs | Dashboard |
| FR-15 | UC-10 | Aktivitas admin | Unit, Materi | units, materis | Filament Admin |
| FR-16 | UC-11 | AD-03, SD-03 | Pertanyaan | pertanyaans | Filament Admin, Role Middleware |
| FR-17 | UC-12 | Aktivitas admin | Istilah | istilahs, materi_istilah | Filament Admin |
| FR-18 | UC-13 | Statistik admin | PercobaanMateri | percobaan_materi | Filament Admin |
| FR-19 | UC-09 | Alur profil | User | users | Profile |

**Alur end-to-end baseline validasi desain (harus tetap konsisten selama implementasi):**
FR-05 (menjawab soal) → UC-05 → AD-01 → SD-01 → `Pertanyaan`, `PercobaanJawaban`, `PeriksaJawaban` → tabel `pertanyaans` dan `percobaan_jawaban` → `PertanyaanComponents` dan `PeriksaJawaban` → MySQL.

---

## 10. Rencana Pengujian dan Evaluasi

| Aspek | Metode | Target awal |
|---|---|---|
| Pemahaman Python dasar | Pre-test dan post-test bagian A (8 soal konsep Python) | Rata-rata post-test naik ≥ 20% dibanding pre-test. |
| Penguasaan bahasa Inggris teknis | Pre-test dan post-test bagian B (7 soal istilah/kalimat dokumentasi) | Rata-rata post-test naik ≥ 20%; jumlah istilah dikuasai tercatat. |
| Usability | Kuesioner SUS setelah penggunaan tujuh hari | Skor rata-rata SUS ≥ 68. |
| Fungsionalitas | Black-box testing FR-01 sampai FR-19 | Seluruh requirement prioritas Must lulus. |
| Logika bisnis | Unit test pada PeriksaJawaban, XP, streak, Leitner, dan lencana | Seluruh test yang direncanakan lulus. |
| Responsivitas dan performa | Uji pada lebar layar 360 px dan pengukuran waktu muat/jawaban | Memenuhi target NFR pada lingkungan pengujian yang dicatat. |

**Prosedur uji pengguna:** rekrut 10–15 peserta sesuai persona → pre-test 15 soal → peserta memakai ChillCode selama tujuh hari (disarankan satu sesi per hari) → post-test dengan soal setara dan urutan berbeda → kuesioner SUS → analisis perubahan skor dan umpan balik. Bila jumlah sampel atau kepatuhan peserta rendah, keterbatasan itu harus dilaporkan.

---

## 11. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Penulisan ±96 soal lebih lama dari perkiraan | Konten belum siap saat uji pengguna | Mulai menulis konten pada siklus 1/2; gunakan template per tipe; review silang. |
| Drag-and-drop menyusun kode bermasalah di ponsel | Salah satu tipe soal sulit digunakan | Prototipe SortableJS pada siklus 2; sediakan tombol naik/turun sebagai fallback. |
| Anggota berhalangan karena ujian/sakit | Pekerjaan dan integrasi terlambat | Gunakan buffer, code review silang, dan kurangi fitur Could lebih dahulu. |
| VPS belum siap pada minggu keenam | Uji pengguna tujuh hari tertunda | Siapkan infrastruktur sejak siklus pertama dan tentukan alternatif hosting PHP. |
| Jumlah peserta uji kurang dari target | Hasil evaluasi kurang kuat | Rekrut peserta sejak minggu kelima; target awal 10–15 orang sesuai persona. |
| Latar belakang hanya memiliki bukti sekunder | Urgensi masalah dapat dipertanyakan | Lakukan wawancara/observasi singkat dan dokumentasikan temuan tanpa menggeneralisasi berlebihan. |
| Materi/terjemahan kurang tepat | Peserta mempelajari konsep atau istilah yang keliru | Tinjauan silang konten oleh anggota lain dan uji coba soal sebelum rilis. |

---

## 12. Referensi

Daftar mengikuti proposal.

- **[1]** EF Education First. (2025). *EF English Proficiency Index: Indonesia*. Skor 471, peringkat 80 dari 123 negara dan wilayah, kategori "rendah" menurut halaman profil Indonesia. https://www.ef.com/wwen/epi/regions/asia/indonesia/ (diakses 17 Oktober 2026).
- **[2]** Guo, P. J. (2018). Non-Native English Speakers Learning Computer Programming: Barriers, Desires, and Design Opportunities. *Proceedings of the 2018 CHI Conference on Human Factors in Computing Systems*. https://doi.org/10.1145/3173574.3173970
- **[3]** Guo, P. J., Kim, J., & Rubin, R. (2014). How Video Production Affects Student Engagement: An Empirical Study of MOOC Videos. *Proceedings of the First ACM Conference on Learning @ Scale*, 41–50. https://doi.org/10.1145/2556325.2566239
- **[4]** Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed Practice in Verbal Recall Tasks: A Review and Quantitative Synthesis. *Psychological Bulletin, 132*(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354
- **[5]** Hamari, J., Koivisto, J., & Sarsa, H. (2014). Does Gamification Work? A Literature Review of Empirical Studies on Gamification. *Proceedings of the 47th Hawaii International Conference on System Sciences*. https://doi.org/10.1109/HICSS.2014.377
- **[6]** EF Education First. (2025). *EF EPI 2025*. https://www.ef.com/wwen/epi/ (diakses 17 Oktober 2026).

Referensi pendukung khusus PRD (tidak tercantum di proposal): Leitner, S. (1972). *So lernt man lernen*. Herder · Brooke, J. (1996). SUS: A "quick and dirty" usability scale. · `PANDUAN.md` (Panduan UTS RPL, berdasarkan RPS RPL MK36/INF153 revisi 2026 dan Panduan GEMASTIK XIX 2026).

---

## 13. Riwayat Revisi

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 17 Okt 2026 | PRD awal hasil sesi grilling. |
| 1.1 | 19 Okt 2026 | Diselaraskan dengan proposal PDF: identitas tim; penamaan domain berbahasa Indonesia (`Materi`, `Pertanyaan`, `PeriksaJawaban`, `MateriPlayer`, dst.) dan rute (`/belajar`, `/materi/{materi}`, `/kamus`); latar belakang ditulis ulang dengan data Guo (2018) dan EF EPI 2025 beserta batasannya; rumusan masalah dan tabel pemangku kepentingan; tujuan G-05; tabel benchmark pembanding dengan bahasa lebih hati-hati; jadwal dimulai 24 Okt 2026 (Gantt dihitung ulang); detail penerapan Scrumban (WIP, code review, DoD); risiko "materi/terjemahan kurang tepat"; penyesuaian NFR-01/02/03; baris uji responsivitas dan performa; referensi mengikuti proposal. |
