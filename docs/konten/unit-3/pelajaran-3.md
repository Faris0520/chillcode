# Unit 3 · Pelajaran 3: while loops

Draf lanjutan issue #9. Tingkat terjemahan unit: `partial`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Percabangan dan Perulangan (`position` 3, `translation_level` `partial`) |
| `title` | while loops |
| `position` | 3 |

Tujuan: menulis `while` yang berhenti, dan mengubah counter setiap putaran. Jangan menjalankan loop yang tidak berhenti.

## Materi (`content`)

```md
# while loops

while repeats a block as long as a condition is True. When the condition becomes False, the loop stops. The line ends with a colon, and the body uses an indent of four spaces.

A counter is a variable that tracks how many times the loop has run. You usually start the counter at 0. Inside the loop you increment the counter. Increment means add 1.

    count = 0
    while count < 3:
        print(count)
        count = count + 1

On the first iteration, count is 0, so 0 is printed, then count becomes 1. The next iteration prints 1. The next prints 2 and then count becomes 3. Now count < 3 is False, so the loop stops. The output is 0, then 1, then 2.

If the body never changes count, the condition stays True. The loop would run forever. Do not write a while loop that never changes its counter. Every example in this lesson reaches a False condition.

The update can sit after the print. If you increment before the print, the first number you see is 1, not 0. Put the lines in the order that matches the output you want.

The example prints 0, 1, and 2, and then stops. Check that the counter changes on every iteration before you start the practice.
```

Jumlah kata: 218

## Terjemahan materi (`content_translation`)

```md
# while

while mengulang sebuah blok selama condition bernilai True. Bila condition menjadi False, loop berhenti. Barisnya diakhiri titik dua, dan badannya memakai indent empat spasi.

Counter adalah variable yang mencatat berapa kali loop sudah berjalan. Counter biasanya mulai dari 0. Di dalam loop, counter di-increment. Increment berarti ditambah 1.

    count = 0
    while count < 3:
        print(count)
        count = count + 1

Pada iteration pertama, count adalah 0, jadi 0 ditampilkan, lalu count menjadi 1. Iteration berikutnya menampilkan 1. Berikutnya menampilkan 2, lalu count menjadi 3. Sekarang count < 3 bernilai False, jadi loop berhenti. Output-nya 0, lalu 1, lalu 2.

Bila badan tidak pernah mengubah count, condition tetap True. Loop akan berjalan terus. Jangan menulis while yang tidak pernah mengubah counter-nya. Setiap contoh di pelajaran ini mencapai condition yang False.

Perubahan boleh diletakkan setelah print. Bila increment terjadi sebelum print, angka pertama yang terlihat adalah 1, bukan 0. Letakkan baris sesuai output yang diinginkan.

Contoh menampilkan 0, 1, dan 2, lalu berhenti. Pastikan counter berubah pada setiap iteration sebelum latihan dimulai.
```

## Contoh kode (`code_example`)

```python
count = 0
while count < 3:
    print(count)
    count = count + 1
```

Output:

```text
0
1
2
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| while | while | selama | A loop that runs while a condition is True. | while count < 3: |
| counter | counter | pencacah | A variable that tracks how many times a loop has run. | count = 0 |
| increment | increment | menambah satu | To add 1 to a counter. | count = count + 1 |

## Soal

### Soal 1: multiple_choice

**question**

```text
When does a while loop stop?
```

**question_translation**

```text
Kapan while berhenti?
```

**options**

```json
[
  "After exactly three iterations",
  "When the condition is False",
  "When it sees a comment",
  "After the first print"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
while checks the condition before each iteration. It stops when that condition is False.
```

**explanation_translation**

```text
while memeriksa condition sebelum tiap iteration. Loop berhenti bila condition itu False.
```

### Soal 2: multiple_choice

**question**

```text
What does it mean to increment a counter?
```

**question_translation**

```text
Apa arti increment pada counter?
```

**options**

```json
[
  "Add 1 to the counter",
  "Set the counter back to 0",
  "Print the counter",
  "Turn the counter into a string"
]
```

**answer_key**

```json
{ "index": 0 }
```

**explanation**

```text
Increment means add 1. count = count + 1 is one way to increment count.
```

**explanation_translation**

```text
Increment berarti menambah 1. count = count + 1 adalah salah satu cara increment count.
```

### Soal 3: fill_blank

**question**

```text
Type only the operator so the loop runs while count is smaller than 3.
while count ___ 3:
```

**question_translation**

```text
Ketik hanya operator agar loop berjalan selama count lebih kecil dari 3.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["<"]] }
```

**explanation**

```text
< asks if the left value is smaller. count < 3 is True for 0, 1, and 2.
```

**explanation_translation**

```text
< bertanya apakah nilai kiri lebih kecil. count < 3 bernilai True untuk 0, 1, dan 2.
```

### Soal 4: fill_blank

**question**

```text
Type only the operator that increments count by 1.
count = count ___ 1
```

**question_translation**

```text
Ketik hanya operator yang menambah count sebanyak 1.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["+"]] }
```

**explanation**

```text
count = count + 1 adds 1 to the counter.
```

**explanation_translation**

```text
count = count + 1 menambah counter sebanyak 1.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program prints 0, then 1, then 2, and then stops.
```

**question_translation**

```text
Susun baris agar program menampilkan 0, lalu 1, lalu 2, kemudian berhenti.
```

**options**

```json
[
  "    count = count + 1",
  "    print(count)",
  "while count < 3:",
  "count = 0"
]
```

**answer_key**

```json
{
  "position": ["count = 0", "while count < 3:", "    print(count)", "    count = count + 1"]
}
```

**explanation**

```text
The counter starts at 0. Each iteration prints count, then adds 1. The loop stops when count is 3.
```

**explanation_translation**

```text
Counter mulai dari 0. Tiap iteration menampilkan count, lalu menambah 1. Loop berhenti saat count bernilai 3.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program starts count at 1 and prints 1, then 2.
```

**question_translation**

```text
Susun baris agar program memulai count dari 1 dan menampilkan 1, lalu 2.
```

**options**

```json
[
  "    count = count + 1",
  "while count < 3:",
  "    print(count)",
  "count = 1"
]
```

**answer_key**

```json
{
  "position": ["count = 1", "while count < 3:", "    print(count)", "    count = count + 1"]
}
```

**explanation**

```text
count starts at 1. The loop prints 1 and 2, then stops because 3 is not smaller than 3.
```

**explanation_translation**

```text
count mulai dari 1. Loop menampilkan 1 dan 2, lalu berhenti karena 3 tidak lebih kecil dari 3.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this counter loop?
```

**question_translation**

```text
Baris mana yang berisi bug pada loop counter ini?
```

**options**

```json
[
  "count = 0",
  "while count < 3",
  "    print(count)",
  "    count = count + 1"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 is missing the colon. The while line must end with :.
```

**explanation_translation**

```text
Baris 2 kehilangan titik dua. Baris while harus diakhiri :.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this update?
```

**question_translation**

```text
Baris mana yang berisi bug pada pembaruan ini?
```

**options**

```json
[
  "count = 0",
  "while count < 3:",
  "    print(count)",
  "    count = count +"
]
```

**answer_key**

```json
{ "line": 4 }
```

**explanation**

```text
Line 4 does not say what to add. count = count + 1 increments the counter.
```

**explanation_translation**

```text
Baris 4 tidak menyebut apa yang ditambahkan. count = count + 1 menambah counter.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
