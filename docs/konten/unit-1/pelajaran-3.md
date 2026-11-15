# Unit 1 · Pelajaran 3 — Using Variables

Draf issue #9. Tingkat terjemahan unit: `full`. Belum dimasukkan ke panel admin.

| Field | Nilai |
|---|---|
| Unit | Pengenalan Python (`position` 1, `translation_level` `full`) |
| `title` | Using Variables |
| `position` | 3 |

Tujuan: menyimpan nilai dengan `=`, menampilkan variabel, dan memakai identifier yang valid.

## Materi (`content`)

```md
# Using Variables

A variable is a name that stores a value. You create one by writing the name, an equals sign, and the value. You assign the value with =. The equals sign stores the value under that name.

    name = "Budi"

The variable is name. The value is the string "Budi". The name itself is an identifier. An identifier uses letters, digits, and underscores. It must start with a letter. user_name is a valid identifier. my name is not valid, because it has a space. 2score is not valid, because it starts with a digit. The - sign is not allowed, so user-name is not valid either.

Capital letters matter. name and Name are two different variables. If you assign a value to name and later write Name, Python does not find it.

To show a variable, pass the identifier to print without quotes.

    print(name)

This shows Budi, the value stored in name. print("name") shows the word name, because the quotes make a string.

You can assign a new value to the same variable. A variable holds one value at a time. The new value replaces the old one.

    score = 10
    score = 12
    print(score)

The program shows 12. Assign a variable before you use it. If you print a name that was never stored, the program stops with an error. The example assigns a name and a score, prints both values, then assigns a new score and prints that value.
```

Jumlah kata: 241

## Terjemahan materi (`content_translation`)

```md
# Memakai Variabel

Variable adalah nama yang menyimpan value. Variable dibuat dengan menulis nama, tanda sama dengan, dan value. Tanda = dipakai untuk assign, yaitu menyimpan value di bawah nama itu.

    name = "Budi"

Variable pada contoh itu adalah name. Value-nya adalah string "Budi". Nama itu disebut identifier. Identifier memakai huruf, angka, dan garis bawah, dan harus diawali huruf. user_name valid. my name tidak valid karena berisi spasi. 2score tidak valid karena diawali angka. Tanda hubung tidak boleh, jadi user-name tidak valid.

Identifier membedakan huruf besar dan huruf kecil. name dan Name adalah dua variable yang berbeda. Bila value di-assign ke name, menulis Name tidak menemukan variable itu.

Untuk menampilkan variable, tulis identifier di dalam print tanpa tanda kutip.

    print(name)

Baris itu menampilkan Budi, yaitu value yang tersimpan di name. print("name") menampilkan kata name, karena tanda kutip membuat string.

Variable yang sama bisa di-assign lagi. Satu variable menyimpan satu value pada satu waktu. Value yang baru mengganti value yang lama.

    score = 10
    score = 12
    print(score)

Program menampilkan 12. Assign dulu, baru pakai. print pada nama yang belum disimpan membuat program berhenti karena error. Contoh menyimpan name dan score, menampilkan keduanya, lalu menyimpan score yang baru dan menampilkannya lagi.
```

## Contoh kode (`code_example`)

```python
name = "Budi"
score = 10
print(name)
print(score)

score = 12
print(score)
```

Output:

```text
Budi
10
12
```

## Istilah

| term | slug | meaning | definition | example |
|---|---|---|---|---|
| variable | variable | variabel | A name that stores a value. | name = "Budi" |
| assign | assign | memberi nilai | To store a value in a variable using =. | score = 10 |
| value | value | nilai | The data stored in a variable. | "Budi" in name = "Budi" |
| identifier | identifier | pengenal | The name of a variable. | user_name |

## Soal

### Soal 1 — multiple_choice

**question**

```text
What does name = "Budi" do?
```

**question_translation**

```text
Apa yang dilakukan name = "Budi"?
```

**options**

```json
[
  "Prints the text Budi",
  "Stores the text Budi in the variable name",
  "Writes a comment",
  "Deletes the variable name"
]
```

**answer_key**

```json
{ "index": 1 }
```

**explanation**

```text
The equals sign assigns the string "Budi" to the variable name. It does not print it.
```

**explanation_translation**

```text
Tanda sama dengan meng-assign string "Budi" ke variable name. Baris itu tidak menampilkannya.
```

### Soal 2 — multiple_choice

**question**

```text
Which line uses a valid identifier?
```

**question_translation**

