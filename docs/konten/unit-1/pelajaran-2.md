# Unit 1 · Pelajaran 2 — Writing Comments

Draf issue #9. Tingkat terjemahan unit: `full`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Pengenalan Python (`position` 1, `translation_level` `full`) |
| `title` | Writing Comments |
| `position` | 2 |

Tujuan: menulis komentar dengan `#`, menjelaskan bahwa komentar tidak dijalankan, dan membedakan komentar dari string serta statement.

## Materi (`content`)

```md
# Writing Comments

Code is easier to read when you leave a short note. In Python that note is a comment. A comment starts with a hash symbol: #. Python does not run a comment. It skips the note and moves to the next statement.

A statement is one instruction that Python runs. In the lines below, the first line is a comment and the second line is a statement.

    # This line is only a note
    print("Hello")

Only the statement runs, so the output is Hello. The words after the hash never appear on the screen.

You can put a comment after code on the same line. Python runs the statement and ignores the words after the hash. Use this when the note is about that one line.

    print("Ready")  # start of the lesson

Comments do not change the output. They help the next reader. Write them in simple English. A useful comment says why a line is there.

A comment is not a string. A string uses quotes and can be printed. A comment uses a hash and is never printed. If you forget the hash, Python tries to run the words as code and the program stops with an error.

Syntax is the set of rules for how code must be written. One syntax rule is simple: only a hash starts a comment. A slash or another symbol does not. Spaces before the hash are allowed.

The example starts with a comment, prints a greeting and a number, then ends with a short note on the last line. Nothing in the comments is shown as output.
```

Jumlah kata: 266

## Terjemahan materi (`content_translation`)

```md
# Menulis Komentar

Kode lebih mudah dibaca bila ada catatan pendek. Di Python, catatan itu disebut comment. Comment diawali simbol hash: #. Python tidak menjalankan comment. Catatan itu dilewati, lalu Python pindah ke statement berikutnya.

Statement adalah satu instruksi yang dijalankan Python. Pada baris di bawah, baris pertama adalah comment dan baris kedua adalah statement.

    # This line is only a note
    print("Hello")

Hanya statement yang jalan, jadi output-nya Hello. Kata-kata setelah hash tidak pernah muncul di layar.

Comment boleh diletakkan setelah kode pada baris yang sama. Python menjalankan statement dan mengabaikan kata-kata setelah hash. Pakai cara ini bila catatan itu tentang baris tersebut.

    print("Ready")  # start of the lesson

Comment tidak mengubah output. Comment membantu pembaca berikutnya. Tulis comment dalam bahasa Inggris yang sederhana. Comment yang berguna menjelaskan mengapa sebuah baris ada.

Comment bukan string. String memakai tanda kutip dan dapat ditampilkan. Comment memakai hash dan tidak pernah ditampilkan. Bila hash terlupa, Python mencoba menjalankan kata-kata itu sebagai kode dan program berhenti karena error.

Syntax adalah aturan penulisan kode. Satu aturan syntax sederhana: hanya hash yang mengawali comment. Garis miring atau simbol lain tidak mengawalinya. Spasi sebelum hash diperbolehkan.

Contoh diawali comment, menampilkan sapaan dan sebuah angka, lalu diakhiri catatan pendek pada baris terakhir. Tidak ada comment yang muncul sebagai output.
```

## Contoh kode (`code_example`)

```python
# This program greets a learner
print("Hello, ChillCode")

# Show the lesson number
print(1)

print("Keep going")  # a note at the end of a line
```

Output:

```text
Hello, ChillCode
1
Keep going
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| comment | comment | komentar | A note in code that Python does not run. | # this is a note |
| hash | hash | tanda pagar | The # symbol that starts a comment. | # this is a note |
| statement | statement | pernyataan | One instruction that Python runs. | print("Hello") |
| syntax | syntax | sintaks | The rules for how code must be written. | print("Hi") |

## Soal

### Soal 1 — multiple_choice

**question**

```text
What does Python do with a comment?
```

**question_translation**

```text
Apa yang Python lakukan terhadap comment?
```

**options**

```json
[
  "Runs it as a statement",
  "Ignores it and does not run it",
  "Prints it as output",
  "Saves it in a file"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
A comment starts with # and is skipped. It does not create output.
```

**explanation_translation**

```text
Comment diawali # dan dilewati. Comment tidak menghasilkan output.
```

### Soal 2 — multiple_choice

**question**

```text
Which line is a comment?
```

**question_translation**

```text
Baris mana yang merupakan comment?
```

**options**

```json
[
  "print(\"Hello\")",
  "# print(\"Hello\")",
  "\"Hello\"",
  "Hello"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
A comment starts with a hash. The other lines are a statement, a string, and a bare word.
```

**explanation_translation**

```text
Comment diawali hash. Baris lain adalah statement, string, dan kata biasa.
```

### Soal 3 — fill_blank

**question**

```text
Type only the missing symbol so this line is a comment.
___ This line is only a note
```

**question_translation**

```text
Ketik hanya simbol yang hilang agar baris ini menjadi comment.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["#"]] }
```

**explanation**

```text
A comment starts with the hash symbol.
```

**explanation_translation**

```text
Comment diawali simbol hash.
```

### Soal 4 — fill_blank

**question**

```text
The comment is already written. Type the function name that shows OK.
# first lesson
___("OK")
```

**question_translation**

```text
Comment-nya sudah tertulis. Ketik nama function yang menampilkan OK.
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
The comment is skipped. print shows the string OK.
```

**explanation_translation**

```text
Comment dilewati. print menampilkan string OK.
```

### Soal 5 — arrange_code

**question**

```text
Arrange the lines so the comment is first and the program then prints Ready.
```

**question_translation**

```text
Susun baris agar comment di atas, lalu program menampilkan Ready.
```

**options**

```json
[
  "print(\"Ready\")",
  "# start of the lesson"
]
```

**answer_key**

```json
{
  "position": ["# start of the lesson", "print(\"Ready\")"]
}
```

**explanation**

```text
The note comes first. Python skips it, then print shows Ready.
```

**explanation_translation**

```text
Catatan di atas. Python melewatinya, lalu print menampilkan Ready.
```

### Soal 6 — arrange_code

**question**

```text
Arrange the lines so the program prints A, then B, with the comment between the two prints.
```

**question_translation**

```text
Susun baris agar program menampilkan A lalu B, dengan comment di antara kedua print.
```

**options**

```json
[
  "print(\"B\")",
  "# between the two lines",
  "print(\"A\")"
]
```

**answer_key**

```json
{
  "position": ["print(\"A\")", "# between the two lines", "print(\"B\")"]
}
```

**explanation**

```text
print("A") runs first, the comment is skipped, then print("B") runs.
```

**explanation_translation**

```text
print("A") jalan lebih dulu, comment dilewati, lalu print("B") jalan.
```

### Soal 7 — find_bug

**question**

```text
Which line contains the bug in this note?
```

**question_translation**

```text
Baris mana yang berisi bug pada catatan ini?
```

**options**

```json
[
  "# greeting",
  "print(\"Hello\")",
  "This is a note",
  "print(\"Done\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 has no hash, so Python tries to run the words and stops with an error.
```

**explanation_translation**

```text
Baris 3 tidak punya hash, jadi Python mencoba menjalankan kata-kata itu dan berhenti karena error.
```

### Soal 8 — find_bug

**question**

```text
Which line contains the bug in this short program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program pendek ini?
```

**options**

```json
[
  "# start",
  "print(\"Hi\")",
  "/ next line",
  "print(\"Bye\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
A comment must start with a hash. The slash on line 3 is not a hash.
```

**explanation_translation**

```text
Comment harus diawali hash. Garis miring di baris 3 bukan hash.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
