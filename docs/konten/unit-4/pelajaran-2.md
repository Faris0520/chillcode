# Unit 4 · Pelajaran 2: Parameters and return

Draf lanjutan issue #9. Tingkat terjemahan unit: `minimal`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Fungsi dan List (`position` 4, `translation_level` `minimal`) |
| `title` | Parameters and return |
| `position` | 2 |

Tujuan: menambah parameter, mengirim argument, dan mengembalikan nilai dengan `return`. Istilah `value` dipakai ulang dari Unit 1.

## Materi (`content`)

```md
# Parameters and return

A function can receive a value. The name inside the parentheses of def is a parameter. It is a variable that exists inside the function.

    def add(a, b):
        return a + b

a and b are parameters. When you call add(2, 3), the value 2 and the value 3 are arguments. An argument is the value you pass in a call. The first argument goes to the first parameter. 2 is stored in a. 3 is stored in b.

return sends a value back to the caller. return a + b sends 5. The call itself becomes that value, so you can print it.

    print(add(2, 3))

The output is 5. print(add(10, 1)) shows 11. The same function works with new arguments.

A call must pass one argument for each parameter. add(2) is an error when add has two parameters, because b has no argument.

return is not the same as print. print shows a value on the screen. return gives a value back so later code can use it. A function can return a number, a string, or another value you already know.

The example defines add with two parameters and prints two calls. Trace each argument into its parameter before you start the practice.
```

Jumlah kata: 205

## Terjemahan

Tingkat unit `minimal`. Kosongkan `content_translation`, `question_translation`, dan `explanation_translation` di admin. Arti Indonesia hanya ada di `meaning` pada tabel istilah.

## Contoh kode (`code_example`)

```python
def add(a, b):
    return a + b

print(add(2, 3))
print(add(10, 1))
```

Output:

```text
5
11
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| parameter | parameter | parameter | A name in the parentheses of def. | a in def add(a, b) |
| argument | argument | argumen | A value passed in a call. | 2 in add(2, 3) |
| return | return | mengembalikan | To send a value back from a function. | return a + b |

Tautkan juga istilah yang sudah ada: `value`. Jangan buat baris `value` baru.

## Soal

### Soal 1: multiple_choice

**question**

```text
In def add(a, b), what is a?
```

**options**

```json
[
  "An argument",
  "A parameter",
  "A comment",
  "The return value 5"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
a is a parameter because it is a name written in the def line.
```

### Soal 2: multiple_choice

**question**

```text
In the call add(2, 3), what is 2?
```

**options**

```json
[
  "A parameter",
  "An argument",
  "A function name",
  "An indent"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
2 is an argument. It is the value passed into the parameter a.
```

### Soal 3: fill_blank

**question**

```text
Type only the keyword that sends the sum back to the caller.
def add(a, b):
    ___ a + b
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["return"]] }
```

**explanation**

```text
return sends a + b back. The caller can print that value.
```

### Soal 4: fill_blank

**question**

```text
Type only the missing argument so this call passes two numbers and prints 5.
print(add(2, ___))
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["3"]] }
```

**explanation**

```text
add(2, 3) returns 5. The second argument is 3.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program defines add and then prints add(2, 3).
```

**options**

```json
[
  "print(add(2, 3))",
  "    return a + b",
  "def add(a, b):"
]
```

**answer_key**

```json
{
  "position": ["def add(a, b):", "    return a + b", "print(add(2, 3))"]
}
```

**explanation**

```text
The function is defined first. The call passes 2 and 3, and return sends back 5.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program defines double and then prints double(4).
```

**options**

```json
[
  "print(double(4))",
  "    return n + n",
  "def double(n):"
]
```

**answer_key**

```json
{
  "position": ["def double(n):", "    return n + n", "print(double(4))"]
}
```

**explanation**

```text
The parameter n receives 4. return n + n sends back 8.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this definition?
```

**options**

```json
[
  "def add(a, b)",
  "    return a + b",
  "print(add(2, 3))"
]
```

**answer_key**

```json
{ "line": 1 }
```

**explanation**

```text
Line 1 is missing the colon. A def line ends with :.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this call?
```

**options**

```json
[
  "def add(a, b):",
  "    return a + b",
  "print(add(2))"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 passes one argument. add has two parameters, so the call needs two arguments.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dicek orang lain
- [ ] Field terjemahan tidak diisi di admin
