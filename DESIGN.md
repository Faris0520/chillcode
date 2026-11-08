# ChillCode — Sistem Desain UI/UX

Dokumen ini adalah spesifikasi desain antarmuka, arsitektur visual, dan panduan pengalaman pengguna (UI/UX) untuk **ChillCode** — web app *microlearning* Python untuk pemula berbahasa Indonesia dengan bantuan bahasa Inggris teknis.

---

## 1. Identitas Produk & Target Pengguna

- **Nama Produk:** ChillCode (`chillcode.web.id`)
- **Tagline:** Belajar Python santai, 5–10 menit sehari.
- **Masalah Utama:** Pembelajar pemula di Indonesia sering terhambat dokumentasi dan sintaks berbahasa Inggris. ChillCode menggabungkan latihan Python bertahap dengan penguasaan kosakata teknis bahasa Inggris.
- **Target Audiens:** Siswa SMA/SMK, mahasiswa semester awal, dan pembelajar mandiri berusia 16–25 tahun yang mengakses lewat *smartphone* di waktu luang singkat.
- **Karakter Visual:** Santai (*chill*), ramah, modular, berenergi (*gamified*), namun tetap rapi dan tidak kekanak-kanakan.

---

## 2. Sintesis Bahasa Desain: Duolingo × Mimo

ChillCode menggabungkan aspek terbaik dari dua aplikasi belajar terkemuka:

| Aspek | Terinspirasi dari Duolingo | Terinspirasi dari Mimo |
|---|---|---|
| **Peta Belajar** | Jalur zig-zag vertikal dengan simpul bulat 3D, gelembung melayang `"MULAI"`, trofi akhir unit, dan kartu popover deskripsi pelajaran. | — |
| **Gaya Tombol** | Tombol tebal (*chunky*) dengan tepi drop 3D solid (`shadow-[0_4px_0_...]`) yang turun ke bawah saat ditekan (`active:translate-y-1 active:shadow-none`). | — |
| **Editor Kode** | — | Editor kode gelap bertema Navy Mimo (`#111A3A`) dengan nomor baris tabular, *header tab* `main.py`, dan *syntax highlighting* bersih. |
| **Tipe Latihan** | Pilihan ganda dengan *keyboard shortcut* angka (1–N). | Susun baris kode (*arrange code* via drag/tap), isi bagian rumpang (*fill in the blank* langsung di editor), dan cari bug (*find bug* interaktif per baris). |
| **Umpan Balik** | Lembar bawah mengambang hijau (`Benar!`) atau merah (`Belum tepat`) dengan tombol *Lanjut*, penjelasan, serta pengulangan soal salah di akhir sesi. | Pesan instruksi kesalahan spesifik dan kode koreksi yang ditampilkan langsung. |
| **Maskot** | Maskot hadir di header dan selingan materi untuk memotivasi secara kontekstual. | — |

---

## 3. Brand Identity & Maskot

### 3.1 Logo
- **Teks:** Kombinasi navy gelap `#111A3A` pada kata **Chill** dan ungu elektrik `#891BFA` pada kata **Code**.
- **Ikon:** Kucing ninja bertopeng kode `</>` dengan *headphone* bulat dan telinga runcing.
- **Penerapan Header:** Aset logo PNG transparan resolusi tinggi (`src/assets/chillcode-logo.png`) dipasang di *sticky top bar* dengan tinggi tetap `32px` (`h-8 w-auto`), berfungsi sebagai tautan kembali ke `/learn`.

### 3.2 Maskot: Kucing Ninja ChillCode
Maskot diimplementasikan sebagai komponen vektor murni (`src/components/Mascot.tsx`) tanpa aset bitmap berat, memastikan *render* instan dan tajam di semua densitas layar.

**Fitur Anatomi:**
- Kepala bulat ungu `#891BFA` dengan telinga ninja dan aksen dalam putih.
- *Headphone* putih-ungu melingkar di kedua sisi kepala.
- Bukaan wajah putih dengan poni rambut ungu.
- Topeng dagu bertuliskan simbol kode `</>` berwarna putih tegas.
- Empat variasi ekspresi kontekstual:
  1. `happy`: Mata busur tersenyum dengan rona pipi merah muda (layar hasil lulus, sambutan).
  2. `cool`: Kacamata hitam navy pekat (kartu profil, unit lanjut).
  3. `think`: Alis miring dan mata bulat melirik ke atas (tahap materi, pelajaran terkunci, konfirmasi keluar).
  4. `wave`: Mata terbuka ceria dengan tangan melambai (kartu ringkasan target harian).

