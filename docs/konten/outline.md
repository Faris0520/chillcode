# Outline kurikulum ChillCode

Draf issue [#9](https://github.com/Faris0520/chillcode/issues/9). Satu jalur Python dasar: 4 unit × 3 pelajaran. Target MVP sekitar 8 soal per pelajaran (sekitar 96 soal) dan sekitar 40 istilah.

Judul unit di bawah sama dengan `UnitSeeder`. Judul pelajaran memakai bahasa Inggris karena kolom `lessons.title` tidak punya terjemahan. Tingkat bantuan mengikuti `units.translation_level` (issue #15).

Aturan menulis ada di [template.md](template.md). Draf dua belas pelajaran ada di `unit-1/` sampai `unit-4/`. Semuanya belum dimasukkan ke panel admin.

## Tingkat terjemahan

| Unit | `translation_level` | Yang ditulis di draf | Yang diisi di panel admin |
|---|---|---|---|
| 1 | `full` | Materi, soal, dan penjelasan punya terjemahan Indonesia | Semua field terjemahan diisi |
| 2–3 | `partial` | Sama seperti Unit 1 | Field terjemahan diisi; aplikasi menyembunyikannya di balik tombol "Lihat terjemahan" |
| 4 | `minimal` | Teks pelajaran, soal, dan penjelasan hanya bahasa Inggris. Arti Indonesia ada di `terms.meaning` | `content_translation`, `question_translation`, dan `explanation_translation` dikosongkan |

## Dua belas pelajaran

| Unit | Posisi | Judul pelajaran | Tujuan belajar | Istilah baru | Draf |
|---|---:|---|---|---|---|
| 1 Pengenalan Python | 1 | Printing a Message | Memanggil `print()` untuk teks dan angka; membedakan string dan angka | `print`, `output`, `string`, `function` | [pelajaran-1.md](unit-1/pelajaran-1.md) |
| 1 | 2 | Writing Comments | Menulis komentar dengan `#`; menjelaskan bahwa komentar tidak dijalankan | `comment`, `hash`, `statement`, `syntax` | [pelajaran-2.md](unit-1/pelajaran-2.md) |
| 1 | 3 | Using Variables | Menyimpan nilai dengan `=`; menampilkan variabel; memakai identifier yang valid | `variable`, `assign`, `value`, `identifier` | [pelajaran-3.md](unit-1/pelajaran-3.md) |
| 2 Tipe Data dan Operator | 1 | Integers and Floats | Membedakan `int` dan `float`; menulis bilangan bulat dan desimal | `integer`, `float`, `type` | [pelajaran-1.md](unit-2/pelajaran-1.md) |
| 2 | 2 | Working with Strings | Menulis string dengan kutip yang berpasangan; menggabungkan dua string dengan `+` | `concatenate`, `character`, `quote` | [pelajaran-2.md](unit-2/pelajaran-2.md) |
| 2 | 3 | Operators | Memakai `+ - * / // %` dan perbandingan `== != < >` | `operator`, `expression`, `comparison` | [pelajaran-3.md](unit-2/pelajaran-3.md) |
| 3 Percabangan dan Perulangan | 1 | if and else | Menulis `if`/`else`, indentasi 4 spasi, dan kondisi | `condition`, `indent`, `boolean` | [pelajaran-1.md](unit-3/pelajaran-1.md) |
| 3 | 2 | for and range | Menulis `for`, memakai `range`, menjelaskan bahwa `range(3)` memberi 0, 1, 2 | `loop`, `iteration`, `range` | [pelajaran-2.md](unit-3/pelajaran-2.md) |
| 3 | 3 | while loops | Menulis `while` yang berhenti; mengubah counter setiap putaran | `while`, `counter`, `increment` | [pelajaran-3.md](unit-3/pelajaran-3.md) |
| 4 Fungsi dan List | 1 | Defining a Function | Menulis `def`, memanggil function, mengindentasi badan function | `define`, `call`, `body` | [pelajaran-1.md](unit-4/pelajaran-1.md) |
| 4 | 2 | Parameters and return | Menambah parameter, mengirim argument, mengembalikan nilai dengan `return` | `parameter`, `argument`, `return` | [pelajaran-2.md](unit-4/pelajaran-2.md) |
| 4 | 3 | Lists | Membuat list, membaca item dengan index mulai 0, menambah item dengan `append` | `list`, `index`, `element` | [pelajaran-3.md](unit-4/pelajaran-3.md) |

`string` (Unit 1 Pelajaran 1) ditautkan lagi ke Unit 2 Pelajaran 2, bukan dibuat ulang. `function` ditautkan lagi ke Unit 4 Pelajaran 1. `value` ditautkan lagi ke Unit 4 Pelajaran 2. Kolom `terms.term` unik.

Itu 12 istilah Unit 1 ditambah 27 istilah baru di Unit 2–4, yaitu 39 istilah. Satu istilah cadangan bisa ditambah saat penulisan Unit 2–4 bila sebuah pelajaran butuh kata keempat. Jangan melewati sekitar 40 tanpa alasan.

## Unit 1 — Pengenalan Python

`translation_level`: `full`. Deskripsi di seeder saat ini: "Program pertama, print, dan variabel." Saat draf ini dimasukkan, perbarui deskripsi menjadi "Program pertama: print, komentar, dan variabel."

Pelajaran dibuka berurutan. Pelajaran 1 tidak memakai istilah pelajaran 2 atau 3 di soal. Pelajaran 2 boleh memakai `print`. Pelajaran 3 boleh memakai `print` dan komentar hanya sebagai selingan, bukan sebagai inti soal.

### Pelajaran 1 — Printing a Message

- Memanggil `print()` agar teks atau angka muncul di layar.
- Membedakan string (ada kutip) dan angka (tanpa kutip).
- Menyebut hasil yang tampil sebagai output, urut dari atas ke bawah.

### Pelajaran 2 — Writing Comments

- Menulis komentar satu baris yang diawali `#`.
- Menjelaskan bahwa Python melewati komentar dan tidak menampilkannya.
- Membedakan komentar, string, dan statement yang benar-benar dijalankan.

### Pelajaran 3 — Using Variables

- Menyimpan string atau angka di variabel dengan `=`.
- Menampilkan nilai variabel dengan `print(nama)` tanpa kutip.
- Menulis identifier dari huruf, angka, dan garis bawah; nama peka huruf besar-kecil.

## Unit 2 — Tipe Data dan Operator

`translation_level`: `partial`. Deskripsi seeder: "Angka, teks, dan operator dasar."

Belum ada `input()`. Semua contoh selesai sendiri. `True` dan `False` boleh muncul sebagai output perbandingan; istilah `boolean` baru diperkenalkan di Unit 3.

### Pelajaran 1 — Integers and Floats

- Menulis integer seperti `3` dan float seperti `3.14`.
- Menjelaskan bahwa `type` adalah macam nilai, yaitu `int` atau `float` di pelajaran ini.
- Memakai nilai itu di `print()`.

Jangan ajarkan `type()` bila contohnya membuat pelajaran lebih panjang dari 5–10 menit. Cukup bedakan penulisan kedua angka.

### Pelajaran 2 — Working with Strings

- Menulis string dengan kutip ganda atau kutip tunggal yang berpasangan.
- Menggabungkan dua string dengan `+`.
- Membedakan string `"3"` dan integer `3`. Istilah `string` dipakai ulang dari Unit 1.

### Pelajaran 3 — Operators

- Menghitung dengan `+`, `-`, `*`, dan `/`.
- Memakai `//` untuk hasil bagi bulat dan `%` untuk sisa.
- Membandingkan dua nilai dengan `==`, `!=`, `<`, dan `>`.

## Unit 3 — Percabangan dan Perulangan

`translation_level`: `partial`. Deskripsi seeder: "if, for, dan while."

Indentasi contoh dan soal `arrange_code` memakai 4 spasi. Hanya satu urutan baris yang benar.

### Pelajaran 1 — if and else

- Menulis `if` dengan kondisi, lalu badan yang menjorok 4 spasi.
- Menulis `else` untuk kasus sebaliknya.
- Menjelaskan bahwa kondisi benar atau salah adalah boolean.

### Pelajaran 2 — for and range

- Menulis `for` yang mengulang statement.
- Memakai `range(n)` untuk mengulang n kali.
- Menjelaskan bahwa `range(3)` menghasilkan 0, lalu 1, lalu 2.

### Pelajaran 3 — while loops

- Menulis `while` dengan kondisi.
- Mengubah counter setiap putaran agar loop berhenti.
- Menjelaskan loop yang tidak pernah berhenti, tanpa menjalankan contoh yang benar-benar tak hingga.

## Unit 4 — Fungsi dan List

`translation_level`: `minimal`. Deskripsi seeder: "def, parameter, dan list."

Jangan mengisi field terjemahan di admin. Bantuan bahasa hanya lewat istilah yang ditautkan ke pelajaran.

### Pelajaran 1 — Defining a Function

- Mendefinisikan function dengan `def` dan memanggilnya.
- Mengindentasi badan function 4 spasi.
- Istilah `function` dipakai ulang dari Unit 1.

### Pelajaran 2 — Parameters and return

- Menambah satu parameter dan mengirim argument saat memanggil.
- Mengembalikan nilai dengan `return`.
- Istilah `value` dipakai ulang dari Unit 1.

### Pelajaran 3 — Lists

- Membuat list dengan kurung siku.
- Membaca satu element lewat index. Index pertama adalah 0.
- Menambah element di akhir dengan `append`.

## Di luar draf ini

- Memasukkan draf ke database lewat panel admin, setelah peninjauan pull request: issue #7 dan #8.
- `SampleContentSeeder` hanya contoh pengembangan (pelajaran "if and else" dan "Data Types" di Unit 1). Seeder itu bukan kurikulum ini.

Draf ini sudah memuat 12 pelajaran dan 96 soal. Peninjauan orang lain masih diperlukan sebelum admin menyalinnya.

## Peninjauan sebelum admin

- [ ] Outline empat unit dan dua belas pelajaran disetujui.
- [ ] [template.md](template.md) dipakai sebagai format penulisan.
- [ ] Dua belas draf dicek orang lain: kode jalan, kunci benar, bahasa Inggris setaraf pemula. Unit 4 tidak punya terjemahan penuh.
- [ ] Setelah lolos, admin menyalin draf lewat panel. Jangan menyalin kunci jawaban ke materi yang dilihat learner.

Pengecekan lokal ini hanya mesin, bukan peninjauan orang lain: contoh kode, urutan benar `arrange_code`, dan program `find_bug` pada dua belas pelajaran (gagal, lalu berhasil setelah baris yang salah diperbaiki) sudah dijalankan dengan Python 3.
