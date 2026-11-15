# Unit 3 · Pelajaran 2: for and range

Draf lanjutan issue #9. Tingkat terjemahan unit: `partial`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Percabangan dan Perulangan (`position` 3, `translation_level` `partial`) |
| `title` | for and range |
| `position` | 2 |

Tujuan: menulis `for`, memakai `range`, dan menjelaskan bahwa `range(3)` memberi 0, 1, dan 2.

## Materi (`content`)

```md
# for and range

Typing the same print three times is dull. A loop repeats a block for you. One trip through the loop is an iteration. Three trips, three iterations. You write the body once.

for pairs a name with a sequence. range builds that sequence from integers. range(3) hands you 0, then 1, then 2. It stops before 3. The count starts at 0. That surprise catches almost everyone once.

    for i in range(3):
        print(i)

Three lines of output: 0, then 1, then 2. i is the name of the integer on this trip. On the first iteration, i is 0. On the next iteration, i is 1.

The print line sits four spaces to the right. That indent is the body of the loop. Forget the colon after range(3), and Python stops. Leave the body with no indent, and it stops again.

range(n) repeats n times when n is a whole number. range(1) prints only 0. range(0) prints nothing, because the sequence is empty. A quiet loop is still a correct loop.

The example runs three times and prints i on each iteration. Count the lines before you practice.
```

Jumlah kata: 188

## Terjemahan materi (`content_translation`)

```md
# for dan range

Mengetik print yang sama tiga kali itu membosankan. Loop mengulang sebuah blok untukmu. Satu putaran adalah iteration. Tiga putaran, tiga iteration. Badannya kamu tulis sekali.

for memasangkan sebuah nama dengan sebuah deretan. range membangun deretan itu dari integer. range(3) memberimu 0, lalu 1, lalu 2. Ia berhenti sebelum 3. Hitungan mulai dari 0. Kejutan ini mengenai hampir semua orang, sekali.

    for i in range(3):
        print(i)

Tiga baris output: 0, lalu 1, lalu 2. i adalah nama integer pada putaran ini. Pada iteration pertama, i adalah 0. Pada iteration berikutnya, i adalah 1.

Baris print berada empat spasi ke kanan. Indent itu adalah badan loop. Lupa titik dua setelah range(3), Python berhenti. Badan tanpa indent, Python berhenti lagi.

range(n) mengulang n kali bila n bilangan bulat. range(1) hanya menampilkan 0. range(0) tidak menampilkan apa pun, karena deretannya kosong. Loop yang diam tetap loop yang benar.

Contoh berjalan tiga kali dan menampilkan i pada tiap iteration. Hitung barisnya sebelum latihan.
```

## Contoh kode (`code_example`)

```python
for i in range(3):
    print(i)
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
| loop | loop | pengulangan | A block that runs again and again. | for i in range(3): |
| iteration | iteration | satu putaran | One trip through a loop. | the trip when i is 0 |
| range | range | jangkauan | A sequence of integers that starts at 0 and stops before n. | range(3) |

## Soal

### Soal 1: multiple_choice

**question**

```text
What does range(3) give?
```

**question_translation**

```text
Apa yang diberikan range(3)?
```

**options**

```json
[
  "1, 2, and 3",
  "0, 1, and 2",
  "0, 1, 2, and 3",
  "3, 2, and 1"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
range(3) starts at 0 and stops before 3. The values are 0, 1, and 2.
```

**explanation_translation**

```text
range(3) mulai dari 0 dan berhenti sebelum 3. Nilainya 0, 1, dan 2.
```

### Soal 2: multiple_choice

**question**

```text
What is one iteration?
```

**question_translation**

```text
Apa itu satu iteration?
```

**options**

```json
[
  "The whole program",
  "One trip through the loop",
  "The number inside range",
  "A comment above the loop"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
An iteration is one time through the loop body. range(3) makes three iterations.
```

**explanation_translation**

```text
Iteration adalah satu kali melewati badan loop. range(3) membuat tiga iteration.
```

### Soal 3: fill_blank

**question**

```text
Complete the line so the loop runs three times. The blank is the sequence name.
for i in ___(3):
```

**question_translation**

```text
Lengkapi baris agar loop berjalan tiga kali. Bagian kosong adalah nama deretannya.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["range"]] }
```

**explanation**

```text
range(3) gives 0, 1, and 2, so the loop body runs three times.
```

**explanation_translation**

```text
range(3) memberi 0, 1, dan 2, jadi badan loop berjalan tiga kali.
```

### Soal 4: fill_blank

**question**

```text
Complete the body so each integer is shown. The blank is the function name.
for i in range(3):
    ___(i)
```

**question_translation**

```text
Lengkapi badan agar tiap integer ditampilkan. Bagian kosong adalah nama function.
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
print(i) shows the integer for that iteration.
```

**explanation_translation**

```text
print(i) menampilkan integer untuk iteration itu.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program prints 0, then 1, then 2.
```

**question_translation**

```text
Susun baris agar program menampilkan 0, lalu 1, lalu 2.
```

**options**

```json
[
  "    print(i)",
  "for i in range(3):"
]
```

**answer_key**

```json
{
  "position": ["for i in range(3):", "    print(i)"]
}
```

**explanation**

```text
The for line comes first. The indented print runs once for each value from range(3).
```

**explanation_translation**

```text
Baris for di atas. print yang menjorok berjalan sekali untuk tiap nilai dari range(3).
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program sets n to 2, then prints 0 and 1.
```

**question_translation**

```text
Susun baris agar program mengisi n dengan 2, lalu menampilkan 0 dan 1.
```

**options**

```json
[
  "    print(i)",
  "for i in range(n):",
  "n = 2"
]
```

**answer_key**

```json
{
  "position": ["n = 2", "for i in range(n):", "    print(i)"]
}
```

**explanation**

```text
n is stored before the loop. range(2) gives 0 and 1.
```

**explanation_translation**

```text
n disimpan sebelum loop. range(2) memberi 0 dan 1.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this loop?
```

**question_translation**

```text
Baris mana yang berisi bug pada loop ini?
```

**options**

```json
[
  "for i in range(3)",
  "    print(i)"
]
```

**answer_key**

```json
{ "line": 1 }
```

**explanation**

```text
Line 1 is missing the colon. The for line must end with :.
```

**explanation_translation**

```text
Baris 1 kehilangan titik dua. Baris for harus diakhiri :.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this print loop?
```

**question_translation**

```text
Baris mana yang berisi bug pada loop tampilan ini?
```

**options**

```json
[
  "for i in range(3):",
  "print(i)"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 has no indent. The body of the loop needs four spaces.
```

**explanation_translation**

```text
Baris 2 tidak punya indent. Badan loop butuh empat spasi.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
