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

for is great when you know the number of trips. while is the loop you use when you know the stopping rule instead. while keeps going as long as a condition is True. When the condition turns False, it stops. End the line with a colon, and indent the body four spaces.

A counter is the variable that remembers how far you have gone. Start the counter at 0. Inside the loop, increment it. Increment means add 1, so the story can move forward.

    count = 0
    while count < 3:
        print(count)
        count = count + 1

First iteration: count is 0, so you see 0, then count becomes 1. Next you see 1. Then you see 2, and count becomes 3. count < 3 is now False. The loop stops. Output: 0, then 1, then 2.

If the body never changes count, the condition stays True forever. That loop does not end. Do not write a while that forgets its counter. Every example here reaches a False condition and stops.

Put the update after the print if you want 0 first. Increment before the print, and the first number you see is 1. Order is the whole trick.

The example prints 0, 1, and 2, then rests. Make sure the counter changes on every iteration before you practice.
```

Jumlah kata: 219

## Terjemahan materi (`content_translation`)

```md
# while

for enak dipakai kalau jumlah putaran sudah kamu tahu. while adalah loop untuk saat kamu tahu aturan berhentinya. while terus jalan selama condition bernilai True. Begitu condition menjadi False, ia berhenti. Akhiri baris dengan titik dua, dan indent badan empat spasi.

Counter adalah variable yang mengingat sudah sejauh mana. Mulai counter dari 0. Di dalam loop, increment counter itu. Increment berarti tambah 1, supaya ceritanya maju.

    count = 0
    while count < 3:
        print(count)
        count = count + 1

Iteration pertama: count adalah 0, jadi kamu melihat 0, lalu count menjadi 1. Berikutnya kamu melihat 1. Lalu 2, dan count menjadi 3. count < 3 sekarang False. Loop berhenti. Output: 0, lalu 1, lalu 2.

Bila badan tidak pernah mengubah count, condition tetap True selamanya. Loop itu tidak selesai. Jangan menulis while yang melupakan counter-nya. Setiap contoh di sini mencapai condition False dan berhenti.

Letakkan pembaruan setelah print bila kamu ingin 0 lebih dulu. Increment sebelum print, angka pertama yang terlihat adalah 1. Urutan adalah triknya.

Contoh menampilkan 0, 1, dan 2, lalu berhenti. Pastikan counter berubah pada setiap iteration sebelum latihan.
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
