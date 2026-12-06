<?php

namespace Database\Seeders\Content;

use App\Enums\QuestionType;
use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class Unit1Seeder extends Seeder
{
    public function run(): void
    {
        $unit = Unit::query()->updateOrCreate(
            ['position' => 1],
            [
                'title' => 'Variables, Data Types & Basic I/O',
                'description' => 'Sintaks dasar, print, variabel, tipe data, casting, dan input pengguna.',
                'translation_level' => TranslationLevel::Full,
            ],
        );

        foreach ($this->lessons() as $lessonData) {
            $lesson = Lesson::query()->updateOrCreate(
                [
                    'unit_id' => $unit->id,
                    'position' => $lessonData['position'],
                ],
                [
                    'title' => $lessonData['title'],
                    'content' => $lessonData['content'],
                    'content_translation' => $lessonData['content_translation'],
                    'code_example' => $lessonData['code_example'],
                ],
            );

            $termIds = [];

            foreach ($lessonData['terms'] as $termData) {
                $term = Term::query()->updateOrCreate(
                    ['term' => $termData['term']],
                    [
                        'slug' => Str::slug($termData['term']),
                        'meaning' => $termData['meaning'],
                        'definition' => $termData['definition'],
                        'example' => $termData['example'],
                    ],
                );

                $termIds[] = $term->id;
            }

            $lesson->terms()->sync($termIds);

            $positions = [];

            foreach ($lessonData['questions'] as $questionData) {
                $positions[] = $questionData['position'];

                Question::query()->updateOrCreate(
                    [
                        'lesson_id' => $lesson->id,
                        'position' => $questionData['position'],
                    ],
                    $questionData,
                );
            }

            Question::query()
                ->where('lesson_id', $lesson->id)
                ->whereNotIn('position', $positions)
                ->delete();
        }
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function lessons(): array
    {
        return [
            $this->lesson1(),
            $this->lesson2(),
            $this->lesson3(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function lesson1(): array
    {
        return [
            'position' => 1,
            'title' => 'Print, Output & Basic Syntax',
            'content' => <<<'MD'
# Print, Output & Basic Syntax

Python executes code line by line from top to bottom. Every programming language has **syntax**: rules for writing valid code.

Use the built-in `print()` function to display **output** on the screen. Text must be wrapped in single (`'...'`) or double (`"..."`) quotes, and commas inside `print()` automatically separate items with one space. Start a single-line comment with `#`; Python ignores comments when running your program.

**Common Mistakes:**
- Writing `Print("Hi")` with a capital `P` (Python is case-sensitive; use lowercase `print`).
- Forgetting the closing quote, such as `print("Hello)`, which causes a `SyntaxError`.
MD,
            'content_translation' => <<<'MD'
# Print, Keluaran & Sintaks Dasar

Python menjalankan kode baris demi baris dari atas ke bawah. Setiap bahasa pemrograman memiliki **sintaks**: aturan untuk menulis kode yang valid.

Gunakan fungsi bawaan `print()` untuk menampilkan **keluaran** di layar. Teks harus dibungkus tanda kutip tunggal (`'...'`) atau ganda (`"..."`), dan koma di dalam `print()` otomatis memisahkan item dengan satu spasi. Awali komentar satu baris dengan `#`; Python mengabaikan komentar saat menjalankan program.

**Kesalahan Umum:**
- Menulis `Print("Hi")` dengan huruf kapital `P` (Python peka huruf besar-kecil; gunakan `print` huruf kecil).
- Lupa menutup tanda kutip, seperti `print("Hello)`, yang menyebabkan `SyntaxError`.
MD,
            'code_example' => "# Display a greeting message\nprint(\"Hello, ChillCode!\")\nprint(2026)\nprint(\"Score:\", 100)\n",
            'terms' => [
                [
                    'term' => 'syntax',
                    'meaning' => 'sintaks / aturan penulisan kode',
                    'definition' => 'Rules that define valid code structure.',
                    'example' => 'Python checks your code ___ before running the program.',
                ],
                [
                    'term' => 'print',
                    'meaning' => 'mencetak (ke layar)',
                    'definition' => 'Built-in function to display text or values to the console.',
                    'example' => 'Use the ___ function to display a message in the console.',
                ],
                [
                    'term' => 'output',
                    'meaning' => 'keluaran',
                    'definition' => 'Information displayed or produced by a program.',
                    'example' => 'The expected ___ of `print(2 + 3)` is `5`.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which function displays text as output on the screen?',
                    'question_translation' => 'Fungsi mana yang menampilkan teks sebagai keluaran di layar?',
                    'options' => [
                        'show()',
                        'print()',
                        'echo()',
                        'write()',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'print() is Python\'s built-in function to display output.',
                    'explanation_translation' => 'print() adalah fungsi bawaan Python untuk menampilkan keluaran.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What is the output of `print("Python", 3)`?',
                    'question_translation' => 'Apa keluaran dari `print("Python", 3)`?',
                    'options' => [
                        'Python3',
                        'Python 3',
                        'Python, 3',
                        'SyntaxError',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Commas in print() separate items with a single space.',
                    'explanation_translation' => 'Koma di dalam print() memisahkan item dengan satu spasi.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to print the word Ready.\n___(\"Ready\")",
                    'question_translation' => 'Lengkapi kode untuk mencetak kata Ready.',
                    'options' => null,
                    'answer_key' => ['answer' => [['print']]],
                    'explanation' => 'Python is case-sensitive, so print must be lowercase.',
                    'explanation_translation' => 'Python peka huruf besar-kecil, jadi print harus huruf kecil semua.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Add the symbol that starts a single-line comment in Python.\n___ This is a note",
                    'question_translation' => 'Tambahkan simbol untuk memulai komentar satu baris di Python.',
                    'options' => null,
                    'answer_key' => ['answer' => [['#']]],
                    'explanation' => 'Python ignores any text after # on the same line.',
                    'explanation_translation' => 'Python mengabaikan teks setelah # pada baris yang sama.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines so the comment explains the output statement below it.',
                    'question_translation' => 'Susun baris agar komentar menjelaskan perintah cetak di bawahnya.',
                    'options' => [
                        'print("Done")',
                        '# Show welcome text',
                        'print("Welcome")',
                    ],
                    'answer_key' => [
                        'position' => [
                            '# Show welcome text',
                            'print("Welcome")',
                            'print("Done")',
                        ],
                    ],
                    'explanation' => 'Comments sit above the code they describe, followed by Welcome then Done.',
                    'explanation_translation' => 'Komentar diletakkan di atas kode yang dijelaskan, lalu mencetak Welcome dan Done.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to print a header, a calculation, and a closing line.',
                    'question_translation' => 'Susun baris untuk mencetak judul, hasil hitung, dan penutup.',
                    'options' => [
                        'print("End")',
                        'print(10 + 5)',
                        'print("Start")',
                    ],
                    'answer_key' => [
                        'position' => [
                            'print("Start")',
                            'print(10 + 5)',
                            'print("End")',
                        ],
                    ],
                    'explanation' => 'Python runs statements from top to bottom: Start, calculation, then End.',
                    'explanation_translation' => 'Python menjalankan perintah dari atas ke bawah: Start, hitungan, lalu End.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line with a syntax error in the print statement.',
                    'question_translation' => 'Ketuk baris yang memiliki kesalahan sintaks pada perintah print.',
                    'options' => [
                        '# Greeting program',
                        'Print("Hello")',
                        'print("World")',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Print with a capital P is invalid; use lowercase print.',
                    'explanation_translation' => 'Print dengan huruf kapital P tidak valid; gunakan print huruf kecil.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line with an unclosed text quote.',
                    'question_translation' => 'Ketuk baris yang memiliki tanda kutip teks yang belum ditutup.',
                    'options' => [
                        'print("Line 1")',
                        'print("Line 2)',
                        'print("Line 3")',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Every opening quote " must have a matching closing quote ".',
                    'explanation_translation' => 'Setiap tanda kutip buka " harus ditutup dengan ".',
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function lesson2(): array
    {
        return [
            'position' => 2,
            'title' => 'Variables & Assignment',
            'content' => <<<'MD'
# Variables & Assignment

A **variable** is a named container that stores a **value** in memory. Python creates a variable the moment you first **assign** a value to it using `=`. You can reassign a variable to a new value anytime; the new value replaces the old one.

**Naming Rules:**
- Names must start with a letter or `_`, never with a number.
- Names cannot contain spaces or `-`, and they are case-sensitive (`age` != `Age`).

**Common Mistakes:**
- Starting a variable name with a digit, such as `1st_score = 90`.
- Wrapping a variable name in quotes: `print("semester")` prints the word `semester`, not its stored value.
MD,
            'content_translation' => <<<'MD'
# Variabel & Penetapan Nilai

**Variabel** adalah wadah bernama untuk menyimpan sebuah **nilai** di memori. Python otomatis membuat variabel saat kamu pertama kali **menetapkan** nilainya memakai `=`. Kamu bisa menetapkan ulang nilai baru ke variabel kapan saja; nilai baru akan menggantikan nilai lama.

**Aturan Penamaan:**
- Nama harus diawali huruf atau `_`, tidak boleh diawali angka.
- Nama tidak boleh mengandung spasi atau `-`, dan peka huruf besar-kecil (`age` != `Age`).

**Kesalahan Umum:**
- Mengawali nama variabel dengan angka, seperti `1st_score = 90`.
- Membungkus nama variabel dengan tanda kutip: `print("semester")` mencetak kata `semester`, bukan nilai yang tersimpan.
MD,
            'code_example' => "student_name = \"Rina\"\nsemester = 1\nsemester = 2  # Update value\nprint(student_name)\nprint(semester)\n",
            'terms' => [
                [
                    'term' => 'variable',
                    'meaning' => 'variabel',
                    'definition' => 'A named container that stores a value in memory.',
                    'example' => 'Create a ___ named `score` to store the student\'s grade.',
                ],
                [
                    'term' => 'assign',
                    'meaning' => 'menetapkan (nilai)',
                    'definition' => 'To store a value into a variable using =.',
                    'example' => 'Use the `=` symbol to ___ a value to a variable.',
                ],
                [
                    'term' => 'value',
                    'meaning' => 'nilai',
                    'definition' => 'The actual data stored inside a variable.',
                    'example' => 'In `age = 19`, the number `19` is the ___.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which variable name is valid in Python?',
                    'question_translation' => 'Nama variabel mana yang valid di Python?',
                    'options' => [
                        '2nd_score',
                        'student-name',
                        'student_age',
                        'my score',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'Variable names cannot start with digits, use hyphens, or contain spaces.',
                    'explanation_translation' => 'Nama variabel tidak boleh diawali angka, memakai tanda hubung -, atau spasi.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does this code output? `x = 4` then `x = 9` then `print(x)`',
                    'question_translation' => 'Apa keluaran kode ini? `x = 4` lalu `x = 9` lalu `print(x)`',
                    'options' => [
                        '4',
                        '9',
                        '4 9',
                        '13',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Reassigning x = 9 replaces the previous value 4.',
                    'explanation_translation' => 'Menetapkan ulang x = 9 menggantikan nilai sebelumnya 4.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Assign the value 100 to the variable points.\npoints ___ 100",
                    'question_translation' => 'Tetapkan nilai 100 ke variabel points.',
                    'options' => null,
                    'answer_key' => ['answer' => [['=']]],
                    'explanation' => 'A single equals sign = assigns a value to a variable.',
                    'explanation_translation' => 'Satu tanda sama dengan = menetapkan nilai ke variabel.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Fill in the variable name to print the stored city.\ncity = \"Jambi\"\nprint(___)",
                    'question_translation' => 'Isi nama variabel untuk mencetak kota yang tersimpan.',
                    'options' => null,
                    'answer_key' => ['answer' => [['city']]],
                    'explanation' => 'Pass the variable name city without quotes to print its value.',
                    'explanation_translation' => 'Tulis nama variabel city tanpa tanda kutip untuk mencetak nilainya.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to assign a price, add tax, and print the total.',
                    'question_translation' => 'Susun kode untuk menetapkan harga, menambah pajak, lalu mencetak total.',
                    'options' => [
                        'print(total)',
                        'price = 50',
                        'total = price + 5',
                    ],
                    'answer_key' => [
                        'position' => [
                            'price = 50',
                            'total = price + 5',
                            'print(total)',
                        ],
                    ],
                    'explanation' => 'price must be assigned before total uses it, and total before print().',
                    'explanation_translation' => 'price harus dibuat sebelum total memakainya, lalu cetak total.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to build and print a full greeting.',
                    'question_translation' => 'Susun kode untuk menyusun dan mencetak sapaan lengkap.',
                    'options' => [
                        'msg = "Hi " + name',
                        'print(msg)',
                        'name = "Dika"',
                    ],
                    'answer_key' => [
                        'position' => [
                            'name = "Dika"',
                            'msg = "Hi " + name',
                            'print(msg)',
                        ],
                    ],
                    'explanation' => 'Define name first, build msg using name, then print msg.',
                    'explanation_translation' => 'Buat name dulu, susun msg memakai name, lalu cetak msg.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that uses an invalid variable name.',
                    'question_translation' => 'Ketuk baris yang menggunakan nama variabel tidak valid.',
                    'options' => [
                        'user_id = 10',
                        '1st_place = "Ana"',
                        'print(user_id)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Variable names cannot begin with a number like 1.',
                    'explanation_translation' => 'Nama variabel tidak boleh diawali angka seperti 1.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that tries to print an undefined variable.',
                    'question_translation' => 'Ketuk baris yang mencoba mencetak variabel yang belum didefinisikan.',
                    'options' => [
                        'score = 80',
                        'bonus = 5',
                        'print(Score)',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'Score with a capital S is different from score.',
                    'explanation_translation' => 'Score dengan huruf kapital S berbeda dari score.',
                ],
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function lesson3(): array
    {
        return [
            'position' => 3,
            'title' => 'Data Types, Casting & User Input',
            'content' => <<<'MD'
# Data Types, Casting & User Input

Python has built-in data types: **string** (`str`, text in quotes), **integer** (`int`, whole numbers), and **float** (decimal numbers).

The `input()` function pauses the program and reads text typed by the user. Remember that `input()` always returns a **string**. To do math with user **input**, convert the string using casting: `int("20")` becomes `20`, and `float("3.5")` becomes `3.5`.

**Common Mistakes:**
- Adding a string and an integer directly (`"19" + 1`) raises a `TypeError`.
- Casting non-numeric text (`int("ten")`) raises a `ValueError`.
MD,
            'content_translation' => <<<'MD'
# Tipe Data, Casting & Masukan Pengguna

Python memiliki tipe data bawaan: **string** (`str`, teks berkutip), **integer** (`int`, bilangan bulat), dan **float** (bilangan desimal).

Fungsi `input()` menghentikan program sejenak untuk membaca ketikan pengguna. Ingat bahwa `input()` selalu mengembalikan **string**. Untuk menghitung angka dari **masukan** pengguna, ubah tipenya dengan casting: `int("20")` menjadi `20`, dan `float("3.5")` menjadi `3.5`.

**Kesalahan Umum:**
- Menjumlahkan string dan integer secara langsung (`"19" + 1`) memicu `TypeError`.
- Mengubah teks non-angka (`int("ten")`) memicu `ValueError`.
MD,
            'code_example' => "name = input(\"Name: \")\nraw_age = input(\"Age: \")\nage = int(raw_age)\ngpa = 3.85\n\nprint(\"Hi\", name)\nprint(\"Next year:\", age + 1)\nprint(\"GPA:\", gpa)\n",
            'terms' => [
                [
                    'term' => 'string',
                    'meaning' => 'string / teks',
                    'definition' => 'A sequence of characters enclosed in quotes.',
                    'example' => 'Wrap text in quotes to create a ___ in Python.',
                ],
                [
                    'term' => 'integer',
                    'meaning' => 'bilangan bulat',
                    'definition' => 'A whole number without a decimal point.',
                    'example' => 'The number `42` is an ___ data type.',
                ],
                [
                    'term' => 'float',
                    'meaning' => 'bilangan desimal',
                    'definition' => 'A number that contains a decimal point.',
                    'example' => 'Use a ___ to represent decimal values like `3.75`.',
                ],
                [
                    'term' => 'input',
                    'meaning' => 'masukan (dari pengguna)',
                    'definition' => 'Data received from the user via input().',
                    'example' => 'The `input()` function reads user ___ as a string.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What data type is returned by `input("Enter age: ")` even if the user types `20`?',
                    'question_translation' => 'Tipe data apa yang dikembalikan `input("Enter age: ")` walau pengguna mengetik `20`?',
                    'options' => [
                        'integer',
                        'float',
                        'string',
                        'boolean',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'input() always returns user input as a string.',
                    'explanation_translation' => 'input() selalu mengembalikan masukan pengguna sebagai string.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which value is a `float` in Python?',
                    'question_translation' => 'Nilai mana yang bertipe `float` di Python?',
                    'options' => [
                        '42',
                        '"3.14"',
                        '3.14',
                        'True',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => '3.14 has a decimal point without quotes, making it a float.',
                    'explanation_translation' => '3.14 memiliki titik desimal tanpa tanda kutip sehingga bertipe float.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Convert the string \"25\" into an integer.\nnum = ___(\"25\")",
                    'question_translation' => 'Ubah string "25" menjadi bilangan bulat (integer).',
                    'options' => null,
                    'answer_key' => ['answer' => [['int']]],
                    'explanation' => 'int() converts a numeric string into an integer.',
                    'explanation_translation' => 'int() mengubah string angka menjadi integer.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Use the built-in function to read text from the user.\nmajor = ___(\"Major: \")",
                    'question_translation' => 'Gunakan fungsi bawaan untuk membaca teks dari pengguna.',
                    'options' => null,
                    'answer_key' => ['answer' => [['input']]],
                    'explanation' => 'input() prompts the user and returns the typed text.',
                    'explanation_translation' => 'input() meminta masukan pengguna dan mengembalikan teksnya.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to read an age, convert it to an integer, and add 1.',
                    'question_translation' => 'Susun baris untuk membaca usia, mengubahnya ke integer, dan menambah 1.',
                    'options' => [
                        'print(age + 1)',
                        'raw = input("Age: ")',
                        'age = int(raw)',
                    ],
                    'answer_key' => [
                        'position' => [
                            'raw = input("Age: ")',
                            'age = int(raw)',
                            'print(age + 1)',
                        ],
                    ],
                    'explanation' => 'Read the string first, cast it with int(), then perform addition.',
                    'explanation_translation' => 'Baca string dulu, ubah dengan int(), lalu lakukan penjumlahan.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to convert a decimal string to float and double it.',
                    'question_translation' => 'Susun baris untuk mengubah string desimal ke float lalu mengalikannya dengan 2.',
                    'options' => [
                        'price = float(text)',
                        'print(price * 2)',
                        'text = "2.5"',
                    ],
                    'answer_key' => [
                        'position' => [
                            'text = "2.5"',
                            'price = float(text)',
                            'print(price * 2)',
                        ],
                    ],
                    'explanation' => 'Define text, convert to float, then multiply and print.',
                    'explanation_translation' => 'Buat text, ubah ke float, lalu kalikan dan cetak.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that causes a `TypeError` when adding a string and an integer.',
                    'question_translation' => 'Ketuk baris yang menyebabkan `TypeError` saat menjumlahkan string dan integer.',
                    'options' => [
                        'age = "19"',
                        'next_age = age + 1',
                        'print(next_age)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'You cannot add a string ("19") and an integer (1) without int(age).',
                    'explanation_translation' => 'Tidak bisa menjumlahkan string ("19") dan integer (1) tanpa int(age).',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that fails to convert a non-numeric string into an integer.',
                    'question_translation' => 'Ketuk baris yang gagal mengubah string bukan angka menjadi integer.',
                    'options' => [
                        'a = int("10")',
                        'b = int("ten")',
                        'print(a + b)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => '"ten" contains letters, so int("ten") raises a ValueError.',
                    'explanation_translation' => '"ten" berisi huruf sehingga int("ten") memicu ValueError.',
                ],
            ],
        ];
    }
}
