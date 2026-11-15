# Unit 2 · Pelajaran 3: Operators

Draf lanjutan issue #9. Tingkat terjemahan unit: `partial`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Tipe Data dan Operator (`position` 2, `translation_level` `partial`) |
| `title` | Operators |
| `position` | 3 |

Tujuan: memakai `+ - * / // %` dan perbandingan `== != < >`. `True` dan `False` boleh muncul. Istilah `boolean` baru dipakai di Unit 3.

## Materi (`content`)

```md
# Operators

An operator is a symbol that works on values. + adds. - subtracts. * multiplies. An expression is the piece of code that uses an operator and gives a value. 2 + 3 is an expression. Its value is 5.

/ divides and gives a float. 5 / 2 is 2.5, not 2. // divides and keeps the whole number only. 5 // 2 is 2. The leftover part is dropped. % gives the remainder, the part left over after whole division. 5 % 2 is 1, because 2 goes into 5 twice and 1 is left.

A comparison compares two values. == asks if they are the same. != asks if they are not the same. < asks if the left value is smaller. > asks if the left value is larger. One = stores a value. Two = signs compare values. Do not swap them.

    print(5 > 2)

The output is True. 5 > 2 is a comparison, and the answer is True. If the comparison is not true, Python shows False. print(2 > 5) shows False.

The example prints a sum, a float division, a whole division, a remainder, and one comparison. Read each operator before you start the practice.
```

Jumlah kata: 203

## Terjemahan materi (`content_translation`)

```md
# Operator

Operator adalah simbol yang bekerja pada nilai. + menjumlahkan. - mengurangi. * mengalikan. Expression adalah potongan kode yang memakai operator dan menghasilkan nilai. 2 + 3 adalah expression. Nilainya 5.

/ membagi dan menghasilkan float. 5 / 2 adalah 2.5, bukan 2. // membagi dan menyisakan bilangan bulat saja. 5 // 2 adalah 2. Bagian pecahan dibuang. % memberi sisa, yaitu bagian yang tersisa setelah pembagian bulat. 5 % 2 adalah 1, karena 2 muat dua kali di dalam 5 dan sisanya 1.

Comparison membandingkan dua nilai. == bertanya apakah keduanya sama. != bertanya apakah keduanya tidak sama. < bertanya apakah nilai kiri lebih kecil. > bertanya apakah nilai kiri lebih besar. Satu tanda = menyimpan nilai. Dua tanda = membandingkan nilai. Jangan ditukar.

    print(5 > 2)

Output-nya True. 5 > 2 adalah comparison, dan jawabannya True. Bila comparison tidak benar, Python menampilkan False. print(2 > 5) menampilkan False.

Contoh menampilkan jumlah, pembagian float, pembagian bulat, sisa, dan satu comparison. Baca tiap operator sebelum latihan dimulai.
```

## Contoh kode (`code_example`)

```python
print(5 + 2)
print(5 / 2)
print(5 // 2)
print(5 % 2)
print(5 > 2)
```

Output:

```text
7
2.5
2
1
True
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| operator | operator | operator | A symbol that works on values, such as + or ==. | 2 + 3 |
| expression | expression | ekspresi | Code that uses an operator and gives a value. | 2 + 3 |
| comparison | comparison | perbandingan | An expression that gives True or False. | 5 > 2 |

## Soal

### Soal 1: multiple_choice

**question**

```text
What is 5 // 2?
```

**question_translation**

```text
Berapa hasil 5 // 2?
```

**options**

```json
[
  "2.5",
  "2",
  "1",
  "3"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
// keeps the whole number only. 2 goes into 5 twice, so the result is 2.
```

**explanation_translation**

```text
// menyisakan bilangan bulat saja. 2 muat dua kali di dalam 5, jadi hasilnya 2.
```

### Soal 2: multiple_choice

**question**

```text
What is 5 % 2?
```

**question_translation**

```text
Berapa hasil 5 % 2?
```

**options**

```json
[
  "2.5",
  "2",
  "1",
  "0"
]
```

**answer_key**

```json
{ "index": 2 }
```

**explanation**

```text
% gives the remainder. After 5 // 2, the leftover is 1.
```

**explanation_translation**

```text
% memberi sisa. Setelah 5 // 2, sisanya 1.
```

### Soal 3: fill_blank

**question**

```text
Type only the operator that gives the remainder of 8 and 3.
print(8 ___ 3)
```

**question_translation**

```text
Ketik hanya operator yang memberi sisa dari 8 dan 3.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["%"]] }
```

**explanation**

```text
% is the remainder operator. 8 % 3 is 2.
```

**explanation_translation**

```text
% adalah operator sisa. 8 % 3 adalah 2.
```

### Soal 4: fill_blank

**question**

```text
Type only the operator that checks whether 4 and 4 are the same value.
print(4 ___ 4)
```

**question_translation**

```text
Ketik hanya operator yang memeriksa apakah 4 dan 4 bernilai sama.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["=="]] }
```

**explanation**

```text
== compares two values. One = would store a value, and that is not valid here.
```

**explanation_translation**

```text
== membandingkan dua nilai. Satu tanda = menyimpan nilai, dan itu tidak valid di sini.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program prints the whole division of 5 by 2, then the remainder.
```

**question_translation**

```text
Susun baris agar program menampilkan pembagian bulat 5 dibagi 2, lalu sisanya.
```

**options**

```json
[
  "print(5 % 2)",
  "print(5 // 2)"
]
```

**answer_key**

```json
{
  "position": ["print(5 // 2)", "print(5 % 2)"]
}
```

**explanation**

```text
5 // 2 prints 2. 5 % 2 prints 1 on the next line.
```

**explanation_translation**

```text
5 // 2 menampilkan 2. 5 % 2 menampilkan 1 di baris berikutnya.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program sets a to 5, then b to 2, then prints whether a is larger than b.
```

**question_translation**

```text
Susun baris agar program mengisi a dengan 5, lalu b dengan 2, lalu menampilkan apakah a lebih besar dari b.
```

**options**

```json
[
  "print(a > b)",
  "b = 2",
  "a = 5"
]
```

**answer_key**

```json
{
  "position": ["a = 5", "b = 2", "print(a > b)"]
}
```

**explanation**

```text
a and b are stored first. The comparison 5 > 2 is True.
```

**explanation_translation**

```text
a dan b disimpan lebih dulu. Comparison 5 > 2 hasilnya True.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this division program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program pembagian ini?
```

**options**

```json
[
  "print(5 + 2)",
  "print(5 / 0)",
  "print(5 // 2)"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 divides by zero. Python stops, because a number cannot be divided by 0.
```

**explanation_translation**

```text
Baris 2 membagi dengan nol. Python berhenti, karena angka tidak bisa dibagi 0.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this comparison program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program perbandingan ini?
```

**options**

```json
[
  "print(3 < 5)",
  "print(5 == )",
  "print(4 != 4)"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 has == but no value on the right. A comparison needs two values.
```

**explanation_translation**

```text
Baris 2 punya == tetapi tidak ada nilai di kanan. Comparison butuh dua nilai.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