### 3.3 Favicon
Favicon berbasis SVG (`public/favicon.svg`) mengadopsi kepala kucing ninja ekspresi `happy` dengan rasio proporsional di tab browser.

---

## 4. Sistem Token & Warna

Semua token warna terdaftar di Tailwind CSS v4 (`src/index.css`) dan dikalibrasi agar memenuhi standar **WCAG AA** (kontras teks minimal 4,5:1 untuk teks normal dan 3,0:1 untuk elemen UI grafis).

### 4.1 Palet Inti & Semantik

| Token Tailwind | Nilai Hex | Peran / Penggunaan | Rasio Kontras |
|---|---|---|---|
| `--color-brand` | `#891BFA` | Warna identitas utama, CTA primer, tautan istilah kunci, border terpilih, progress bar latihan | **5,83:1** vs putih |
| `--color-brand-hover` | `#7C12F0` | State hover tombol primer | > 6,5:1 vs putih |
| `--color-brand-dark` | `#6A0FD0` | Bayangan 3D solid tombol primer & node Unit 1 | > 8,1:1 vs putih |
| `--color-brand-light` | `#C99BFF` | Border rumpang kode, outline fokus editor, aksen garis | 7,80:1 vs navy editor |
| `--color-brand-soft` | `#F3EAFF` | Latar belakang chip, kartu popover, tab navigasi aktif | 5,01:1 vs brand |
| `--color-ink` | `#111A3A` | Teks judul utama, teks angka tebal, badge level | **15,76:1** vs putih |
| `--color-body` | `#3F4562` | Teks isi (*body copy*), paragraf materi | **9,38:1** vs putih |
| `--color-muted` | `#5B6180` | Teks sekunder, label pembantu, counter soal | **5,20:1** vs putih |
| `--color-line` | `#E7E5F0` | Garis pembatas, border kartu netral, slot kosong kode | Pembatas struktural |
| `--color-line-strong`| `#D3D0E0` | Bayangan 3D simpul pelajaran terkunci | Pembatas grafis |
| `--color-snow` | `#F7F5FC` | Latar belakang kartu sekunder, hover list | Latar kontras lembut |

### 4.2 Aksen Warna Unit Belajar

Tiap unit memiliki identitas warna sendiri yang konsisten pada banner, simpul jalan, kartu popover, dan chip materi:

| Unit | Token Warna | Latar Banner / Simpul | Bayangan 3D | Teks Kontras Tinggi | Latar Lembut |
|---|---|---|---|---|---|
| **Unit 1: Dasar Python** | `violet` | `#891BFA` (`bg-brand`) | `#6A0FD0` | `#891BFA` | `#F3EAFF` |
| **Unit 2: Keputusan (if)** | `blue` | `#2B6FEA` (`bg-blue`) | `#1D4FB8` | `#0B63C4` (5,05:1) | `#E3EDFF` |
| **Unit 3: Perulangan** | `pink` | `#DB2777` (`bg-pink`) | `#A8175A` | `#B4135F` (5,58:1) | `#FFE6F2` |
| **Unit 4: Fungsi** | `tangerine` | `#C2410C` (`bg-tangerine`) | `#9A330A` | `#C2410C` (5,18:1) | `#FFF1E5` |

### 4.3 Status Umpan Balik (Feedback Colors)

Sesuai aturan semantik desain yang ketat, **warna hijau HANYA digunakan untuk menyatakan jawaban benar / kelulusan**, dan merah untuk kesalahan:

- **Benar (Forest/Leaf):** Latar panel `#E9FBD8`, teks header `#1F7A0A` (kontras 5,01:1), tombol CTA hijau `#1F7A0A` dengan bayangan `#17600A`.
- **Salah (Cherry):** Latar panel `#FFF0F0`, teks header `#C62828` (kontras 5,62:1), tombol CTA merah `#C62828` dengan bayangan `#8F1C1C`.
- **Streak / Gamifikasi (Flame / Sun):** Ikon api `#FF9600`, meteran XP emas `#FFC800`, teks label `#5C3B00` (kontras 6,49:1 vs emas).
- **Fokus Aksesibilitas:** Outline 3px tegas `#1D4FB8` (`--color-focus`), jelas terbaca baik di atas latar putih maupun elemen ungu.

