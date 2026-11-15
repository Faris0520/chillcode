# Unit 4 · Pelajaran 1: Defining a Function

Draf lanjutan issue #9. Tingkat terjemahan unit: `minimal`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Fungsi dan List (`position` 4, `translation_level` `minimal`) |
| `title` | Defining a Function |
| `position` | 1 |

Tujuan: menulis `def`, memanggil function, dan menjorokkan badan function. Istilah `function` dipakai ulang dari Unit 1. Jangan isi field terjemahan di admin.

## Materi (`content`)

```md
# Defining a Function

You already know one function: print. You can also define your own. define means write the function with def. The name comes next, then parentheses, then a colon.

    def greet():
        print("Hello, ChillCode")

The indented line is the body. The body is the work the function does. It sits four spaces to the right, the same indent you used for if and for.

Writing def does not run the body. You call the function to run it. A call is the name plus parentheses.

    greet()

That call runs the body, so the output is Hello, ChillCode. A second call runs the body again.

Define the function before you call it. If the call comes first, Python does not know the name yet and the program stops.

The name after def must match the name in the call. greet and Greet are different names. Capital letters matter here, just as they do for a variable.

The example defines greet and calls it twice. Each call prints one line. Read the indent of the body before you start the practice.
```

Jumlah kata: 177

## Terjemahan

Tingkat unit `minimal`. Kosongkan `content_translation`, `question_translation`, dan `explanation_translation` di admin. Arti Indonesia hanya ada di `meaning` pada tabel istilah.

## Contoh kode (`code_example`)

```python
def greet():
    print("Hello, ChillCode")

greet()
greet()
```

Output:

```text
Hello, ChillCode
Hello, ChillCode
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| define | define | mendefinisikan | To write a function with def. | def greet(): |
| call | call | pemanggilan | Using a function name with parentheses so its body runs. | greet() |
| body | body | badan | The indented lines inside a function. | print("Hello, ChillCode") |

Tautkan juga istilah yang sudah ada: `function`. Jangan buat baris `function` baru.

## Soal

### Soal 1: multiple_choice

**question**

```text
What does def do?
```

**options**

```json
[
  "Runs the function immediately",
  "Defines a function",
  "Prints a value",
  "Starts a comment"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
def defines a function. The body does not run until you call the function.
```

### Soal 2: multiple_choice

**question**

```text
What is a call?
```

**options**

```json
[
  "The indented body",
  "The function name followed by parentheses",
  "A comment above def",
  "A number stored in a variable"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
A call uses the name and parentheses, such as greet(). That runs the body.
```

### Soal 3: fill_blank

**question**

```text
Type only the keyword that defines a function.
___ greet():
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["def"]] }
```

**explanation**

```text
def starts a function definition. The name greet comes next.
```

### Soal 4: fill_blank

**question**

```text
Type only the name that calls the function defined as greet.
___()
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["greet"]] }
```

**explanation**

```text
greet() is the call. The name must match def greet, including the small g.
```

### Soal 5: arrange_code

**question**

```text
Arrange the lines so the program defines greet and then calls it once.
```

**options**

```json
[
  "greet()",
  "    print(\"Hello\")",
  "def greet():"
]
```

**answer_key**

```json
{
  "position": ["def greet():", "    print(\"Hello\")", "greet()"]
}
```

**explanation**

```text
def comes first, then the indented body, then the call. The call prints Hello.
```

### Soal 6: arrange_code

**question**

```text
Arrange the lines so the program prints Start, defines greet, then calls greet.
```

**options**

```json
[
  "greet()",
  "    print(\"Hello\")",
  "def greet():",
  "print(\"Start\")"
]
```

**answer_key**

```json
{
  "position": ["print(\"Start\")", "def greet():", "    print(\"Hello\")", "greet()"]
}
```

**explanation**

```text
Start is printed first. greet is defined before the call, so the second line of output is Hello.
```

### Soal 7: find_bug

**question**

```text
Which line contains the bug in this function?
```

**options**

```json
[
  "def greet():",
  "print(\"Hello\")",
  "greet()"
]
```

**answer_key**

```json
{ "line": 2 }
```

**explanation**

```text
Line 2 is the body, but it has no indent. The body needs four spaces.
```

### Soal 8: find_bug

**question**

```text
Which line contains the bug in this call?
```

**options**

```json
[
  "def greet():",
  "    print(\"Hello\")",
  "Greet()"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 uses Greet. The defined name is greet. Capital letters matter.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dicek orang lain
- [ ] Field terjemahan tidak diisi di admin
