# Unit 4 · Pelajaran 3: Lists

Draf lanjutan issue #9. Tingkat terjemahan unit: `minimal`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Fungsi dan List (`position` 4, `translation_level` `minimal`) |
| `title` | Lists |
| `position` | 3 |

Tujuan: membuat list, membaca item dengan index mulai dari 0, dan menambah item dengan `append`.

## Materi (`content`)

```md
# Lists

One variable, one value, was enough for a name. A class of names needs a list. A list keeps several values in order. Write it with square brackets, and separate the items with commas.

    names = ["Budi", "Ana", "Citra"]

Each item is an element. This list has three of them. The first element is "Budi".

You pick one element with an index. The index is the seat number, and the front seat is 0, not 1. names[0] is "Budi". names[1] is "Ana". names[2] is "Citra". Ask for an index that is not there, and the program stops. names[3] has no seat yet.

append adds one element at the end.

    names.append("Dika")

Now there are four elements, and names[3] is "Dika". append is a call on the list. The argument is the new element.

Square brackets are not the parentheses of a function. ["Budi"] is a list with one element. print is still a function call.

The example starts with two names, prints the element at index 0, appends one more, and prints the new last element. Count from 0, then practice.
```

Jumlah kata: 180

## Terjemahan

Tingkat unit `minimal`. Kosongkan `content_translation`, `question_translation`, dan `explanation_translation` di admin. Arti Indonesia hanya ada di `meaning` pada tabel istilah.

## Contoh kode (`code_example`)

```python
names = ["Budi", "Ana"]
print(names[0])
names.append("Citra")
print(names[2])
```

Output:

```text
Budi
Citra
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| list | list | daftar | A variable that stores several values in order. | ["Budi", "Ana"] |
| index | index | indeks | The position of an element. The first index is 0. | names[0] |
| element | element | elemen | One item stored in a list. | "Budi" |

## Soal

### Soal 1: multiple_choice

**question**

```text
What is the index of the first element?
```

**options**

```json
[
  "1",
  "0",
  "-1",
  "The length of the list"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
The first index is 0. names[0] is the first element.
```

### Soal 2: multiple_choice

**question**

```text
What does append do?
```

**options**

```json
[
  "Adds an element at the end of the list",
  "Deletes the first element",
  "Sorts the list",
  "Turns the list into a string"
]
```

**answer_key**

```json
{ "index": 0 }
```

**explanation**

```text
append adds one element after the current last element.
```

### Soal 3: fill_blank

**question**

```text
Complete the call so Dika is added at the end of names. The blank is the method name.
names.___("Dika")
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["append"]] }
```

**explanation**

```text
append adds the argument as a new element at the end.
```

### Soal 4: fill_blank

**question**

```text
Type only the index of the first element.
print(names[___])
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["0"]] }
```

**explanation**

```text
The first index is 0, so names[0] is the first element.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program creates the list and then prints the first element.
```

**options**

```json
[
  "print(names[0])",
  "names = [\"Budi\", \"Ana\"]"
]
```

**answer_key**

```json
{
  "position": ["names = [\"Budi\", \"Ana\"]", "print(names[0])"]
}
```

**explanation**

```text
The list is created first. names[0] is Budi.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program creates a one-element list, appends Ana, then prints the new element.
```

**options**

```json
[
  "print(names[1])",
  "names.append(\"Ana\")",
  "names = [\"Budi\"]"
]
```

**answer_key**

```json
{
  "position": ["names = [\"Budi\"]", "names.append(\"Ana\")", "print(names[1])"]
}
```

**explanation**

```text
Ana is appended after Budi, so Ana is at index 1.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this list?
```

**options**

```json
[
  "names = [\"Budi\", \"Ana\"]",
  "print(names[0])",
  "print(names[2])"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
The list has index 0 and index 1 only. names[2] is past the last element.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this append?
```

**options**

```json
[
  "names = [\"Budi\", \"Ana\"]",
  "names.append(\"Citra\"",
  "print(names[2])"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 is missing the closing parenthesis. append is a call, so it needs ).
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dicek orang lain
- [ ] Field terjemahan tidak diisi di admin