### 4.4 Editor Kode Gelap (Mimo Surface)

- Latar dasar editor: `#111A3A` (`--color-editor`, diturunkan dari navy logo)
- Latar baris/ubin terangkat: `#1B2550` (`--color-editor-raised`)
- Garis pembatas editor: `#2C3666` (`--color-editor-line`)
- Teks kode default: `#E6E9F5` (kontras 14,07:1)
- Nomor baris & komentar: `#9AA3C7` (kontras 6,84:1, italic)
- Sintaks Kata Kunci (`def`, `if`, `return`): `#D6A8FF`
- Sintaks String (`"Hello"`): `#B8F27C`
- Sintaks Built-in (`print`, `len`, `range`): `#7CC4FF`
- Sintaks Angka (`42`, `3.5`): `#FFB27A`

---

## 5. Tipografi & Tata Huruf

### 5.1 Hierarki Font
1. **Font UI Utama: Nunito** (`--font-sans`)
   - Karakter: Sans-serif bertipe *rounded*, bersahabat, keterbacaan tinggi pada teks pendek maupun kartu kuis.
   - Bobot yang digunakan: `400` (Regular), `600` (SemiBold), `700` (Bold), `800` (ExtraBold), `900` (Black).
2. **Font Kode: JetBrains Mono** (`--font-mono`)
   - Karakter: Monospace modern dengan keterbacaan simbol kode yang presisi.
   - **Aturan Non-Ligatur Krusial:** Fitur ligatur kode dinonaktifkan secara sengaja (`font-variant-ligatures: none; font-feature-settings: 'calt' 0, 'liga' 0;`).
   - *Rasional:* Di kursus pemula Python, operator `=` (pemberian nilai), `==` (perbandingan sama dengan), dan `!=` (tidak sama dengan) harus terlihat jelas sebagai dua karakter terpisah agar siswa tidak bingung.

### 5.2 Skala Tipografi
- **Display / Halaman Selesai:** `text-3xl font-black leading-tight` (30px / 1.2)
- **Judul Unit / Materi:** `text-2xl font-black leading-snug` (24px / 1.3)
- **Subjudul / Popover:** `text-xl font-black` (20px / 1.3)
- **Body Materi:** `text-lg font-normal leading-relaxed` (18px / 1.625), dibatasi maksimal `65ch` agar baris tidak terlalu panjang.
- **Teks Opsi Soal:** `text-[17px] font-bold leading-snug` (17px / 1.35)
- **Kode Editor:** `text-[15px] font-mono leading-relaxed` (15px / 1.6)
- **Label / Chip:** `text-sm font-extrabold uppercase tracking-wider` (14px / 1.2)
- **Tab Bar / Counter:** `text-xs font-extrabold` (12px / 1.2)
- **Angka Metrik:** Selalu menggunakan `tabular-nums` untuk mencegah pergeseran layout saat nilai berubah.

---

## 6. Layout, Grid & Responsivitas

- **Filosofi Mobile-First:** Dirancang dan diuji pada viewport dasar **360 × 800 px** tanpa *horizontal scroll* sama sekali (`overflow-x: hidden`).
- **Skalabilitas Desktop:** Pada layar tablet dan desktop, aplikasi tidak melebar secara canggung melainkan terkunci rapi di tengah dengan kolom maksimal **`max-w-[640px]`** dan latar belakang putih yang bersih.
- **Area Sentuh (Touch Target):**
  - Semua tombol, ubin opsi, dan simpul pelajaran memiliki tinggi sentuh minimal **48 px** (melebihi batas minimum WCAG AA 44 px).
  - Jarak antar kontrol interaktif minimal 12 px untuk mencegah salah ketuk.
- **Safe Area Inset:** Padding bawah memperhitungkan bilah navigasi ponsel modern (`pb-[max(1rem,env(safe-area-inset-bottom))]`).

---

## 7. Arsitektur Navigasi & Halaman

