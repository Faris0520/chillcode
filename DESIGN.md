# ChillCode: Sistem Desain UI/UX

Dokumen ini adalah spesifikasi desain antarmuka, arsitektur visual, dan panduan pengalaman pengguna (UI/UX) untuk **ChillCode**, web app *microlearning* Python untuk pemula berbahasa Indonesia dengan bantuan bahasa Inggris teknis.

**Sumber visual:** prototipe Figma Make di repositori [`Faris0520/UI-Chillcode-Figma`](https://github.com/Faris0520/UI-Chillcode-Figma) (cabang `main`, dipublikasikan 1 Desember 2026 pukul 22.23 WIB). Jika dokumen ini bertentangan dengan implementasi prototipe, prototipe yang diikuti. Token warna dan gerak didefinisikan di `src/index.css` prototipe; aplikasi Laravel mencerminkannya di `resources/css/app.css`. Path komponen yang disebut di bawah merujuk ke prototipe, kecuali dinyatakan lain.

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
| **Peta Belajar** | Jalur zig-zag vertikal dengan simpul elips 3D, gelembung melayang `"MULAI"`, trofi akhir unit, dan kartu popover deskripsi pelajaran. | - |
| **Gaya Tombol** | Tombol tebal (*chunky*) dengan tepi drop 3D solid (`shadow-[0_4px_0_...]`) yang turun ke bawah saat ditekan (`active:translate-y-1 active:shadow-none`). | - |
| **Editor Kode** | - | Editor kode gelap bertema Navy Mimo (`#111A3A`) dengan lampu jendela macOS, nomor baris tabular, *header tab* `main.py`, dan *syntax highlighting* bersih. |
| **Tipe Latihan** | Pilihan ganda dengan *keyboard shortcut* angka (1–N). | Susun baris kode (*arrange code* via drag/tap), isi bagian rumpang (*fill in the blank* langsung di editor), dan cari bug (*find bug* interaktif per baris). |
| **Umpan Balik** | Lembar bawah mengambang hijau (`Benar!`) atau merah (`Belum tepat`) dengan tombol *Lanjut*, penjelasan, serta pengulangan soal salah di akhir sesi. | Pesan instruksi kesalahan spesifik dan kode koreksi yang ditampilkan langsung. |
| **Maskot** | Maskot hadir di peta belajar, materi, autentikasi, profil, dan dialog konfirmasi untuk memotivasi secara kontekstual. | - |

---

## 3. Brand Identity & Maskot

### 3.1 Logo
- **Teks:** Kombinasi navy gelap `#111A3A` pada kata **Chill** dan ungu elektrik `#891BFA` pada kata **Code**.
- **Ikon:** Kucing ninja bertopeng kode `</>` dengan *headphone* bulat dan telinga runcing.
- **Penerapan Header:** Aset logo PNG transparan (`src/assets/chillcode-logo.png` di prototipe) dipasang di *sticky top bar* dengan tinggi tetap `32px` (`h-8 w-auto`, atribut intrinsik 128×32). Di halaman tab, logo adalah tautan kembali ke `/learn`. Di halaman masuk/daftar, logo bersifat dekoratif (bukan tautan).

### 3.2 Maskot: Kucing Ninja ChillCode
Maskot diimplementasikan sebagai komponen vektor murni (`src/components/Mascot.tsx`) tanpa aset bitmap berat, agar tetap tajam di semua densitas layar.

**Fitur Anatomi:**
- Kepala bulat ungu `#891BFA` dengan telinga ninja dan aksen dalam putih.
- *Headphone* putih-ungu melingkar di kedua sisi kepala.
- Bukaan wajah putih dengan poni rambut ungu.
- Topeng dagu bertuliskan simbol kode `</>` berwarna putih tegas.
- Rona pipi `#FF8FC1` (opacity 0,55) pada ekspresi `happy` dan `wave`.
- Empat variasi ekspresi kontekstual:
  1. `happy`: Mata busur tersenyum dengan rona pipi (layar hasil lulus, sambutan masuk).
  2. `cool`: Kacamata hitam navy pekat (kartu profil, unit 2 di peta, kartu demo masuk).
  3. `think`: Alis miring dan mata bulat melirik ke atas (tahap materi, unit 3, konfirmasi keluar/atur ulang, hasil belum lulus).
  4. `wave`: Mata terbuka ceria dengan rona pipi (kartu ringkasan target harian, sambutan daftar, unit 4). Vektor prototipe tidak menggambar tangan; dokumen lama yang menyebut "tangan melambai" tidak diikuti.

### 3.3 Favicon
Favicon berbasis SVG (`public/favicon.svg`) mengadopsi kepala kucing ninja ekspresi `happy` (tanpa rona pipi) agar tetap jelas di tab browser yang kecil.

---

## 4. Sistem Token & Warna

Semua token warna terdaftar di Tailwind CSS v4 prototipe (`src/index.css`) dan dikalibrasi agar memenuhi standar **WCAG AA** (kontras teks minimal 4,5:1 untuk teks normal dan 3,0:1 untuk elemen UI grafis). Aplikasi Laravel menempatkan token yang sama di `resources/css/app.css`.

### 4.1 Palet Inti & Semantik

| Token Tailwind | Nilai Hex | Peran / Penggunaan | Rasio Kontras |
|---|---|---|---|
| `--color-brand` | `#891BFA` | Warna identitas utama, CTA primer, tautan istilah kunci, border terpilih, progress bar latihan | **5,83:1** vs putih |
| `--color-brand-hover` | `#7C12F0` | State hover tombol primer | > 6,5:1 vs putih |
| `--color-brand-dark` | `#6A0FD0` | Bayangan 3D solid tombol primer dan simpul Unit 1 | > 8,1:1 vs putih |
| `--color-brand-light` | `#C99BFF` | Border rumpang kode, outline fokus di editor, aksen garis, border tab aktif | 7,80:1 vs navy editor |
| `--color-brand-soft` | `#F3EAFF` | Latar chip, tab navigasi aktif, ring fokus field, kartu istilah | 5,01:1 vs brand |
| `--color-ink` | `#111A3A` | Teks judul utama, teks angka tebal, badge level | **15,76:1** vs putih |
| `--color-body` | `#3F4562` | Teks isi (*body copy*), paragraf pendamping | **9,38:1** vs putih |
| `--color-muted` | `#5B6180` | Teks sekunder, label pembantu, counter soal | **5,20:1** vs putih |
| `--color-line` | `#E7E5F0` | Garis pembatas, border kartu netral, slot kosong kode | Pembatas struktural |
| `--color-line-strong` | `#D3D0E0` | Bayangan 3D simpul pelajaran terkunci dan lencana terkunci | Pembatas grafis |
| `--color-snow` | `#F7F5FC` | Latar belakang kartu sekunder, hover list, input field default | Latar kontras lembut |

### 4.2 Aksen Warna Unit Belajar

Tiap unit memiliki identitas warna sendiri yang konsisten pada banner, simpul jalan, kartu popover, dan chip materi. Bayangan 3D banner unit memakai drop 4 px; bayangan simpul pelajaran memakai drop 7 px (`shadow-[0_7px_0_...]`), dan mengecil ke 2 px saat ditekan.

| Unit | Token | Latar Banner / Simpul | Bayangan 3D | Teks kontras tinggi | Latar lembut |
|---|---|---|---|---|---|
| **Unit 1: Dasar Python** (`full`) | `violet` | `#891BFA` (`--color-brand`) | `#6A0FD0` | `#891BFA` | `#F3EAFF` |
| **Unit 2: Mengambil keputusan** (`partial`) | `blue` | `#2B6FEA` (`--color-blue`) | `#1D4FB8` (`--color-blue-dark`) | `#0B63C4` (`--color-blue-deep`, 5,05:1) | `#E3EDFF` (`--color-blue-soft`) |
| **Unit 3: Perulangan** (`partial`) | `pink` | `#DB2777` (`--color-pink`) | `#A8175A` (`--color-pink-dark`) | `#B4135F` (`--color-pink-deep`, 5,58:1) | `#FFE6F2` (`--color-pink-soft`) |
| **Unit 4: Fungsi** (`minimal`) | `tangerine` | `#C2410C` (`--color-tangerine`) | `#9A330A` (`--color-tangerine-dark`) | `#C2410C` (5,18:1) | `#FFF1E5` (`--color-tangerine-soft`) |

Deskripsi unit di banner peta (salinan resmi prototipe):
- Unit 1: "Tampilkan teks, simpan nilai, dan kenali tipe data."
- Unit 2: "Bandingkan nilai dan pilih jalur kode dengan if."
- Unit 3: "Ulangi kode dengan for dan while, lalu kelola list."
- Unit 4: "Bungkus kode jadi alat yang bisa dipakai ulang."

Token tambahan unit: `--color-tangerine-bright` `#FF9600` (isi meteran target harian; nilai sama dengan `--color-flame`).

### 4.3 Status Umpan Balik (Feedback Colors)

Warna hijau **hanya** dipakai untuk menyatakan jawaban benar atau kelulusan, dan merah untuk kesalahan:

- **Benar:** Latar panel `#E9FBD8` (`--color-leaf-soft`), border footer `border-leaf/40`, teks header `#1F7A0A` (`--color-forest`, kontras 5,01:1), tombol CTA hijau `#1F7A0A` dengan bayangan `#17600A` (`--color-forest-dark`). Aksen grafis (border opsi benar, label "Bug di sini") memakai `--color-leaf` `#58CC02`. Token leaf tidak dipakai sebagai warna teks isi.
- **Salah (Cherry):** Latar panel `#FFF0F0` (`--color-cherry-soft`), teks header `#C62828` (kontras 5,62:1), tombol CTA merah `#C62828` dengan bayangan `#8F1C1C`. Hover tombol bahaya di prototipe: `#B42323`.
- **Streak / Gamifikasi:** Ikon api `#FF9600` (`--color-flame`), meteran XP emas `#FFC800` (`--color-sun`), tepi 3D emas `#E0A800` (`--color-sun-dark`), teks di atas emas `#5C3B00` (`--color-sun-ink`, kontras 6,49:1 vs emas).
- **Fokus Aksesibilitas:** Outline 3 px tegas `#1D4FB8` (`--color-focus`), `outline-offset: 2px`. Pada `forced-colors: active`, outline memakai `Highlight` sistem.

### 4.4 Editor Kode Gelap (Mimo Surface)

- Latar dasar editor: `#111A3A` (`--color-editor`)
- Latar baris/ubin terangkat: `#1B2550` (`--color-editor-raised`)
- Garis pembatas editor: `#2C3666` (`--color-editor-line`)
- Teks kode default: `#E6E9F5` (`--color-editor-text`, kontras 14,07:1)
- Nomor baris dan komentar: `#9AA3C7` (`--color-editor-muted`, kontras 6,84:1, komentar italic)
- Sintaks kata kunci (`def`, `if`, `return`): `#D6A8FF` (`--color-syn-keyword`)
- Sintaks string (`"Hello"`): `#B8F27C` (`--color-syn-string`)
- Sintaks built-in (`print`, `len`, `range`): `#7CC4FF` (`--color-syn-builtin`)
- Sintaks angka (`42`, `3.5`): `#FFB27A` (`--color-syn-number`)
- Chrome jendela: tiga titik `#FF5F57`, `#FEBC2E`, `#28C840`; judul file monospace di kiri; label `Python` extrabold uppercase di kanan; tinggi header 40 px (`h-10`); sudut `rounded-2xl`; bayangan 3D `shadow-[0_4px_0_#070C22]`.

Warna permukaan yang dipakai di editor interaktif (bukan token `@theme`, tetap harus konsisten):
- Baris *find bug* terpilih: latar `#2B2166`, border `--color-brand-light`.
- Baris bug yang benar (setelah dicek): latar `#1F3A24`, border `--color-leaf`.
- Baris pilihan salah: latar `#46212A`, border `#FF6B6B`, teks status `#FF8A8A`.

### 4.5 Warna lepas token (dipakai di prototipe)

Nilai ini muncul di komponen, belum menjadi token `@theme`. Jangan diganti tanpa alasan:

| Nilai | Pemakaian |
|---|---|
| `#050A1C` | Bayangan 3D perisai level (`shadow-[0_3px_0_#050A1C]`) |
| `#8A8A8A` | Teks tombol *disabled* |
| `#9C98B0` | Ikon simpul terkunci dan trofi unit belum selesai |
| `#A3A1B5` | Ikon lencana terkunci |
| `#FFDCDC` | Ring fokus field yang `aria-invalid` |
| `#070C22` | Bayangan 3D editor dan ubin baris *arrange code* |

Mode gelap: prototipe Figma tidak mendefinisikan tema gelap. Token `.dark` yang sudah ada di `resources/css/app.css` Laravel **perlu konfirmasi** apakah tetap dipertahankan atau diabaikan, karena bukan bagian sumber visual Figma.

---

## 5. Tipografi & Tata Huruf

### 5.1 Hierarki Font
1. **Font UI Utama: Nunito** (`--font-sans`)
   - Karakter: Sans-serif bertipe *rounded* (`ui-rounded` sebagai fallback di prototipe), bersahabat, keterbacaan tinggi pada teks pendek maupun kartu kuis.
   - Bobot yang digunakan: `400` (Regular), `600` (SemiBold), `700` (Bold), `800` (ExtraBold), `900` (Black).
2. **Font Kode: JetBrains Mono** (`--font-mono`)
   - Karakter: Monospace modern dengan keterbacaan simbol kode yang presisi. Bobot: `400`, `500`, `700`.
   - **Aturan Non-Ligatur Krusial:** Fitur ligatur kode dinonaktifkan (`font-variant-ligatures: none; font-feature-settings: 'calt' 0, 'liga' 0;`), termasuk lewat `--font-mono--font-feature-settings` di `@theme`.
   - *Rasional:* Di kursus pemula Python, operator `=` (pemberian nilai), `==` (perbandingan sama dengan), dan `!=` (tidak sama dengan) harus terlihat sebagai dua karakter terpisah agar siswa tidak bingung.

### 5.2 Skala Tipografi
- **Display / Halaman Selesai / Judul auth & profil:** `text-3xl font-black leading-tight` (30px / 1.2)
- **Judul Unit / Materi / sapaan beranda:** `text-2xl font-black leading-snug` atau `leading-tight` (24px)
- **Subjudul / Popover / judul seksi profil:** `text-xl font-black` (20px / 1.3)
- **Paragraf materi bahasa Inggris:** `text-lg font-normal leading-relaxed text-ink` (18px / 1.625), dibatasi maksimal `65ch`.
- **Terjemahan Indonesia di bawah paragraf:** `text-base leading-relaxed text-muted`, dengan garis aksen kiri 4 px (`border-s-4 border-brand-light` pada materi; `border-line` pada terjemahan soal).
- **Teks Opsi Soal:** `text-[17px] font-bold leading-snug` (17px / 1.35); opsi kode memakai `font-mono text-base`.
- **Input field:** `text-[17px] font-bold text-ink`, placeholder `font-semibold text-muted/75`.
- **Kode Editor:** `text-[15px] font-mono leading-relaxed` (15px / 1.6); pratinjau `halo.py` di halaman daftar memakai `text-[14px]`.
- **Label / Chip:** `text-sm font-extrabold uppercase tracking-wider` (14px / 1.2)
- **Tab Bar / Counter / nama lencana:** `text-xs font-extrabold` (12px / 1.2)
- **Angka Metrik:** Selalu menggunakan `tabular-nums` untuk mencegah pergeseran layout saat nilai berubah.

---

## 6. Layout, Grid & Responsivitas

- **Filosofi Mobile-First:** Dirancang dan diuji pada viewport dasar **360 × 800 px** tanpa *horizontal scroll* (`overflow-x: hidden` pada aplikasi Laravel; prototipe menonaktifkan tap highlight dan memakai latar `#fff` pada `html`).
- **Skalabilitas Desktop:** Pada layar tablet dan desktop, kolom aplikasi terkunci di tengah dengan lebar maksimal **`max-w-[640px]`** dan latar belakang putih. Halaman masuk/daftar lebih sempit: **`max-w-[440px]`** untuk formulir, header tetap `max-w-[640px]`.
- **Area Sentuh (Touch Target):**
  - Semua tombol, ubin opsi, dan simpul pelajaran memiliki tinggi sentuh minimal **48 px** (`min-h-12`). Tab bawah memakai `min-h-14` (56 px). Field input `h-14` (56 px).
  - Jarak antar kontrol interaktif minimal 12 px untuk mencegah salah ketuk.
- **Safe Area Inset:** Padding bawah memperhitungkan bilah navigasi ponsel modern (`pb-[max(1rem,env(safe-area-inset-bottom))]` pada footer pelajaran; tab bar memakai `pb-[env(safe-area-inset-bottom)]`).
- **Halaman bertab:** `main` memakai `px-4 pt-5 pb-32` agar konten tidak tertutup tab bar.

---

## 7. Arsitektur Navigasi & Halaman

### 7.1 Struktur Rute

Prototipe Figma Make memakai router hash agar *deep-link* berfungsi di pratinjau statis. Di aplikasi Laravel (Inertia), rute setara tanpa hash (`/learn`, `/login`, dan seterusnya).

- `#/learn` : Peta jalan utama 4 unit belajar.
- `#/lessons/:id` : Halaman pelajaran dinamis (tahap materi → tahap soal → layar hasil).
- `#/dictionary` : Kamus istilah pribadi dan glosarium teknis.
- `#/review` : Sesi pengulangan berjarak (*spaced repetition* Leitner).
- `#/dashboard` : Statistik detail, grafik mingguan, dan pencapaian.
- `#/profile` : Profil pembelajar, pengaturan target harian, koleksi lencana, dan pengaturan akun.
- `#/login` dan `#/register` : Halaman masuk dan daftar. Tanpa top bar statistik dan tanpa tab bar. Rute lain dilindungi: tanpa sesi aktif pengguna dialihkan ke masuk; pengguna yang sudah masuk dialihkan dari halaman auth ke peta belajar.

Judul tab browser mengikuti pola `{Halaman} · ChillCode` (contoh: `Peta belajar · ChillCode`, `Masuk · ChillCode`). Pada pelajaran, bagian depan judul memakai judul pelajaran itu.

### 7.2 Sticky Top Bar

Header atas berposisi tetap (`sticky top-0 z-20`), tinggi **64 px** (`h-16`), `border-b-2 border-line`, latar `bg-white/95 backdrop-blur`. Isinya, dari kiri ke kanan:

1. Logo ChillCode (tinggi 32 px) sebagai tautan ke `/learn`.
2. Indikator **Streak** harian: ikon api terisi `#FF9600` (`text-flame`), angka `font-black text-tangerine tabular-nums`.
3. Indikator total **XP**: ikon kilat terisi emas `#FFC800` (`text-sun`), angka `font-black text-brand tabular-nums`. (Dokumen lama menyebut ikon kilat ungu; prototipe memakai kilat emas.)
4. Perisai **Level** berbentuk kotak `rounded-lg`, tinggi 32 px, `bg-ink` teks putih, bayangan solid `shadow-[0_3px_0_#050A1C]`.

### 7.3 Bottom Tab Bar

Navigasi bawah 5 menu, `fixed bottom-0 z-30`, `border-t-2 border-line`, latar putih, grid 5 kolom. Tab aktif berbentuk ubin bersudut `rounded-xl` dengan `border-2 border-brand-light bg-brand-soft text-brand`; tab nonaktif `text-muted`, `border-transparent`, hover `bg-snow`. Ikon Lucide `size-6`, `strokeWidth={2.25}`, dan *fill* 20% hanya saat aktif.

1. **Belajar** (`House`)
2. **Kamus** (`BookOpen`)
3. **Review** (`Layers`)
4. **Dashboard** (`ChartColumn`)
5. **Profil** (`UserRound`)

### 7.4 Chrome Halaman Auth

Header terpisah (bukan `TopBar`): logo di kiri, tautan teks `font-extrabold text-brand` di kanan ("Daftar" atau "Masuk"). Footer teks "Belum punya akun? Daftar" / "Sudah punya akun? Masuk" dengan tautan ungu bergaris bawah `decoration-brand-light decoration-2`. Konten masuk dengan animasi `motion-safe:animate-pop-in`.

---

## 8. Spesifikasi Komponen Inti

### 8.1 Tombol 3D Duolingo (`Button.tsx`)

Tombol memakai bayangan drop solid 4 px ke bawah. Saat ditekan, wajah tombol bergeser 4 px ke bawah dan bayangan dinolkan. Spesifikasi dasar: `min-h-12`, `rounded-2xl`, `px-5`, `text-base font-extrabold leading-tight`, transisi 100 ms.

- `primary`: Ungu brand (`bg-brand shadow-[0_4px_0_var(--color-brand-dark)] text-white hover:bg-brand-hover`)
- `success`: Hijau kelulusan, hanya untuk lanjut setelah jawaban benar (`bg-forest shadow-[0_4px_0_var(--color-forest-dark)] text-white`)
- `danger`: Merah peringatan (`bg-cherry shadow-[0_4px_0_var(--color-cherry-dark)] text-white`, hover `#B42323`)
- `secondary`: Putih bergaris dengan teks ungu (`bg-white text-brand border-2 border-line shadow-[0_4px_0_var(--color-line)] hover:bg-snow`)
- `secondary-danger`: Putih bergaris dengan teks merah untuk aksi destruktif (keluar pelajaran, keluar akun, atur ulang)
- `inverse`: Permukaan putih di atas kartu banner berwarna, bayangan `shadow-[0_4px_0_oklch(0_0_0/0.22)]`
- `ghost`: Teks brand tanpa border/bayangan, hover `bg-brand-soft` (dipakai "Atur ulang progres" dengan override `text-muted`)
- `disabled`: Latar `--color-line`, teks `#8A8A8A`, tanpa bayangan, `aria-disabled="true"`, kursor dinonaktifkan

### 8.2 Simpul Jalur Belajar (`LessonStop` di `LearnPage.tsx`)

- Bentuk: Elips membulat horizontal (`h-[60px] w-[72px] rounded-[50%]`).
- Status Simpul:
  - **Terkunci (`locked`):** Latar `--color-line`, ikon gembok `#9C98B0`, bayangan 7 px `--color-line-strong`, tidak dapat dibuka.
  - **Terbuka / Aktif (`open`):** Berwarna tema unit, ikon bintang putih terisi, bayangan 7 px warna unit-dark. Jika ini pelajaran aktif saat ini, ada cincin konsentris (`p-2 shadow-[0_0_0_5px_var(--color-line)]`) dan gelembung `"MULAI"` (teks `Mulai` + `uppercase`) dengan animasi `animate-bob`.
  - **Lulus (`passed`):** Berwarna tema unit dengan ikon centang tebal (`Check`, stroke 4 px).
- Di bawah simpul: judul pelajaran (`text-base font-extrabold text-ink`) dan status (`Lulus · {akurasi}%`, `Siap dimulai`, atau `Terkunci`).
- **Tata Letak Zig-Zag:** Offset horizontal ±56 px dari sumbu tengah, arah dibalik tiap unit (unit ganjil mulai ke kanan). Maskot unit (mood sesuai nomor unit) duduk di sisi berlawanan, `w-24`; unit terkunci: maskot `opacity-50 grayscale`.
- **Trofi unit:** Simpul keempat di ujung jalur. Belum selesai: `--color-line` / `#9C98B0`. Selesai: `--color-sun` dengan bayangan `--color-sun-dark`, ikon `Trophy` `text-sun-ink`. Label: "Trofi unit" atau "Unit {n} selesai".
- **Kartu Popover:** Lebar `min(320px, calc(100% - 16px))`, `rounded-2xl`, warna tema unit (atau `bg-snow` jika terkunci). Memuat "Unit {n} · Pelajaran {i} dari {total}", judul, akurasi terbaik atau `{jumlah} soal · ±5 menit`, dan tombol inverse `"Mulai pelajaran · +{XP} XP"` atau `"Ulangi pelajaran · +5 XP"`. XP yang ditawarkan untuk percobaan pertama: `20 + (jumlah soal × 2)`.

### 8.3 Kartu Ringkasan Progres (`SummaryCard`)

Di puncak halaman `/learn`, `rounded-3xl`, bayangan ganda `shadow-[0_0_0_2px_var(--color-line),0_4px_0_2px_var(--color-line)]`:

- Maskot `wave` (`size-20`) dan sapaan "Hai, {nama}!".
- Judul: "Santai 5 menit, yuk lanjut." atau "Target hari ini beres. Mantap!" jika target terpenuhi.
- Meteran target harian (isi `bg-tangerine-bright`) dan meteran level (isi `bg-sun`), keduanya komponen `ProgressBar`.
- Tombol `"Lanjutkan: {Judul Pelajaran}"` selebar penuh.
- Jika semua unit selesai: banner `bg-brand-soft` "Semua unit selesai. Kamu resmi Pythonista!"

### 8.4 Lembar Bawah (`Sheet.tsx`) dan Istilah Kunci (`TermSheet.tsx`)

`Sheet` memakai elemen bawaan `<dialog>` (`showModal`): merangkap fokus, menutup lewat Escape atau klik backdrop, merestore fokus ke pemicu. Backdrop: `oklch(0 0 0 / 0.45)`. Di ponsel: lembar dari bawah, `rounded-t-3xl`, `max-h-[88dvh]`, gagang `h-1.5 w-10 bg-line`. Dari breakpoint `sm`: kartu tengah `rounded-3xl max-w-md`. Animasi buka: `motion-safe:animate-sheet-in`.

`TermSheet` di dalam `Sheet`:
- Label "Istilah kunci", istilah Inggris `text-3xl font-black` (`lang="en"`), arti Indonesia `text-xl font-bold`, definisi Inggris, contoh sebagai `InlineCode`.
- Status kamus: "Sudah ada di kamusmu" (ikon `BookmarkCheck` hijau) atau "Masuk kamusmu setelah pelajaran ini lulus" (ikon `BookmarkPlus` ungu), di kartu `bg-snow`.
- Tombol sekunder "Tutup".

Istilah di prosa materi adalah tombol `font-extrabold text-brand` dengan garis bawah putus-putus `decoration-brand/50 decoration-dotted decoration-2 underline-offset-4` (menjadi solid saat hover).

### 8.5 Field, Password, dan Target Harian (`Field.tsx`)

Komponen formulir halaman auth dan profil:

- **Text/Password field:** Tinggi 56 px, `rounded-2xl border-2 border-line bg-snow`, fokus `border-brand bg-white` plus ring 4 px `--color-brand-soft` (outline native dimatikan). Invalid: `border-cherry bg-cherry-soft` plus ring `#FFDCDC`. Label `text-[15px] font-extrabold text-ink`. Pesan galat `text-sm font-bold text-cherry` dengan ikon `CircleAlert`.
- **Password:** Tombol tampil/sembunyikan 44 px di dalam field, label "Tampilkan password" / "Sembunyikan password".
- **TargetPicker:** Lima ubin radio `min-h-[76px] rounded-2xl` dengan angka 1–5 dan label uppercase `Santai`, `Biasa`, `Serius`, `Rajin`, `Ngebut`. Ubin terpilih: `border-brand bg-brand-soft` dengan bayangan `--color-brand-light`. Teks bantu: "{n} pelajaran sehari, kira-kira {n×5} menit." Default: 2 (Biasa).

### 8.6 Bilah Progres (`ProgressBar.tsx`)

Tinggi 16 px (`h-4`), trek `bg-line rounded-full`. Isi berwarna (default `bg-brand`) dengan garis kilap Duolingo: `h-1 rounded-full bg-white/35` di dekat tepi atas. Lebar minimal 8% jika nilainya > 0 agar kilap tetap kelihatan. Transisi lebar 500 ms. Role `progressbar` dengan `aria-valuenow` / `min` / `max`.

### 8.7 Lencana (`BadgeIcon.tsx`)

Delapan lencana, ikon Lucide di atas tile `rounded-[22px]` ukuran 64 px (detail sheet: 96 px, `rounded-[30px]`), bayangan 4 px sesuai warna unit:

| ID | Nama tampilan | Ikon | Warna |
|---|---|---|---|
| `hello-world` | Hello World | `Terminal` | violet |
| `perfect-run` | Perfect Run | `Crosshair` | blue |
| `on-fire` | On Fire | `Flame` | tangerine |
| `week-warrior` | Week Warrior | `CalendarCheck` | pink |
| `unit-clear` | Unit Clear | `Trophy` | violet |
| `pythonista` | Pythonista | `Crown` | blue |
| `word-collector` | Word Collector | `BookOpen` | pink |
| `xp-500` | XP 500 | `Zap` | tangerine |

Lencana terkunci: latar `--color-line`, ikon `#A3A1B5`, gembok kecil di sudut. Yang belum terbuka menampilkan progres terukur (lihat §14).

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
1. **Header** sticky 64 px: tombol tutup `X` (kembali ke peta, tanpa dialog), breadcrumb `Unit {n} · Pelajaran {i}` berwarna tema unit, judul "Materi", chip `±2 menit`.
2. **Konteks Maskot:** Maskot `think` (`size-20`) dengan balon teks sesuai tingkat terjemahan:
   - `full`: "Teks Inggris dan terjemahannya tampil berdampingan. Ketuk istilah bergaris untuk melihat artinya."
   - `partial`: "Coba baca versi Inggrisnya dulu. Terjemahan ada kalau kamu butuh."
   - `minimal`: "Sekarang full English. Ketuk istilah bergaris kalau ada yang asing."
3. **Judul & Tag Tingkat Terjemahan:** Judul pelajaran dalam bahasa Inggris (`lang="en"`). Badge memakai salinan `Terjemahan penuh` / `Terjemahan sebagian` / `Terjemahan minimal` (bukan kata tunggal "Penuh"). Pada tingkat sebagian, tombol `"Lihat terjemahan"` / `"Sembunyikan terjemahan"`.
4. **Teks Bacaan:** Paragraf Inggris `text-ink`; istilah kunci bergaris bawah putus-putus; terjemahan Indonesia dengan garis aksen `--color-brand-light`.
5. **Blok Contoh Kode:** `EditorFrame` yang dapat digulir horizontal, plus petunjuk "Geser ke samping bila barisnya panjang."
6. **Chip Istilah Kunci:** Tombol `rounded-xl border-2` dengan bayangan 3 px. Pada tingkat `full`, arti Indonesia ditampilkan di samping istilah.
7. **Bilah Bawah:** Tombol besar `"Mulai latihan"`.

### 9.2 Tahap 2: Tahap Soal Interaktif
1. **Header Kuis** (tidak sticky, tanpa border): tombol `X` (membuka dialog keluar), `ProgressBar` brand, counter `{pos}/{total}` tabular.
2. **Badge Tipe Soal** (`bg-brand-soft text-brand`):
   - `multiple_choice`: "Pilih jawaban"
   - `arrange_code`: "Susun kode"
   - `fill_blank`: "Isi yang kosong"
   - `find_bug`: "Cari bug"
   - Soal ulangan: badge `bg-tangerine-soft text-tangerine` "Soal ulangan".
3. **Instruksi & Tombol Terjemahan:** Pertanyaan bahasa Inggris `text-2xl font-black`. Tombol `"Lihat terjemahan"` pada unit `partial`.
4. **Empat Tipe Soal:**
   - **`multiple_choice`:** 2–4 kartu `min-h-14 rounded-2xl` dengan nomor 1–N di kotak `size-8`. Terpilih: border/bayangan/teks brand. Setelah dicek, benar memakai leaf (`border-leaf bg-leaf-soft text-forest shadow-[0_4px_0_var(--color-leaf)]`, ikon centang); salah memakai cherry. Opsi lain meredup (`opacity-60`). Shortcut keyboard `1`–`N`.
   - **`arrange_code`:** Editor dengan slot putus-putus `border-editor-line`; bank ubin putih di bawah berlabel "Ketuk atau seret baris ke editor". Baris di editor dapat diketuk untuk dikembalikan. Bank yang sudah dipakai menjadi placeholder `h-12 bg-line`.
   - **`fill_blank`:** Input monospace menggantikan `___` di dalam editor, border putus-putus `--color-brand-light`, lebar adaptif (`ch`), karet `caret-brand-light`. Petunjuk: "Ketik jawabanmu langsung di kotak bergaris."
   - **`find_bug`:** Setiap baris di `EditorFrame` (`bug.py`) adalah opsi radio. Status teks: "Pilihanmu", "Bug di sini", atau "Bukan".
5. **Umpan Balik Instan:**
   - Tombol `"Periksa"` memvalidasi seketika. Jika belum ada jawaban, muncul *nudge* teks, tombol tetap `aria-disabled`.
   - **Benar:** Footer `bg-leaf-soft`, ikon centang di lingkaran putih, `"Benar!"` `text-forest`, penjelasan En/Id, tombol `"Lanjut"` atau `"Lihat hasil"` varian `success`.
   - **Salah:** Footer `bg-cherry-soft`, ikon silang, `"Belum tepat"`, blok "Jawaban yang benar:" (atau "Bug ada di baris {n}. Perbaikannya:" / "Urutan yang benar:"), penjelasan, dan "Soal ini muncul sekali lagi di akhir." Tombol `danger`.
6. **Dialog keluar:** Sheet + maskot `think`, judul "Keluar dari pelajaran?", teks "Jawabanmu di sesi ini belum tersimpan. Kamu bisa mulai lagi kapan saja.", tombol "Lanjut belajar" dan "Keluar pelajaran" (`secondary-danger`).
7. **Pengulangan:** Soal salah pada percobaan pertama dimasukkan ke antrean paling belakang.

### 9.3 Tahap 3: Layar Hasil & Kelulusan
- **Ambang Kelulusan:** Akurasi percobaan pertama minimal **70%**.
- **Visual Utama:** Maskot `happy` jika lulus, `think` jika belum. Judul:
  - Lulus: "Pelajaran selesai!" (`text-brand`)
  - Belum lulus tetapi akurasi ≥ 50%: "Hampir lulus!"
  - Akurasi < 50%: "Belum lulus, coba lagi"
- **Ubin Statistik Tiga Kolom** (`rounded-2xl`, ring 2 px sesuai warna, kepala uppercase, nilai `text-2xl font-black`):
  1. **XP didapat:** kepala `bg-sun text-sun-ink`, nilai `+{XP}` dengan ikon kilat.
  2. **Akurasi:** kepala hijau jika lulus, merah jika belum.
  3. **Benar** (`{benar}/{total}`) pada Unit 1, atau **Tanpa terjemahan** pada Unit 2–4. Kepala `bg-blue`.
- **Pembaruan Gamifikasi:** baris `bg-snow` untuk target/streak dan naik level; kartu istilah baru; kartu lencana baru berlatar `bg-sun/15` dengan ring `--color-sun`.
- **Aksi Lanjutan** di footer sticky, pada `sm` berjajar (primer `flex-[2]`, sekunder `flex-1`, urutan visual primer di kanan):
  - Lulus: `"Ulangi"` dan `"Pelajaran berikutnya"` (atau `"Kembali ke peta"` jika unit terakhir selesai).
  - Belum lulus: `"Kembali ke peta"` dan `"Ulangi pelajaran"`.
- Masuk elemen memakai `animate-pop-in` berjenjang 100 ms.

---

## 10. Model Terjemahan Bertingkat (*Tiered Scaffolding*)

Tingkat bantuan terjemahan menyusut seiring unit:

```
Unit 1 (Dasar)        Unit 2 & 3 (Logika & Loop)        Unit 4 (Fungsi)
┌─────────────────┐   ┌─────────────────────────┐   ┌─────────────────────────┐
│ Terjemahan      │   │ Terjemahan Sebagian     │   │ Terjemahan Minimal      │
│ penuh           │   │ (Tombol Buka Manual)    │   │ (Hanya Popover Istilah) │
│ En + Id tampil  │   │ En tampil default,      │   │ Teks murni English,     │
│ bersamaan       │   │ tombol "Lihat terjemah" │   │ hanya istilah teknis    │
└─────────────────┘   └─────────────────────────┘   └─────────────────────────┘
```

1. **Unit 1: Terjemahan penuh (`full`):** Teks bahasa Inggris dan terjemahan bahasa Indonesia ditampilkan berdampingan di bawah setiap paragraf dan soal.
2. **Unit 2 & 3: Terjemahan sebagian (`partial`):** Teks bahasa Inggris tampil sebagai standar. Pembelajar dapat menekan tombol `"Lihat terjemahan"`. Rasio soal yang dijawab tanpa tombol ini dicatat sebagai metrik kemandirian.
3. **Unit 4: Terjemahan minimal (`minimal`):** Materi dan instruksi soal dalam bahasa Inggris penuh. Bantuan hanya lewat kartu definisi istilah bergaris bawah.

---

## 11. Aturan Sistem Gamifikasi

Aturan gamifikasi di prototipe diterapkan secara deterministik di `src/lib/progress.ts`. Aplikasi Laravel mengikuti rumus yang sama di service layer-nya.

### 11.1 Perhitungan XP
- **Kelulusan Pertama Kali:** `20 XP + (jumlah jawaban benar × 2 XP)`
- **Bonus Sempurna (*Perfect Run*):** Tambahan `+10 XP` jika akurasi percobaan pertama mencapai 100%.
- **Mengulang Pelajaran yang Sudah Lulus:** `+5 XP` tetap.
- **Sesi Tidak Lulus (< 70%):** `0 XP`.
- **Sesi Review Selesai:** `+10 XP`.

### 11.2 Formula Level
$$\text{Level} = \left\lfloor \frac{\text{XP}}{100} \right\rfloor + 1$$
Setiap kelipatan 100 XP menaikkan level sebanyak 1 tingkat. Progres bar level menghitung sisa XP terhadap pembagi 100 (`xp % 100`).

### 11.3 Target Harian & Streak
- Target harian default: 2 pelajaran lulus per hari (dapat disetel 1–5 lewat `TargetPicker`).
- Target tercapai saat jumlah pelajaran unik yang lulus pada hari kalender tersebut mencapai batas target.
- Zona waktu patokan: **`Asia/Jakarta` (WIB)**.
- Streak bertambah +1 jika target tercapai pada hari yang berurutan. Jika terlewat satu hari tanpa mencapai target, streak kembali ke 0 (tidak ada sistem *streak freeze*).

### 11.4 Delapan Lencana Pencapaian (*Badges*)
1. `hello-world` (Hello World): Lulus pelajaran pertama.
2. `perfect-run` (Perfect Run): Mencapai akurasi 100% pada satu pelajaran.
3. `on-fire` (On Fire): Menjaga streak belajar selama 3 hari berturut-turut.
4. `week-warrior` (Week Warrior): Menjaga streak belajar selama 7 hari berturut-turut.
5. `unit-clear` (Unit Clear): Menyelesaikan seluruh 3 pelajaran dalam 1 unit.
6. `pythonista` (Pythonista): Menyelesaikan seluruh 12 pelajaran (4 unit lengkap).
7. `word-collector` (Word Collector): Mengumpulkan minimal 20 istilah teknis di kamus pribadi.
8. `xp-500` (XP 500): Mengumpulkan total akumulasi minimal 500 XP.

---

## 12. Aksesibilitas (A11y) & Performa

### 12.1 Standar Aksesibilitas
- **Elemen Semantik Asli:** Mengutamakan `<button>`, `<a>`, `<dialog>`, `<fieldset>`, dan `<legend>` alih-alih elemen generik `<div>` dengan penanganan klik.
- **Status Non-Warna Tunggal:** Keberhasilan dan kesalahan tidak pernah dikomunikasikan lewat warna saja; selalu disertai teks (`Benar!` / `Belum tepat`) serta ikon (`Check` / `X`), plus teks `sr-only` pada opsi ("jawaban benar", "pilihanmu kurang tepat").
- **Pembaca Layar:** Kelas `sr-only` untuk konteks tambahan, misalnya status simpul (`"Hello, print(), Lulus · 83%"`), streak, XP, dan level di top bar.
- **Navigasi Keyboard:**
  - Urutan tab logis dari atas ke bawah.
  - Tombol Escape menutup lembar dialog istilah, popover pelajaran, sheet profil, dan konfirmasi keluar.
  - Shortcut angka `1`–`N` untuk memilih opsi pilihan ganda (diabaikan jika fokus di `<input>` atau dialog keluar terbuka).
  - Setelah `"Periksa"`, fokus pindah ke tombol `"Lanjut"` / `"Lihat hasil"`.
  - Field invalid: fokus otomatis pindah ke kolom pertama yang `aria-invalid="true"`.
- **Indikator Fokus:** Cincin 3 px `--color-focus` (`outline-offset: 2px`) pada kontrol umum. Field memakai ring 4 px `--color-brand-soft` sebagai ganti outline. Baris *find bug* memakai outline `--color-brand-light` ke dalam.
- **Dukungan Gerakan Berkurang:** Animasi `bob`, `sheet-in`, dan `pop-in` dibungkus `motion-safe:` sehingga mati bagi pengguna yang meminta gerakan berkurang.

### 12.2 Performa Web
Angka berikut diukur pada **prototipe Figma Make**, bukan bundle aplikasi Laravel, dan tidak boleh dikutip sebagai performa produksi tanpa pengukuran ulang:
- **Ukuran Bundle prototipe:** sekitar 92 kB gzipped untuk kode aplikasi dan CSS produksi prototipe.
- **Beban Gambar:** Logo PNG adalah satu-satunya bitmap (sekitar 30 kB). Maskot, favicon, ikon unit, dan simpul jalan adalah SVG. Waktu muat "di bawah 1 detik pada 3G/4G" adalah klaim dokumen desain prototipe, belum diverifikasi ulang di Laravel.

---

## 13. Kamus, Review & Dashboard

### 13.1 Kamus (`#/dictionary`)
- Pencarian *sticky* (istilah, arti, atau definisi) dan tab **Kamus Saya** / **Semua** dengan penghitung.
- Istilah dikelompokkan per unit dengan warna aksen unit. Kartu istilah: istilah Inggris (mono), arti, definisi Inggris, contoh kode di permukaan editor navy, tombol dengar (Web Speech API, `en-US`), dan status Leitner (5 pip `BoxPips` plus jadwal review, atau mahkota "Dikuasai").
- Pip Leitner: lima batang membesar (tinggi 8–16 px, lebar 5 px). Terisi `--color-brand` sesuai kotak saat ini; dikuasai: semua `--color-sun-dark`; kosong: `--color-line-strong`.
- Istilah dari pelajaran lulus tidak bisa dihapus (ikon bookmark terisi). Istilah yang disimpan manual bisa dihapus dengan *toast* "Batalkan".
- Banner "N istilah siap direview" menautkan ke Review.

### 13.2 Review (`#/review`)
- Leitner 5 kotak, interval 1/2/4/7/14 hari. Benar naik satu kotak, salah kembali ke kotak 1 (jatuh tempo besok), benar di kotak 5 = dikuasai. Istilah baru jatuh tempo besok.
- Beranda review: jumlah jatuh tempo, ukuran sesi (maks. 10), estimasi waktu, chip +10 XP, rak Kotak Leitner, dan jadwal 7 hari ke depan.
- Sesi: arah soal bergantian (istilah → arti, arti → istilah) memakai `MultipleChoiceInput` dari kuis; footer umpan balik hijau/merah menampilkan perpindahan kotak. Shortcut angka 1–4.
- Ringkasan: XP, jumlah benar, kartu naik kotak, dan daftar perpindahan per istilah. Review tidak dihitung untuk target harian.

### 13.3 Dashboard (`#/dashboard`)
- Kartu hari ini: cincin target harian, streak, XP, meteran level, tombol lanjut pelajaran.
- Grafik XP 7 hari (ikon api = target tercapai), ringkasan 4 metrik (pelajaran lulus, % istilah dikuasai, % jawab mandiri tanpa terjemahan di Unit 2–4, rata-rata akurasi terbaik), progres per unit, dan strip lencana.
- Data riwayat disimpan per hari di `progress.history` (XP, pelajaran, review, target).

---

## 14. Halaman Autentikasi & Profil

Spesifikasi di bagian ini adalah **desain visual dan salinan UI** dari prototipe. Penyimpanan akun di `localStorage` plus hash PBKDF2-SHA256 adalah implementasi prototipe Figma Make, bukan kontrak backend Laravel. Aplikasi Laravel memakai autentikasi server, tetapi tata letak, validasi di sisi tampilan, dan teks tombol mengikuti prototipe.

### 14.1 Masuk (`#/login`)
- Maskot `happy` plus balon "Halo lagi! Streak-mu udah nungguin."
- Judul "Masuk", subtitel "Lanjutkan dari pelajaran terakhirmu."
- Field Email dan Password, tombol primer "Masuk" (saat proses: "Memeriksa…").
- Pemisah "atau", lalu kartu demo `rounded-3xl border-2` dengan maskot `cool`, judul "Mau lihat-lihat dulu?", teks "Pakai akun Rani yang sudah lulus 4 pelajaran.", tombol sekunder "Masuk sebagai Rani". **Perlu konfirmasi:** apakah tombol akun demo Rani ikut diaplikasikan di Laravel (prototipe memakai `rani@chillcode.web.id`).

### 14.2 Daftar (`#/register`)
- Maskot `wave` plus balon "Kenalan dulu, yuk. Cuma 30 detik."
- Judul "Bikin akun", subtitel "Progres, streak, dan kamus istilahmu tersimpan di sini."
- Pratinjau editor `halo.py` yang berubah saat nama dan target diketik, plus baris keluaran `Halo, {nama}!`.
- Field: Nama panggilan (pencacah `{n}/24`, merona cherry jika > 24), Email, Password (petunjuk "Minimal 8 karakter" berubah hijau dengan ikon centang jika terpenuhi), TargetPicker, tombol "Buat akun" (saat proses: "Menyiapkan akun…").
- Validasi tampilan: nama 1–24 karakter, format email, password minimal 8 karakter, email unik. Galat muncul di bawah kolom dengan ikon; fokus pindah ke kolom invalid pertama.
- Catatan kaki prototipe "Versi uji coba: akun disimpan di browser ini saja." **tidak** ikut ke Laravel kecuali Faris memintanya.

### 14.3 Profil (`#/profile`)
- Identitas: maskot `cool` di tile `size-24 rounded-3xl bg-brand-soft` dengan inset shadow `--color-brand-light`; perisai level menempel di sudut; nama `text-3xl font-black`; email; "Bergabung {bulan tahun}" (`id-ID`).
- Empat ubin statistik (grid 2×2, border dan bayangan 4 px `--color-line`): streak, total XP, pelajaran lulus `{n}/{12}`, istilah di kamus.
- Meteran level di kartu `bg-snow`, teks sisa "{n} XP lagi ke Level {n+1}", isi `bg-sun`.
- Lencana 4 kolom; ketuk membuka `Sheet` detail (status "Sudah didapat" / "Belum terbuka", deskripsi, progres jika terkunci, tombol "Mantap" atau "Oke, gas!").
- Target harian memakai `TargetPicker` yang sama.
- Daftar akun (`rounded-2xl border-2`): Nama panggilan dan Password bisa "Ubah" lewat sheet; Email hanya tampil. Notifikasi sukses `bg-brand-soft text-brand`.
- Tombol "Keluar" (`secondary-danger`) dan "Atur ulang progres" (`ghost`). Konfirmasi atur ulang: maskot `think`, "Mulai dari nol?", teks bahwa XP, streak, pelajaran, kamus, dan lencana terhapus sedangkan akun tetap ada, tombol "Batal" / "Ya, atur ulang".

---

## 15. Gerak (Motion)

Token animasi di `src/index.css` prototipe:

| Token | Durasi / easing | Perilaku |
|---|---|---|
| `--animate-bob` | 1,8 s `ease-in-out` infinite | Gelembung `"MULAI"` naik-turun 5 px |
| `--animate-sheet-in` | 260 ms `cubic-bezier(0.2, 0, 0, 1)` | Lembar/popover/footer umpan balik masuk dari 12 px di bawah, fade-in |
| `--animate-pop-in` | 420 ms `cubic-bezier(0.2, 0, 0, 1)` | Layar hasil dan halaman auth: fade, geser 12 px, *blur* 4 px di awal |

Tekan tombol dan simpul: transisi `translate` + `box-shadow` 100 ms. Isi `ProgressBar`: 500 ms. Semua dibungkus `motion-safe:` kecuali transisi tekan yang sangat pendek (perlu konfirmasi apakah tekan 100 ms juga harus dimatikan saat `prefers-reduced-motion`; prototipe tidak membungkus transisi tekan).

---

## Perubahan dari versi sebelumnya

Dokumen ini merujuk DESIGN.md di repo `Faris0520/chillcode` cabang `main` (identik dengan salinan lokal 341 baris) sebagai versi sebelumnya, lalu diselaraskan dengan prototipe `UI-Chillcode-Figma`.

| Bagian | Sebelumnya | Sekarang (mengikuti Figma) |
|---|---|---|
| Sumber visual | Tidak merujuk prototipe Figma | Prototipe `UI-Chillcode-Figma` sebagai sumber kebenaran; path token Laravel `resources/css/app.css` dicatat |
| Nama Unit 2 | "Keputusan (if)" | "Mengambil keputusan" |
| Badge tingkat terjemahan | "Penuh" / "Sebagian" / "Minimal" | "Terjemahan penuh" / "Terjemahan sebagian" / "Terjemahan minimal" |
| Ikon XP di top bar | Kilat ungu `#891BFA` | Kilat emas `#FFC800` (`text-sun`); angka tetap `text-brand` |
| Angka streak di top bar | Tidak dirinci | `text-tangerine`, ikon `text-flame` |
| Tinggi top bar | Tidak dirinci (hanya sticky + blur) | `h-16`, `border-b-2 border-line`, `bg-white/95` |
| Tab aktif | Pill `bg-brand-soft` + teks brand | Ubin `rounded-xl border-2 border-brand-light bg-brand-soft`, `min-h-14`, ikon terisi 20% |
| Varian tombol | 6 varian (tanpa `ghost`) | Ditambah `ghost`; ukuran `min-h-12 rounded-2xl text-base font-extrabold`; teks disabled `#8A8A8A`; hover bahaya `#B42323` |
| Bayangan simpul | Terkesan 4 px (seperti tombol) | Drop 7 px (`0_7px_0`), tekan menjadi 2 px |
| Maskot `wave` | "Tangan melambai" | Mata terbuka + rona pipi `#FF8FC1`; tidak ada tangan di SVG |
| Rona pipi | "Merah muda" (tanpa hex) | `#FF8FC1` pada `happy` dan `wave` |
| Token yang didokumentasikan | Palet inti + unit di tabel, tanpa nama token unit/sintaks/leaf/sun-ink | Token lengkap termasuk `--color-blue*`, `--color-pink*`, `--color-tangerine*`, `--color-leaf`, `--color-sun-dark`, `--color-sun-ink`, `--color-editor-text`, `--color-editor-muted`, `--color-syn-*` |
| `--color-leaf` | Tidak disebut sebagai token (hijau teks = forest) | `#58CC02` untuk border/aksen grafis jawaban benar |
| Chrome editor | Tab `main.py` | Ditambah lampu `#FF5F57` `#FEBC2E` `#28C840`, label `Python`, bayangan `#070C22` |
| Progress bar | Tidak dispesifikasi | `h-4` + garis kilap `bg-white/35` |
| Halaman auth | Tidak ada | Masuk, daftar, pratinjau `halo.py`, TargetPicker, **perlu konfirmasi** untuk tombol demo Rani |
| Kamus / Review / Dashboard / Profil | Hanya disebut di daftar rute | Bagian 13–14 merinci tata letak, salinan, Leitner, lencana, dan sheet akun |
| Label tipe soal | Nama teknis (`multiple_choice`, dst.) | Salinan UI: "Pilih jawaban", "Susun kode", "Isi yang kosong", "Cari bug" |
| Layar hasil | Dua cabang (lulus / belum) | Ditambah judul "Hampir lulus!" jika akurasi ≥ 50% tetapi < 70%; ubin "Benar" vs "Tanpa terjemahan" |
| Dialog keluar pelajaran | Disebut ada | Salinan resmi dan dua tombol ("Lanjut belajar" / "Keluar pelajaran") |
| Lebar auth | - | Formulir `max-w-[440px]` |
| Gerak | Hanya disebut bob + `motion-safe` | Token `bob` 1,8 s, `sheet-in` 260 ms, `pop-in` 420 ms |
| Klaim performa 92 kB / < 1 dtk | Disebut sebagai performa aplikasi | Dibatasi sebagai angka prototipe, bukan Laravel |
| Mode gelap | Tidak dibahas (token ada di `app.css` Laravel) | Dinyatakan tidak ada di Figma; **perlu konfirmasi** |

Aturan XP, level, streak, ambang 70%, empat tipe soal, zig-zag ±56 px, viewport 360×800, kolom `max-w-[640px]`, sentuh minimal 48 px, Nunito + JetBrains Mono, dan palet brand/ink (`#891BFA` / `#111A3A`) tidak berubah.
