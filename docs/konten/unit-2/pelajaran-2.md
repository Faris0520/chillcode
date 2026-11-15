# Unit 2 · Pelajaran 2: Working with Strings

Draf lanjutan issue #9. Tingkat terjemahan unit: `partial`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Tipe Data dan Operator (`position` 2, `translation_level` `partial`) |
| `title` | Working with Strings |
| `position` | 2 |

Tujuan: menulis string dengan quote yang berpasangan, dan menggabungkan dua string dengan `+`. Istilah `string` dipakai ulang dari Unit 1, bukan dibuat baru.

## Materi (`content`)

```md
# Working with Strings

A string is text inside quotes. You already used a string with print. This lesson looks at the text itself.

Each letter, space, or symbol in a string is a character. The string "Hi" has two characters. The string "Hi!" has three characters, because the mark at the end counts too.

A quote marks where the string starts and where it ends. A double quote and a single quote both work. The opening quote and the closing quote must be the same kind. "Hi" is valid. A line that starts with " and ends with ' is an error.

You concatenate strings with +. Concatenate means join them into one string.

    first = "Budi"
    print("Hi, " + first)

The output is Hi, Budi. The space after the comma is a character inside the first string. Without that space, the words would sit against each other.

You can concatenate more than two strings.

    print(first + " " + "Santoso")

The output is Budi Santoso. The middle string is one space.

+ does not turn a number into text. "Age: " + 10 is an error, because one side is a string and the other side is an integer. To show the digits as text, write them as a string: "Age: " + "10".

The example stores a first name and a last name, then concatenates them with a space. Read it before you start the practice.
```

Jumlah kata: 235

## Terjemahan materi (`content_translation`)

```md
# Bekerja dengan String

String adalah teks di dalam tanda kutip. String sudah dipakai bersama print. Pelajaran ini melihat teksnya sendiri.

Setiap huruf, spasi, atau simbol di dalam string adalah character. String "Hi" punya dua character. String "Hi!" punya tiga character, karena tanda di akhir juga dihitung.

Quote menandai awal dan akhir string. Kutip ganda dan kutip tunggal keduanya boleh. Quote pembuka dan quote penutup harus jenis yang sama. "Hi" valid. Baris yang diawali " dan diakhiri ' adalah error.

String digabung dengan +. Gabungan itu disebut concatenate, yaitu menyatukan string menjadi satu string.

    first = "Budi"
    print("Hi, " + first)

Output-nya Hi, Budi. Spasi setelah koma adalah character di dalam string pertama. Tanpa spasi itu, kata-katanya menempel.

Lebih dari dua string bisa di-concatenate.

    print(first + " " + "Santoso")

Output-nya Budi Santoso. String di tengah adalah satu spasi.

+ tidak mengubah angka menjadi teks. "Age: " + 10 adalah error, karena satu sisi string dan sisi lain integer. Untuk menampilkan angka sebagai teks, tulis sebagai string: "Age: " + "10".

Contoh menyimpan nama depan dan nama belakang, lalu meng-concatenate keduanya dengan spasi. Baca contoh itu sebelum latihan dimulai.
```

## Contoh kode (`code_example`)

```python
first = "Budi"
last = "Santoso"
print(first + " " + last)
print("Hi, " + first)
```

Output:

```text
Budi Santoso
Hi, Budi
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| concatenate | concatenate | menggabungkan | To join strings into one string with +. | "Hi, " + name |
| character | character | karakter | One letter, space, or symbol in a string. | "Hi" has two characters |
| quote | quote | tanda kutip | The mark that starts and ends a string. | "Hi" |

Tautkan juga istilah yang sudah ada: `string`. Jangan buat baris `string` baru.

## Soal

### Soal 1: multiple_choice

**question**

```text
What does + do with two strings?
```

**question_translation**

```text
Apa yang + lakukan pada dua string?
```

**options**

```json
[
  "Subtracts one string from the other",
  "Joins them into one string",
  "Turns both strings into integers",
  "Starts a comment"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
+ concatenates strings. "A" + "B" is the string AB.
```

**explanation_translation**

```text
+ meng-concatenate string. "A" + "B" adalah string AB.
```

### Soal 2: multiple_choice

**question**

```text
Which line concatenates two strings?
```

**question_translation**

```text
Baris mana yang meng-concatenate dua string?
```

**options**

```json
[
  "print(\"A\" + \"B\")",
  "print(2 + 3)",
  "# A + B",
  "print(\"AB\")"
]
```

**answer_key**

```json
{ "index": 0 }
```

**explanation**

```text
The first line joins "A" and "B" with +. The last line is one string already, so nothing is concatenated.
```

**explanation_translation**

```text
Baris pertama menggabungkan "A" dan "B" dengan +. Baris terakhir sudah satu string, jadi tidak ada yang di-concatenate.
```

### Soal 3: fill_blank

**question**

```text
Complete the line so it stores the string Ana. The blank is the string, including the quote marks.
name = ___
```

**question_translation**

```text
Lengkapi baris agar menyimpan string Ana. Bagian kosong adalah string, termasuk tanda quote.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["\"Ana\"", "'Ana'"]] }
```

**explanation**

```text
Ana is text, so the value needs a quote at each end. "Ana" and 'Ana' are both correct.
```

**explanation_translation**

```text
Ana adalah teks, jadi value-nya butuh quote di kedua ujung. "Ana" dan 'Ana' sama-sama benar.
```

### Soal 4: fill_blank

**question**

```text
Complete the line so it prints Hi, Ana. Ana is stored in the variable name. The blank is that variable, with no quotes.
print("Hi, " + ___)
```

**question_translation**

```text
Lengkapi baris agar menampilkan Hi, Ana. Ana tersimpan di variable name. Bagian kosong adalah variable itu, tanpa quote.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["name"]] }
```

**explanation**

```text
The blank is the variable name, with no quotes. Quotes would print the word name instead of the stored text.
```

**explanation_translation**

```text
Bagian kosong adalah variable name, tanpa quote. Quote akan menampilkan kata name, bukan teks yang tersimpan.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program sets first to Budi, then last to Santoso, then prints them joined with no extra space.
```

**question_translation**

```text
Susun baris agar program mengisi first dengan Budi, lalu last dengan Santoso, lalu menampilkan keduanya tergabung tanpa spasi tambahan.
```

**options**

```json
[
  "print(first + last)",
  "last = \"Santoso\"",
  "first = \"Budi\""
]
```

**answer_key**

```json
{
  "position": ["first = \"Budi\"", "last = \"Santoso\"", "print(first + last)"]
}
```

**explanation**

```text
Both strings are stored first. first + last joins them into BudiSantoso.
```

**explanation_translation**

```text
Kedua string disimpan lebih dulu. first + last menggabungkannya menjadi BudiSantoso.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program sets greeting, then name, then prints them concatenated.
```

**question_translation**

```text
Susun baris agar program mengisi greeting, lalu name, lalu menampilkan keduanya yang sudah di-concatenate.
```

**options**

```json
[
  "print(greeting + name)",
  "name = \"Ana\"",
  "greeting = \"Hi, \""
]
```

**answer_key**

```json
{
  "position": ["greeting = \"Hi, \"", "name = \"Ana\"", "print(greeting + name)"]
}
```

**explanation**

```text
greeting already includes the space. Joining it with name prints Hi, Ana.
```

**explanation_translation**

```text
greeting sudah berisi spasi. Menggabungkannya dengan name menampilkan Hi, Ana.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this age program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program usia ini?
```

**options**

```json
[
  "name = \"Budi\"",
  "print(\"Hello\")",
  "print(\"Age: \" + 10)",
  "print(\"Done\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 concatenates a string and an integer. + cannot join those two types.
```

**explanation_translation**

```text
Baris 3 meng-concatenate string dan integer. + tidak bisa menggabungkan dua type itu.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this greeting?
```

**question_translation**

```text
Baris mana yang berisi bug pada sapaan ini?
```

**options**

```json
[
  "print(\"Hello\")",
  "print(\"Hi')",
  "print(\"Done\")"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 starts with a double quote and ends with a single quote. The quote marks do not match.
```

**explanation_translation**

```text
Baris 2 diawali kutip ganda dan diakhiri kutip tunggal. Tanda quote-nya tidak berpasangan.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