```text
Baris mana yang memakai identifier yang valid?
```

**options**

```json
[
  "my name = \"Ana\"",
  "2score = 10",
  "user_name = \"Ana\"",
  "user-name = \"Ana\""
]
```

**answer_key**

```json
{ "index": 2 }
```

**explanation**

```text
user_name uses letters and an underscore. A space, a leading digit, and a - sign are not allowed.
```

**explanation_translation**

```text
user_name memakai huruf dan garis bawah. Spasi, angka di depan, dan tanda hubung tidak diperbolehkan.
```

### Soal 3 — fill_blank

**question**

```text
Complete the line so the variable name stores the text Ana. The blank is the string, including the quotes.
name = ___
```

**question_translation**

```text
Lengkapi baris agar variable name menyimpan teks Ana. Bagian kosong adalah string, termasuk tanda kutip.
```

**options**

```json
null
```

**answer_key**

```json
{ "answer": [["\"Ana\"", "'Ana'"]] }
```

**explanation**

```text
Ana is text, so the value is a string. "Ana" and 'Ana' are both correct.
```

**explanation_translation**

```text
Ana adalah teks, jadi value-nya string. "Ana" dan 'Ana' sama-sama benar.
```

### Soal 4 — fill_blank

**question**

```text
Complete the line so it shows the value stored in name. The blank is the function name.
___(name)
```

**question_translation**

```text
Lengkapi baris agar menampilkan value yang tersimpan di name. Bagian kosong adalah nama function.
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
print(name) shows the stored value. The identifier is not inside quotes.
```

**explanation_translation**

```text
print(name) menampilkan value yang tersimpan. Identifier tidak berada di dalam tanda kutip.
```

### Soal 5 — arrange_code

**question**

```text
Arrange the lines so the program stores a name and then prints it.
```

**question_translation**

```text
Susun baris agar program menyimpan nama lalu menampilkannya.
```

**options**

```json
[
  "print(name)",
  "name = \"Budi\""
]
```

**answer_key**

```json
{
  "position": ["name = \"Budi\"", "print(name)"]
}
```

**explanation**

```text
Assign name before you print it. The other order looks for name before it exists.
```

**explanation_translation**

```text
Assign name sebelum ditampilkan. Urutan sebaliknya mencari name sebelum variable itu ada.
```

### Soal 6 — arrange_code

**question**

```text
Arrange the lines so the program sets score to 10, changes it to 12, then prints the new value.
```

**question_translation**

```text
Susun baris agar program mengisi score dengan 10, mengubahnya menjadi 12, lalu menampilkan value yang baru.
```

**options**

```json
[
  "print(score)",
  "score = 12",
  "score = 10"
]
```

**answer_key**

```json
{
  "position": ["score = 10", "score = 12", "print(score)"]
}
```

**explanation**

```text
The last value you assign is the value that gets printed. Printing after score = 12 shows 12.
```

**explanation_translation**

```text
Value yang di-assign terakhir itulah yang ditampilkan. print setelah score = 12 menampilkan 12.
```

### Soal 7 — find_bug

**question**

```text
Which line contains the bug in this name program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program nama ini?
```

**options**

```json
[
  "name = \"Budi\"",
  "print(name)",
  "print(nama)",
  "print(\"Done\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 spells the identifier nama. The assigned name is name. The two identifiers are different.
```

**explanation_translation**

```text
Baris 3 menulis identifier nama. Yang di-assign adalah name. Kedua identifier itu berbeda.
```

### Soal 8 — find_bug

**question**

```text
Which line contains the bug in this city program?
```

**question_translation**

```text
Baris mana yang berisi bug pada program kota ini?
```

**options**

```json
[
  "city = \"Jambi\"",
  "print(city)",
  "print(City)",
  "print(\"OK\")"
]
```

**answer_key**

```json
{ "line": 3 }
```

**explanation**

```text
Line 3 uses City. Capital letters matter, so City is not the variable city.
```

**explanation_translation**

```text
Baris 3 memakai City. Identifier membedakan huruf besar dan kecil, jadi City bukan variable city.
```

## Peninjauan silang

- [ ] Contoh dijalankan dengan Python 3 dan output sesuai
- [ ] Urutan `arrange_code` dijalankan dan hasilnya sesuai soal
- [ ] Program `find_bug` gagal, lalu jalan setelah baris bug diperbaiki
- [ ] Kunci jawaban dicek orang lain
- [ ] Bahasa Inggris dan terjemahan Indonesia dicek orang lain