### 7.1 Struktur Rute (Hash-Based Routing)
Untuk menjamin deep-link dapat dibuka di lingkungan hosting statis atau Figma Make preview, sistem menggunakan router internal berbasis hash:
- `#/learn`: Peta jalan utama 4 unit belajar.
- `#/lessons/:id`: Halaman pelajaran dinamis (tahap materi → tahap soal → layar hasil).
- `#/dictionary`: Kamus istilah pribadi & glosarium teknis.
- `#/review`: Sesi pengulangan berjarak (*spaced repetition* Leitner).
- `#/dashboard`: Statistik detail, grafik mingguan, dan pencapaian.
- `#/profile`: Profil pembelajar, pengaturan target harian, dan koleksi lencana.

### 7.2 Sticky Top Bar
Header atas berposisi tetap (`sticky top-0 z-20`) dengan efek *backdrop blur*, memuat:
1. Logo ChillCode di sebelah kiri (tinggi 32 px).
2. Indikator **Streak** harian dengan ikon api menyala (`#FF9600`).
3. Indikator total **XP** dengan ikon kilat ungu (`#891BFA`).
4. Perisai **Level** pembelajar berbentuk kotak bersudut tumpul dengan bayangan solid navy (`bg-ink shadow-[0_3px_0_#050A1C]`).

### 7.3 Bottom Tab Bar
Navigasi bawah 5 menu berposisi tetap (`fixed bottom-0 z-30`) dengan indikator tab aktif berbentuk *pill* berlatar `--color-brand-soft` dan teks `--color-brand`:
1. **Belajar** (`House`)
2. **Kamus** (`BookOpen`)
3. **Review** (`Layers`)
4. **Dashboard** (`ChartColumn`)
5. **Profil** (`UserRound`)

---

## 8. Spesifikasi Komponen Inti

### 8.1 Tombol 3D Duolingo (`Button.tsx`)
Tombol menggunakan bayangan drop solid 4 px ke bawah. Saat ditekan (*active state*), elemen bergeser 4 px ke bawah dan bayangan dinolkan, menghasilkan umpan balik fisik yang nyata tanpa mengubah ukuran proporsional tombol:
- `primary`: Ungu brand (`bg-brand shadow-[0_4px_0_var(--color-brand-dark)] text-white`)
- `success`: Hijau kelulusan (`bg-forest shadow-[0_4px_0_var(--color-forest-dark)] text-white`)
- `danger`: Merah peringatan (`bg-cherry shadow-[0_4px_0_var(--color-cherry-dark)] text-white`)
- `secondary`: Putih bergaris dengan teks ungu (`bg-white text-brand border-2 border-line shadow-[0_4px_0_var(--color-line)]`)
- `secondary-danger`: Putih bergaris dengan teks merah untuk aksi destruktif (keluar pelajaran)
- `inverse`: Permukaan putih di atas kartu banner berwarna
- `disabled`: Latar abu-abu `--color-line` tanpa bayangan dan kursor dinonaktifkan (`aria-disabled="true"`)

### 8.2 Simpul Jalur Belajar (`LessonStop` di `LearnPage.tsx`)
- Bentuk: Elips membulat horizontal khas Duolingo (`h-[60px] w-[72px] rounded-[50%]`).
- Status Simpul:
  - **Terkunci (`locked`):** Abu-abu `--color-line` dengan ikon gembok abu-abu, tidak dapat dibuka.
  - **Terbuka / Aktif (`open`):** Berwarna sesuai tema unit dengan ikon bintang putih. Jika merupakan pelajaran aktif saat ini, terdapat cincin konsentris (`shadow-[0_0_0_5px_var(--color-line)]`) dan gelembung melayang `"MULAI"` dengan animasi bobbing vertikal lembut.
  - **Lulus (`passed`):** Berwarna tema unit dengan ikon centang tebal (`Check`, stroke 4px).
- **Tata Letak Zig-Zag:** Simpul diatur berselang-seling secara horizontal dengan *offset* ±56 px dari sumbu tengah, menciptakan alur petualangan visual.
- **Kartu Popover:** Diketuk dari simpul, memuat nomor urut pelajaran dalam unit, judul materi, akurasi terbaik atau estimasi waktu, serta tombol aksi cepat untuk memulai/mengulang.

