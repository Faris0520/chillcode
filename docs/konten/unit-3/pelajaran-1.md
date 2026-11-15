# Unit 3 · Pelajaran 1: if and else

Draf lanjutan issue #9. Tingkat terjemahan unit: `partial`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Percabangan dan Perulangan (`position` 3, `translation_level` `partial`) |
| `title` | if and else |
| `position` | 1 |

Tujuan: menulis `if` dan `else`, menjorokkan badan 4 spasi, dan memakai condition yang bernilai boolean.

## Materi (`content`)

```md
# if and else

Some lines should run only when the news is good. A condition is a comparison, and it is either True or False. Those two words are boolean values. A boolean has no maybe.

if runs its block when the condition is True. else runs its block when the condition is False. End the if line and the else line with a colon.

The lines inside the block step to the right. That step is the indent. Use four spaces. The indent tells Python, "these lines belong together."

    score = 80
    if score >= 70:
        print("Pass")
    else:
        print("Try again")

score is 80, and 80 >= 70 is True, so the output is Pass. The else block stays quiet. If score were 60, the condition would be False and you would see Try again.

A line that belongs in the block but has no indent is an error. A missing colon is an error too. The program stops before it can cheer or warn you.

The example has one condition and two paths. Watch the indent, then try the practice.
```

Jumlah kata: 178

## Terjemahan materi (`content_translation`)

```md
# if dan else

Ada baris yang sebaiknya jalan hanya kalau kabarnya baik. Condition adalah comparison, dan nilainya True atau False. Dua kata itu adalah nilai boolean. Boolean tidak punya "mungkin".

if menjalankan bloknya bila condition bernilai True. else menjalankan bloknya bila condition bernilai False. Akhiri baris if dan baris else dengan titik dua.

Baris di dalam blok bergeser ke kanan. Geseran itu adalah indent. Pakai empat spasi. Indent memberi tahu Python, "baris-baris ini satu kelompok."

    score = 80
    if score >= 70:
        print("Pass")
    else:
        print("Try again")

score adalah 80, dan 80 >= 70 bernilai True, jadi output-nya Pass. Blok else diam. Bila score 60, condition bernilai False dan yang muncul adalah Try again.

Baris yang seharusnya di dalam blok tetapi tidak punya indent adalah error. Titik dua yang hilang juga error. Program berhenti sebelum sempat memberi selamat atau peringatan.

Contoh punya satu condition dan dua jalur. Perhatikan indent-nya, lalu coba latihannya.
```

## Contoh kode (`code_example`)

```python
score = 80
if score >= 70:
    print("Pass")
else:
    print("Try again")
```

Output:

```text
Pass
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| condition | condition | kondisi | A comparison that is True or False. | score >= 70 |
| indent | indent | inden | Four spaces that show which lines are inside a block. | the spaces before print("Pass") |
| boolean | boolean | boolean | A value that is only True or False. | 5 > 2 |

## Soal

### Soal 1: multiple_choice

**question**

```text
What is a boolean value?
```

**question_translation**

```text
Apa itu nilai boolean?
```

**options**

```json
[
  "Any whole number",
  "True or False",
  "Text inside quotes",
  "A comment"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
A boolean is only True or False. A condition gives a boolean value.
```

**explanation_translation**

```text
Boolean hanya True atau False. Condition menghasilkan nilai boolean.
```

### Soal 2: multiple_choice

**question**

```text
What does the indent show?
```

**question_translation**

```text
Apa yang ditunjukkan indent?
```

**options**

```json
[
  "Which lines are inside the if or else block",
  "The type of a number",
  "Where a comment starts",
  "How many times a line will run"
]
```

**answer_key**

```json
{ "index": 0 }
```

**explanation**

```text
Four spaces of indent mark the lines that belong to if or else.
```

**explanation_translation**

```text
Indent empat spasi menandai baris yang milik if atau else.
```

### Soal 3: fill_blank

**question**

```text
Type only the missing word so this line starts a condition.
___ score >= 70:
```

**question_translation**

```text
Ketik hanya kata yang hilang agar baris ini memulai condition.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["if"]] }
```

**explanation**

```text
if starts the branch that runs when the condition is True.
```

**explanation_translation**

```text
if memulai cabang yang jalan bila condition bernilai True.
```

### Soal 4: fill_blank

**question**

```text
Type only the missing word for the branch that runs when the condition is False.
___:
```

**question_translation**

```text
Ketik hanya kata yang hilang untuk cabang yang jalan bila condition bernilai False.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["else"]] }
```

**explanation**

```text
else runs when the if condition is False. The line ends with a colon.
```

**explanation_translation**

```text
else jalan bila condition pada if bernilai False. Barisnya diakhiri titik dua.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program sets score to 80 and prints Pass when score is at least 70.
```

**question_translation**

```text
Susun baris agar program mengisi score dengan 80 dan menampilkan Pass bila score minimal 70.
```

**options**

```json
[
  "    print(\"Pass\")",
  "if score >= 70:",
  "score = 80"
]
```

**answer_key**

```json
{
  "position": ["score = 80", "if score >= 70:", "    print(\"Pass\")"]
}
```

**explanation**

```text
score is stored first. The print line is indented, so it belongs to the if.
```

**explanation_translation**

```text
score disimpan lebih dulu. Baris print menjorok, jadi baris itu milik if.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so age is 16 and the program prints Minor.
```

**question_translation**

```text
Susun baris agar age bernilai 16 dan program menampilkan Minor.
```

**options**

```json
[
  "    print(\"Minor\")",
  "else:",
  "    print(\"Adult\")",
  "if age >= 18:",
  "age = 16"
]
```

**answer_key**

```json
{
  "position": ["age = 16", "if age >= 18:", "    print(\"Adult\")", "else:", "    print(\"Minor\")"]
}
```

**explanation**

```text
16 is not at least 18, so the condition is False and else prints Minor.
```

**explanation_translation**

```text
16 tidak mencapai 18, jadi condition bernilai False dan else menampilkan Minor.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this score check?
```

**question_translation**

```text
Baris mana yang berisi bug pada pemeriksaan score ini?
```

**options**

```json
[
  "score = 80",
  "if score >= 70",
  "    print(\"Pass\")"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 is missing the colon. if and else lines end with :.
```

**explanation_translation**

```text
Baris 2 kehilangan titik dua. Baris if dan else diakhiri :.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this pass check?
```

**question_translation**

```text
Baris mana yang berisi bug pada pemeriksaan lulus ini?
```

**options**

```json
[
  "score = 80",
  "if score >= 70:",
  "print(\"Pass\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 has no indent. The print belongs inside the if, so it needs four spaces.
```

**explanation_translation**

```text
Baris 3 tidak punya indent. print itu milik if, jadi butuh empat spasi.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
