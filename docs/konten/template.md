# Template penulisan pelajaran

Pakai template ini untuk setiap file `docs/konten/unit-{n}/pelajaran-{n}.md`. Contoh lengkapnya ada di [unit-1/pelajaran-1.md](unit-1/pelajaran-1.md). Bentuk JSON mengikuti issue #4 dan `docs/BSD.md` bagian 6.

Satu pelajaran memuat:

- judul bahasa Inggris yang pendek (tampil di `lessons.title`)
- materi Markdown 150–300 kata, bahasa Inggris sederhana
- terjemahan Indonesia bila tingkat unit `full` atau `partial`
- satu contoh Python 3, paling banyak sekitar 15 baris
- 3–4 istilah
- sekitar 8 soal, minimal satu untuk tiap tipe: `multiple_choice`, `arrange_code`, `fill_blank`, `find_bug`

## Bahasa

Kalimat pendek, waktu sekarang, tanpa idiom. Perkenalkan istilah pada pemakaian pertama, lalu pakai kata itu lagi apa adanya supaya bisa ditandai di materi.

Terlalu sulit: "Invoke the builtin to emit a string literal to stdout."

Cukup: "`print` shows text on the screen."

Terjemahan Indonesia mengikuti arti, bukan urutan kata Inggris. Istilah yang sedang dipelajari tetap ditulis dalam bahasa Inggris (`print`, `string`).

## Field yang disalin ke admin

| Bagian draf | Field admin | Catatan |
|---|---|---|
| Judul | `lessons.title` | Bahasa Inggris. Tidak ada kolom terjemahan judul |
| Materi | `lessons.content` | Markdown. Baris pertama `# Judul`, lalu baris kosong |
| Terjemahan materi | `lessons.content_translation` | Wajib untuk `full` dan `partial`. Kosongkan untuk `minimal` |
| Contoh kode | `lessons.code_example` | Hanya kode, tanpa output |
| Istilah | resource Term, lalu tautkan ke pelajaran | `term` unik, `meaning` bahasa Indonesia, `definition` bahasa Inggris |
| Soal | relation manager soal pada pelajaran | Lihat bentuk JSON di bawah |

Urutan di admin: unit sudah ada dari `UnitSeeder`, buat pelajaran, buat istilah dan tautkan, lalu buat soal dengan `position` 1–8.

Halaman pelajaran saat ini menampilkan sisa `content` sebagai teks biasa dan menghapus heading pertama `# Judul` diikuti baris kosong. Jangan andalkan tabel atau heading tambahan di dalam materi. Program utuh ditaruh di `code_example`, bukan diulang sebagai blok kode di materi.

## Contoh kode

- Python 3, tanpa `import` dan tanpa `input()`.
- Program selesai sendiri. Jangan menulis loop yang tidak berhenti.
- Kutip ganda untuk string di contoh. `arrange_code` yang menerima kutip tunggal harus menyebutnya di soal.
- Indentasi 4 spasi.
- Jalankan sebelum pull request: simpan cuplikan ke file, lalu `python3 file.py`.
- Catat output di draf, di luar field `code_example`.

## Istilah

Tiga atau empat baris. Jangan membuat `term` yang sudah ada; tautkan istilah lama ke pelajaran baru.

| Kolom | Isi |
|---|---|
| `term` | Satu kata bahasa Inggris, paling panjang 100 karakter. Unik di seluruh kamus |
| `slug` | Sama dengan `term` bila satu kata huruf kecil. Panel mengisi slug dari `term` |
| `meaning` | Arti pendek bahasa Indonesia |
| `definition` | Satu kalimat bahasa Inggris |
| `example` | Satu potongan kode atau frasa |

Kata `term` harus muncul sebagai kata utuh di materi Inggris, bukan hanya di tabel istilah.

## Soal

Sekitar delapan soal. Urutan yang dipakai Unit 1: dua `multiple_choice`, dua `fill_blank`, dua `arrange_code`, dua `find_bug`. Soal hanya menguji yang sudah dijelaskan di materi pelajaran itu atau pelajaran sebelumnya.

Teks soal bahasa Inggris. Untuk unit `full` dan `partial`, isi juga `question_translation` dan `explanation_translation`. Untuk `minimal`, kosongkan ketiga field terjemahan.

`question` tampil sebagai satu paragraf. Baris baru di dalam field menjadi spasi. Kalimat harus tetap jelas tanpa mengandalkan pemisahan baris.

### `multiple_choice`

Empat pilihan biasanya. `options` adalah array string. `answer_key` adalah `{"index": n}` mulai dari 0.