### 8.3 Kartu Ringkasan Progres (`SummaryCard`)
Terletak di bagian teratas halaman `/learn`:
- Sambutan personal kepada pembelajar dengan maskot melambai.
- Meteran target harian (misal `1/2 pelajaran`).
- Meteran progres level (misal `45/100 XP ke Level 4`).
- Tombol aksi utama `"Lanjutkan: [Judul Pelajaran]"` untuk langsung masuk ke materi berikutnya dengan satu ketukan.

### 8.4 Lembar Istilah Kunci (`TermSheet.tsx`)
Menggunakan elemen bawaan `<dialog>` dengan backdrop gelap:
- Menampilkan kata istilah bahasa Inggris, arti ringkas dalam bahasa Indonesia, definisi kontekstual dalam kalimat penuh bahasa Inggris, dan contoh sintaks kode.
- Menampilkan penanda status apakah istilah sudah tersimpan di kamus pribadi atau baru akan ditambahkan setelah pelajaran lulus.
- Mendukung penutupan via tombol Escape, klik area backdrop, atau tombol tutup.

---

## 9. Alur Halaman Pelajaran (`/lessons/{lesson}`)

Halaman pelajaran dibagi menjadi 3 tahapan berurutan (*state machine*):

```
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│  Tahap Materi   │ ───>  │   Tahap Soal    │ ───>  │   Layar Hasil   │
│ (MaterialStage) │       │   (QuizStage)   │       │  (ResultStage)  │
└─────────────────┘       └─────────────────┘       └─────────────────┘
                                   │  ▲
                                   └──┘ (Soal salah diulang 1x)
```

### 9.1 Tahap 1: Materi Pembelajaran
1. **Header:** Tombol keluar `X`, breadcrumb unit dan nomor pelajaran, serta estimasi waktu membaca (`±2 menit`).
2. **Konteks Maskot:** Maskot berpikir dengan balon teks petunjuk sesuai tingkat terjemahan unit.
3. **Judul & Tag Tingkat Terjemahan:** Badge tingkat terjemahan (`Penuh`, `Sebagian`, atau `Minimal`). Pada tingkat sebagian, terdapat tombol interaktif `"Lihat terjemahan"` / `"Sembunyikan terjemahan"`.
4. **Teks Bacaan (150–300 kata):**
   - Paragraf bahasa Inggris teknis.
   - Istilah kunci bergaris bawah putus-putus ungu yang bisa diketuk untuk membuka kartu definisi.
   - Terjemahan bahasa Indonesia ditampilkan dengan garis aksen ungu di sebelah kiri.
5. **Blok Contoh Kode:** Editor gelap interaktif yang dapat digulir horizontal secara mandiri.
6. **Chip Istilah Kunci:** Deretan tombol istilah di bagian bawah materi.
7. **Bilah Bawah:** Tombol besar `"Mulai latihan"`.

### 9.2 Tahap 2: Tahap Soal Interaktif
1. **Header Kuis:**
   - Tombol keluar `X` (membuka dialog konfirmasi sebelum membatalkan progres sesi).
   - Bilah progres kuis yang bertambah seiring penyelesaian soal.
   - Indikator posisi soal tabular (misal `3/6`).
2. **Badge Tipe Soal:** Menandai tipe soal yang sedang dihadapi dan label khusus `"Soal ulangan"` bila soal tersebut diulang akibat salah di percobaan pertama.
3. **Instruksi & Tombol Terjemahan:** Pertanyaan berbahasa Inggris dengan tombol opsional `"Lihat terjemahan"` (pada unit parsial).
4. **Empat Tipe Soal:**
   - **`multiple_choice`:** 2–4 kartu opsi radio. Opsi yang dipilih diberi outline ungu solid. Mendukung penekanan tombol angka keyboard `1`, `2`, `3`, `4`.
   - **`arrange_code`:** Editor kode dengan slot kosong bergaris putus-putus di atas, dan bank ubin baris kode di bawah. Baris dapat dipindah dengan mengetuk langsung atau menyeret (*drag & drop*). Baris di dalam editor dapat diketuk kembali untuk dipulangkan ke bank.
   - **`fill_blank`:** Input teks monospace berada langsung di baris kode menggantikan placeholder `___`, dengan lebar adaptif sesuai panjang ketikan.
   - **`find_bug`:** Setiap baris kode di dalam editor menjadi opsi radio yang dapat dipilih. Baris yang dipilih ditandai dengan ikon serangga (*bug*).
