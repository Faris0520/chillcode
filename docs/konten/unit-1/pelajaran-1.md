# Unit 1 · Pelajaran 1 — Printing a Message

Draf issue #9. Tingkat terjemahan unit: `full`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Pengenalan Python (`position` 1, `translation_level` `full`) |
| `title` | Printing a Message |
| `position` | 1 |

Tujuan: memanggil `print()` untuk teks dan angka, membedakan string dan angka, serta membaca output dari atas ke bawah.

## Materi (`content`)

```md
# Printing a Message

A program can show a message on the screen. In Python you use print to do that. print is a function. A function is a named action. You call a function by writing its name and then parentheses.

To show text, put the text inside the parentheses and wrap it in quotes. Text in quotes is called a string. The quotes tell Python that the words are data, not a command.

    print("Hello, ChillCode")

That line shows Hello, ChillCode on the screen. What the program shows is the output.

You can call print more than once. Each call starts a new line of output. A program with two calls shows two lines, in the same order as the code. The first call is the first line of output.

A number does not need quotes. print(3) shows the number 3. print("3") shows a string that looks like 3. The output looks the same, but Python stores a number and a string in different ways. When you want text, remember the quotes.

Quotes must match. Double quotes and single quotes both work. Start and end with the same kind. print("Hi") is valid. A line that starts with a double quote and ends with a single quote is an error, and the program stops.

The function name is always lowercase. Print with a capital P is a different name, so Python does not find the function.

Read the example from top to bottom. It prints a greeting, a short sentence, and a year. Think about the output before you start the practice.
```

Jumlah kata: 258

## Terjemahan materi (`content_translation`)

```md
# Menampilkan Pesan

Sebuah program dapat menampilkan pesan di layar. Di Python, print dipakai untuk itu. print adalah function. Function adalah tindakan yang punya nama. Function dipanggil dengan menulis namanya, lalu tanda kurung.

Untuk menampilkan teks, letakkan teks di dalam tanda kurung dan bungkus dengan tanda kutip. Teks di dalam tanda kutip disebut string. Tanda kutip memberi tahu Python bahwa kata-kata itu data, bukan perintah.

    print("Hello, ChillCode")

Baris itu menampilkan Hello, ChillCode di layar. Teks atau angka yang tampil disebut output.

print dapat dipanggil lebih dari sekali. Setiap panggilan memulai baris output yang baru. Program dengan dua panggilan menampilkan dua baris, urutannya sama dengan urutan kode. Panggilan pertama menjadi baris output pertama.

Angka tidak perlu tanda kutip. print(3) menampilkan angka 3. print("3") menampilkan string yang terlihat seperti 3. Output-nya tampak sama, tetapi Python menyimpan angka dan string dengan cara berbeda. Bila yang diinginkan adalah teks, jangan lupa tanda kutip.

Tanda kutip harus berpasangan. Kutip ganda dan kutip tunggal keduanya boleh. Awali dan akhiri dengan jenis yang sama. print("Hi") benar. Baris yang diawali kutip ganda dan diakhiri kutip tunggal adalah error, dan program berhenti.

Nama function selalu huruf kecil. Print dengan huruf P kapital adalah nama lain, jadi Python tidak menemukan function itu.

Baca contoh dari atas ke bawah. Contoh itu menampilkan sapaan, satu kalimat pendek, dan sebuah tahun. Pikirkan output-nya sebelum latihan dimulai.
```

## Contoh kode (`code_example`)

```python
print("Hello, ChillCode")
print("Python is fun")
print(2026)
```

Output:

```text
Hello, ChillCode
Python is fun
2026
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| print | print | cetak | A function that shows output on the screen. | print("Hello") |
| output | output | keluaran | The text or numbers a program shows. | print("Hi") shows Hi |
| string | string | teks | Text wrapped in quotes. | "Hello" |
| function | function | fungsi | A named action you call with parentheses. | print("Hello") |

## Soal

### Soal 1 — multiple_choice

**question**

```text
What does print() do?
```

**question_translation**

```text
Apa yang dilakukan print()?
```

**options**

```json
[
  "Reads text from the keyboard",
  "Displays output on the screen",
  "Saves the program to a file",
  "Deletes the text from the screen"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
print() sends a value to the screen. That shown value is the output.
```

**explanation_translation**

```text
print() mengirim nilai ke layar. Nilai yang tampil itu adalah output.
```

### Soal 2 — multiple_choice

**question**

```text
Which line shows the text Hello?
```

**question_translation**

```text
Baris mana yang menampilkan teks Hello?
```

**options**

```json
[
  "print(Hello)",
  "print(\"Hello\")",
  "Hello",
  "\"Hello\""
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
Text needs quotes inside print(). Without quotes, Python looks for a name called Hello.
```

**explanation_translation**

```text
Teks perlu tanda kutip di dalam print(). Tanpa kutip, Python mencari nama Hello.
```

### Soal 3 — fill_blank

**question**

```text
Complete the line so it shows the text Hi. The blank is the function name.
___("Hi")
```

**question_translation**

```text
Lengkapi baris agar menampilkan teks Hi. Bagian kosong adalah nama function.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["print"]] }
```

**explanation**

```text
The function name print comes before the parentheses.
```

**explanation_translation**

```text
Nama function print ditulis sebelum tanda kurung.
```

### Soal 4 — fill_blank

**question**

```text
Complete the line so it shows the text OK. The blank is the string, including the quotes.
print(___)
```

**question_translation**

```text
Lengkapi baris agar menampilkan teks OK. Bagian kosong adalah string, termasuk tanda kutip.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["\"OK\"", "'OK'"]] }
```

**explanation**

```text
OK is text, so it must be a string. Both "OK" and 'OK' are correct.
```

**explanation_translation**

```text
OK adalah teks, jadi harus berupa string. "OK" dan 'OK' sama-sama benar.
```

### Soal 5 — arrange_code

**question**

```text
Arrange the lines so the program prints Hello and then Python.
```

**question_translation**

```text
Susun baris agar program menampilkan Hello lalu Python.
```

**options**

```json
[
  "print(\"Python\")",
  "print(\"Hello\")"
]
```

**answer_key**

```json
{
  "position": ["print(\"Hello\")", "print(\"Python\")"]
}
```

**explanation**

```text
The first print runs first, so Hello appears above Python.
```

**explanation_translation**

```text
print yang pertama dijalankan lebih dulu, jadi Hello muncul di atas Python.
```

### Soal 6 — arrange_code

**question**

```text
Arrange the lines so the program prints a greeting and then the number 1.
```

**question_translation**

```text
Susun baris agar program menampilkan sapaan lalu angka 1.
```

**options**

```json
[
  "print(1)",
  "print(\"Hi\")"
]
```

**answer_key**

```json
{
  "position": ["print(\"Hi\")", "print(1)"]
}
```

**explanation**

```text
print("Hi") shows the string Hi. print(1) shows the number 1 on the next line.
```

**explanation_translation**

```text
print("Hi") menampilkan string Hi. print(1) menampilkan angka 1 di baris berikutnya.
```

### Soal 7 — find_bug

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
  "print(\"World\")",
  "print(Hello)",
  "print(\"Done\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 has no quotes, so Python looks for a name called Hello and stops.
```

**explanation_translation**

```text
Baris 3 tidak punya tanda kutip, jadi Python mencari nama Hello dan berhenti.
```

### Soal 8 — find_bug

**question**

```text
Which line contains the bug in this four-line program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program empat baris ini?
```

**options**

```json
[
  "print(\"Start\")",
  "print(\"Next\")",
  "Print(\"End\")",
  "print(\"Done\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 writes Print with a capital P. The function name is print, in lowercase.
```

**explanation_translation**

```text
Baris 3 menulis Print dengan huruf P kapital. Nama function-nya print, dengan huruf kecil.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