Layar menomori pilihan 1, 2, 3, 4. Indeks 0 adalah pilihan pertama. Jangan menulis nomor pilihan di dalam teks opsi.

```json
{
  "type": "multiple_choice",
  "question": "What does print() do?",
  "options": [
    "Reads text from the keyboard",
    "Displays output on the screen",
    "Saves the program to a file",
    "Deletes the text from the screen"
  ],
  "answer_key": { "index": 1 }
}
```

### `fill_blank`

`question` memuat `___` (tiga garis bawah), sekali untuk tiap bagian kosong. `options` adalah `null`. `answer_key` adalah `{"answer": [["variasi1", "variasi2"]]}`: satu array untuk tiap `___`.

Perbandingan peka huruf besar-kecil. Spasi di tepi diabaikan. Semua variasi yang benar harus ditulis, termasuk kutip ganda dan kutip tunggal bila keduanya valid.

Layar saat ini tidak menyisipkan input ke tengah kalimat. Tiap bagian kosong menjadi kotak "Kosong 1", "Kosong 2", sesuai urutan `___`. Satu bagian kosong per soal lebih mudah dibaca. Bila ada dua, urutannya harus disebut di kalimat soal.

```json
{
  "type": "fill_blank",
  "question": "Complete the line so it shows the text Hi.\n___(\"Hi\")",
  "options": null,
  "answer_key": { "answer": [["print"]] }
}
```

### `arrange_code`

`options` adalah baris dalam urutan acak. `answer_key` adalah `{"position": ["baris benar 1", "..."]}`. Kedua daftar berisi string yang sama, hanya urutannya yang berbeda.

Tiap baris harus unik. Layar menandai baris terpakai dengan teks yang sama, jadi dua baris identik bentrok. Simpan `options` dalam urutan yang bukan jawaban: layar saat ini tidak mengacak balok.

Hanya satu urutan yang memenuhi kalimat soal. Bila beberapa urutan sama-sama jalan, kalimat soal harus membuat satu urutan saja yang benar. Spasi di akhir baris tidak dihitung; spasi di awal baris dihitung.

```json
{
  "type": "arrange_code",
  "question": "Arrange the lines so the program prints Hello and then Python.",
  "options": ["print(\"Python\")", "print(\"Hello\")"],
  "answer_key": {
    "position": ["print(\"Hello\")", "print(\"Python\")"]
  }
}
```

### `find_bug`

`options` adalah baris program, ditampilkan mulai nomor 1. `answer_key` adalah `{"line": n}` mulai dari 1. Tepat satu baris yang salah, dan nomor itu ada di daftar.

Baris lain harus valid. Bug harus gagal cepat (`SyntaxError` atau `NameError`), bukan loop tak hingga. Perbaiki baris itu di mesin lokal dan pastikan program lalu jalan.

```json
{
  "type": "find_bug",
  "question": "Which line contains the bug?",
  "options": [
    "print(\"Start\")",
    "print(\"Next\")",
    "Print(\"End\")",
    "print(\"Done\")"
  ],
  "answer_key": { "line": 3 }
}
```

## Kerangka file

~~~~markdown
# Unit N · Pelajaran M — Judul

| Field | Nilai |
|---|---|
| Unit | … (`position` N, `translation_level` …) |
| `title` | … |
| `position` | M |

## Materi (`content`)

```md
# Judul

(150–300 kata)
```

Jumlah kata: …

## Terjemahan materi (`content_translation`)

```md
# Judul

…
```

## Contoh kode (`code_example`)

```python
# kode
```

Output:

```text
…
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|

## Soal

### Soal 1 — multiple_choice

**question** / **question_translation** / **options** / **answer_key** / **explanation** / **explanation_translation**

## Peninjauan silang

- [ ] `python3` menjalankan contoh dan urutan `arrange_code`
- [ ] program `find_bug` gagal, dan benar setelah baris bug diperbaiki
- [ ] kunci cocok dengan format di atas
- [ ] bahasa Inggris dan terjemahan Indonesia diperiksa orang lain
~~~~

## Cek sebelum pull request

- [ ] Materi 150–300 kata, di luar judul.
- [ ] Contoh paling banyak sekitar 15 baris dan sudah dijalankan.
- [ ] 3–4 istilah, dan tiap `term` muncul di materi.
- [ ] Sekitar 8 soal, empat tipe lengkap.
- [ ] `index` mulai 0, `line` mulai 1, jumlah `___` sama dengan jumlah array jawaban.
- [ ] `options` susun kode teracak, barisnya unik, dan sama isinya dengan `position`.
- [ ] Unit `minimal` tidak menyalin terjemahan ke admin.