5. **Umpan Balik Instan:**
   - Menekan tombol `"Periksa"` memvalidasi jawaban seketika (< 1 detik).
   - Jika jawaban **Benar**: Bilah bawah berubah hijau lembut, muncul ikon centang putih, pesan `"Benar!"`, penjelasan dalam bahasa Inggris & Indonesia, dan tombol `"Lanjut"` hijau.
   - Jika jawaban **Salah**: Bilah bawah berubah merah lembut, muncul ikon silang, pesan `"Belum tepat"`, perbaikan jawaban yang benar, penjelasan materi, dan pemberitahuan bahwa soal akan diulang di akhir sesi.
6. **Mekanisme Pengulangan:** Soal yang salah dijawab pada percobaan pertama otomatis dimasukkan kembali ke antrean kuis di posisi paling akhir, memastikan siswa memahami materi sebelum menyelesaikan sesi.

### 9.3 Tahap 3: Layar Hasil & Kelulusan
- **Ambang Kelulusan:** Akurasi percobaan pertama minimal **70%**.
- **Visual Utama:** Maskot kucing ninja dengan ekspresi gembira (`happy`) jika lulus, atau berpikir (`think`) jika belum mencapai 70%.
- **Ubin Statistik Tiga Kolom:**
  1. **XP Didapat:** Nilai perolehan XP sesi dengan ikon kilat emas.
  2. **Akurasi:** Persentase ketepatan jawaban (hijau jika lulus, merah jika belum lulus).
  3. **Rasio Mandiri / Benar:** Menampilkan rasio soal yang diselesaikan tanpa membuka tombol terjemahan (pada Unit 2–4) atau jumlah soal benar (pada Unit 1).
- **Pembaruan Gamifikasi:**
  - Status pencapaian target harian dan penambahan streak berturut-turut.
  - Kartu notifikasi naik level (*Level Up*) jika XP melampaui batas ratusan berikutnya.
  - Daftar istilah baru yang berhasil dibuka dan masuk ke kamus pribadi.
  - Kartu lencana baru (*New Badge*) jika syarat lencana terpenuhi di sesi tersebut.
- **Aksi Lanjutan:**
  - Jika Lulus: Tombol sekunder `"Ulangi"` (+5 XP) dan tombol primer `"Pelajaran berikutnya"`.
  - Jika Belum Lulus: Tombol sekunder `"Kembali ke peta"` dan tombol primer `"Ulangi pelajaran"`.

---

## 10. Model Terjemahan Bertingkat (*Tiered Scaffolding*)

Tingkat bantuan terjemahan dirancang menyusut secara bertahap seiring bertambahnya unit belajar:

```
Unit 1 (Dasar)        Unit 2 & 3 (Logika & Loop)        Unit 4 (Fungsi)
┌─────────────────┐   ┌─────────────────────────┐   ┌─────────────────────────┐
│ Terjemahan      │   │ Terjemahan Sebagian     │   │ Terjemahan Minimal      │
│ Penuh           │   │ (Tombol Buka Manual)    │   │ (Hanya Popover Istilah) │
│ En + Id tampil  │   │ En tampil default,      │   │ Teks murni English,     │
│ bersamaan       │   │ tombol "Lihat terjemah" │   │ hanya istilah teknis    │
└─────────────────┘   └─────────────────────────┘   └─────────────────────────┘
```

1. **Unit 1 — Terjemahan Penuh (`full`):** Teks bahasa Inggris dan terjemahan bahasa Indonesia ditampilkan berdampingan di bawah setiap paragraf dan soal.
2. **Unit 2 & 3 — Terjemahan Sebagian (`partial`):** Teks bahasa Inggris tampil sebagai standar. Pembelajar dapat menekan tombol `"Lihat terjemahan"` jika mengalami kesulitan. Rasio soal yang dijawab tanpa menekan tombol ini dicatat dalam metrik kemandirian.
3. **Unit 4 — Terjemahan Minimal (`minimal`):** Seluruh materi dan instruksi soal disajikan dalam bahasa Inggris penuh. Bantuan hanya tersedia melalui kartu definisi saat istilah teknis bergaris bawah diketuk.

---

## 11. Aturan Sistem Gamifikasi

Aturan gamifikasi diterapkan secara deterministik di `src/lib/progress.ts`:

### 11.1 Perhitungan XP
- **Kelulusan Pertama Kali:** `20 XP + (jumlah jawaban benar × 2 XP)`
- **Bonus Sempurna (*Perfect Run*):** Tambahan `+10 XP` jika akurasi percobaan pertama mencapai 100%.
- **Mengulang Pelajaran yang Sudah Lulus:** `+5 XP` tetap.
- **Sesi Tidak Lulus (< 70%):** `0 XP`.
- **Sesi Review Selesai:** `+10 XP`.

### 11.2 Formula Level
$$\text{Level} = \left\lfloor \frac{\text{XP}}{100} \right\rfloor + 1$$
Setiap kelipatan 100 XP menaikkan level pengguna sebanyak 1 tingkat. Progres bar level di beranda menghitung sisa XP terhadap pembagi 100 (`xp % 100`).

### 11.3 Target Harian & Streak
- Target harian default: 2 pelajaran lulus per hari (dapat disetel 1–5).
- Target tercapai saat jumlah pelajaran unik yang lulus pada hari kalender tersebut mencapai batas target.
- Zona waktu patokan: **`Asia/Jakarta` (WIB)**.
- Streak bertambah +1 jika target tercapai pada hari yang berurutan. Jika terlewat satu hari tanpa mencapai target, streak kembali ke 0 (tidak ada sistem *streak freeze*).

### 11.4 Delapan Lencana Pencapaian (*Badges*)
1. `hello-world`: Lulus pelajaran pertama.
2. `perfect-run`: Mencapai akurasi 100% pada satu pelajaran.
3. `on-fire`: Menjaga streak belajar selama 3 hari berturut-turut.
4. `week-warrior`: Menjaga streak belajar selama 7 hari berturut-turut.
5. `unit-clear`: Menyelesaikan seluruh 3 pelajaran dalam 1 unit.
6. `pythonista`: Menyelesaikan seluruh 12 pelajaran (4 unit lengkap).
7. `word-collector`: Mengumpulkan minimal 20 istilah teknis di kamus pribadi.
8. `xp-500`: Mengumpulkan total akumulasi minimal 500 XP.

---

## 12. Aksesibilitas (A11y) & Performa

### 12.1 Standar Aksesibilitas
- **Elemen Semantik Asli:** Mengutamakan `<button>`, `<a>`, `<dialog>`, `<fieldset>`, dan `<legend>` alih-alih elemen generik `<div>` dengan penanganan klik.
- **Status Non-Warna Tunggal:** Keberhasilan dan kesalahan tidak pernah dikomunikasikan lewat warna saja; selalu disertai teks penjelas (`Benar!` / `Belum tepat`) serta ikon grafis penanda (`Check` tebal / `X`).
- **Pembaca Layar (*Screen Readers*):** Menggunakan kelas visual tersembunyi (`sr-only`) untuk label yang memerlukan kejelasan konteks tambahan, seperti status simpul jalan (`"Hello, print(), Lulus · 83%"`).
- **Navigasi Keyboard:**
  - Urutan tab logis dari atas ke bawah.
  - Tombol Escape otomatis menutup lembar dialog istilah, popover pelajaran, dan konfirmasi keluar.
  - Shortcut angka `1`–`4` untuk memilih opsi pilihan ganda secara cepat.
  - Tombol Enter memicu tombol `"Periksa"` dan setelah diperiksa fokus otomatis berpindah ke tombol `"Lanjut"`.
- **Indikator Fokus:** Cincin fokus biru berukuran 3 px (`outline: 3px solid var(--color-focus); outline-offset: 2px`) yang terlihat tajam di keyboard navigation dan mendukung mode kontras tinggi sistem.
- **Dukungan Gerakan Berkurang (*Prefers-Reduced-Motion*):** Animasi bobbing melayang dan transisi lembar dibungkus dalam media query `motion-safe:` sehingga otomatis mati bagi pengguna yang sensitif terhadap gerakan.

### 12.2 Performa Web
- **Ukuran Bundle:** ~92 kB gzipped untuk seluruh kode aplikasi dan CSS produksi.
- **Beban Gambar:** Nol gambar bitmap besar; seluruh ilustrasi karakter, ikon unit, dan elemen jalan digambar dengan SVG kode ringan, memastikan waktu muat < 1 detik bahkan pada jaringan 3G/4G hemat kuota.
