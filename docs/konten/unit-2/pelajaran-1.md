# Unit 2 · Pelajaran 1: Integers and Floats

Draf lanjutan issue #9. Tingkat terjemahan unit: `partial`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Tipe Data dan Operator (`position` 2, `translation_level` `partial`) |
| `title` | Integers and Floats |
| `position` | 1 |

Tujuan: membedakan integer dan float, menulis keduanya, dan memakai keduanya di `print`.

## Materi (`content`)

```md
# Integers and Floats

Scores are whole. Prices often are not. Python keeps those two kinds of number apart, and you will too. An integer is a whole number, with no decimal point. 10, 0, and -3 are each an integer. A float is a number with a decimal point. 9.5, 0.5, and 3.14 are floats. The word type means the kind of value. The type of 10 is integer. The type of 9.5 is float.

Store each type in a variable and show it with print. It feels like labeling two jars.

    score = 10
    price = 9.5
    print(score)
    print(price)

The first line of output is 10. The second line is 9.5.

You can add an integer and a float. 10 + 0.5 gives 10.5. The result is a float, because one of the numbers has a decimal point.

A float uses a dot, not a comma. 3.14 is a float. A second dot is a stumble. 9.5 is valid. 9.5.0 is not, and the program stops.

A minus sign in front makes a number negative. -3 is an integer. -1.5 is a float. The sign changes the direction, not the type.

The example stores a whole score and a decimal price, prints both, then prints their sum. Guess the type of each line before you practice.
```

Jumlah kata: 214

## Terjemahan materi (`content_translation`)

```md
# Bilangan Bulat dan Desimal

Skor biasanya bulat. Harga sering tidak. Python memisahkan dua jenis angka itu, dan kamu juga akan bisa. Integer adalah bilangan bulat, tanpa titik desimal. 10, 0, dan -3 masing-masing integer. Float adalah angka dengan titik desimal. 9.5, 0.5, dan 3.14 adalah float. Kata type berarti jenis nilai. Type dari 10 adalah integer. Type dari 9.5 adalah float.

Simpan tiap type di variable dan tampilkan dengan print. Rasanya seperti memberi label pada dua toples.

    score = 10
    price = 9.5
    print(score)
    print(price)

Baris output pertama adalah 10. Baris kedua adalah 9.5.

Integer dan float bisa dijumlahkan. 10 + 0.5 menghasilkan 10.5. Hasilnya float, karena salah satu angka membawa titik desimal.

Float memakai titik, bukan koma. 3.14 adalah float. Titik kedua membuat program tersandung. 9.5 valid. 9.5.0 tidak, dan program berhenti.

Tanda minus di depan membuat angka menjadi negatif. -3 adalah integer. -1.5 adalah float. Tanda itu mengubah arah, bukan type.

Contoh menyimpan score bulat dan price desimal, menampilkan keduanya, lalu menampilkan jumlahnya. Tebak type tiap baris sebelum latihan.
```

## Contoh kode (`code_example`)

```python
score = 10
price = 9.5
print(score)
print(price)
print(score + price)
```

Output:

```text
10
9.5
19.5
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| integer | integer | bilangan bulat | A whole number, with no decimal point. | 10 |
| float | float | bilangan desimal | A number written with a decimal point. | 9.5 |
| type | type | tipe | The kind of value, such as integer or float. | 10 is an integer |

## Soal

### Soal 1: multiple_choice

**question**

```text
What is an integer?
```

**question_translation**

```text
Apa itu integer?
```

**options**

```json
[
  "A number with a decimal point",
  "A whole number",
  "Text inside quotes",
  "A note that Python skips"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
An integer is a whole number, such as 10 or -3. It has no decimal point.
```

**explanation_translation**

```text
Integer adalah bilangan bulat, misalnya 10 atau -3. Integer tidak punya titik desimal.
```

### Soal 2: multiple_choice

**question**

```text
Which value is a float?
```

**question_translation**

```text
Nilai mana yang merupakan float?
```

**options**

```json
[
  "8",
  "3.14",
  "\"3.14\"",
  "# 3.14"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
3.14 has a decimal point, so it is a float. 8 is an integer. The other two are a string and a comment.
```

**explanation_translation**

```text
3.14 punya titik desimal, jadi itu float. 8 adalah integer. Dua pilihan lain adalah string dan comment.
```

### Soal 3: fill_blank

**question**

```text
Complete the line so days stores the integer 7. The blank is only the number.
days = ___
```

**question_translation**

```text
Lengkapi baris agar days menyimpan integer 7. Bagian kosong hanya angkanya.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["7"]] }
```

**explanation**

```text
7 is a whole number, so it is an integer.
```

**explanation_translation**

```text
7 adalah bilangan bulat, jadi itu integer.
```

### Soal 4: fill_blank

**question**

```text
Complete the line so price stores the float 9.5. The blank is only the number. 9.5 and 9.50 are both accepted.
price = ___
```

**question_translation**

```text
Lengkapi baris agar price menyimpan float 9.5. Bagian kosong hanya angkanya. 9.5 dan 9.50 keduanya diterima.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["9.5", "9.50"]] }
```

**explanation**

```text
9.5 and 9.50 are floats. Both use a decimal point.
```

**explanation_translation**

```text
9.5 dan 9.50 adalah float. Keduanya memakai titik desimal.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program sets score to 10, then price to 9.5, then prints price.
```

**question_translation**

```text
Susun baris agar program mengisi score dengan 10, lalu price dengan 9.5, lalu menampilkan price.
```

**options**

```json
[
  "print(price)",
  "price = 9.5",
  "score = 10"
]
```

**answer_key**

```json
{
  "position": ["score = 10", "price = 9.5", "print(price)"]
}
```

**explanation**

```text
score is stored first, then price. print(price) shows 9.5.
```

**explanation_translation**

```text
score disimpan lebih dulu, lalu price. print(price) menampilkan 9.5.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program sets score to 4, then price to 2.5, then prints their sum.
```

**question_translation**

```text
Susun baris agar program mengisi score dengan 4, lalu price dengan 2.5, lalu menampilkan jumlahnya.
```

**options**

```json
[
  "print(score + price)",
  "price = 2.5",
  "score = 4"
]
```

**answer_key**

```json
{
  "position": ["score = 4", "price = 2.5", "print(score + price)"]
}
```

**explanation**

```text
Both numbers are stored before the sum. 4 + 2.5 is 6.5, and the result is a float.
```

**explanation_translation**

```text
Kedua angka disimpan sebelum dijumlahkan. 4 + 2.5 adalah 6.5, dan hasilnya float.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this price program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program harga ini?
```

**options**

```json
[
  "score = 10",
  "price = 9.5.0",
  "print(score)",
  "print(price)"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 has two dots. A float has one decimal point, so 9.5 is valid and 9.5.0 is not.
```

**explanation_translation**

```text
Baris 2 punya dua titik. Float punya satu titik desimal, jadi 9.5 valid dan 9.5.0 tidak.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this size program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program ukuran ini?
```

**options**

```json
[
  "count = 3",
  "width = 1.5",
  "print(count * width)",
  "height ="
]
```

**answer_key**

```json
{ "line": 4 }
```

**explanation**

```text
Line 4 does not store a number. A variable needs a value after =.
```

**explanation_translation**

```text
Baris 4 tidak menyimpan angka. Variable butuh value setelah =.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
