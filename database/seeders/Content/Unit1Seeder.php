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
                'title' => 'Pengenalan Python',
                'description' => 'Program pertama, print, dan variabel.',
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
            'title' => 'Your First Program',
            'content' => <<<'MD'
# Your First Program

Python is a beginner-friendly programming language with clean and simple syntax. To show text on the screen, use the built-in `print()` function. Text must be placed inside quotes (`"..."` or `'...'`), which is called a **string**. You can also write notes using `#` called a **comment**—Python ignores comments when running your code.
MD,
            'content_translation' => <<<'MD'
# Program Pertamamu

Python adalah bahasa pemrograman yang ramah pemula dengan sintaksis yang bersih dan sederhana. Untuk menampilkan teks di layar, gunakan fungsi bawaan `print()`. Teks harus diletakkan di dalam tanda kutip (`"..."` atau `'...'`), yang disebut **string**. Kamu juga bisa menulis catatan menggunakan `#` yang disebut **komentar**—Python mengabaikan komentar saat menjalankan kodemu.
MD,
            'code_example' => "# Show a welcome message\nprint(\"Hello, ChillCode!\")\nprint(\"Welcome to Python\")\n",
            'terms' => [
                [
                    'term' => 'print',
                    'meaning' => 'cetak / tampilkan',
                    'definition' => 'A built-in Python function used to display output on the screen.',
                    'example' => 'print("Hello") displays Hello on the screen.',
                ],
                [
                    'term' => 'string',
                    'meaning' => 'teks / string',
                    'definition' => 'A piece of text enclosed in single or double quotes.',
                    'example' => '"ChillCode" is a string.',
                ],
                [
                    'term' => 'output',
                    'meaning' => 'keluaran',
                    'definition' => 'Data or text displayed by a program when it runs.',
                    'example' => 'The print() function produces output.',
                ],
                [
                    'term' => 'comment',
                    'meaning' => 'komentar',
                    'definition' => 'A note in code starting with # that Python ignores during execution.',
                    'example' => '# This line is a comment.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does the `print()` function do?',
                    'question_translation' => 'Apa yang dilakukan fungsi `print()`?',
                    'options' => [
                        'Reads input from the keyboard',
                        'Displays output on the screen',
                        'Stores a value in a variable',
                        'Stops the program',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'The print() function displays text or values as output on the screen.',
                    'explanation_translation' => 'Fungsi print() menampilkan teks atau nilai sebagai keluaran (output) di layar.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What is a string?',
                    'question_translation' => 'Apa itu string?',
                    'options' => [
                        'A piece of text in quotes',
                        'A whole number',
                        'An error message',
                        'A Python file',
                    ],
                    'answer_key' => ['index' => 0],
                    'explanation' => 'A string is text wrapped in single quotes (\'...\') or double quotes ("...").',
                    'explanation_translation' => 'String adalah teks yang dibungkus tanda kutip tunggal (\'...\') atau tanda kutip ganda ("...").',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to show Hi on the screen.\n___(\"Hi\")",
                    'question_translation' => 'Lengkapi kode agar Hi tampil di layar.',
                    'options' => null,
                    'answer_key' => ['answer' => [['print']]],
                    'explanation' => 'Use the print() function in lowercase to display "Hi" on the screen.',
                    'explanation_translation' => 'Gunakan fungsi print() dengan huruf kecil untuk menampilkan "Hi" di layar.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'print("Start")',
                        'print("Middle)',
                        'print("End")',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Line 2 is missing a closing double quote (") after Middle.',
                    'explanation_translation' => 'Baris 2 kekurangan tanda kutip ganda penutup (") setelah kata Middle.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code so it prints Ready, Set, Go on separate lines.',
                    'question_translation' => 'Susun kode agar menampilkan Ready, Set, Go di baris terpisah.',
                    'options' => [
                        'print("Go")',
                        'print("Ready")',
                        'print("Set")',
                    ],
                    'answer_key' => [
                        'position' => [
                            'print("Ready")',
                            'print("Set")',
                            'print("Go")',
                        ],
                    ],
                    'explanation' => 'Python runs lines from top to bottom, so Ready must come first, then Set, then Go.',
                    'explanation_translation' => 'Python menjalankan baris dari atas ke bawah, jadi Ready harus pertama, lalu Set, lalu Go.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which symbol starts a comment in Python?',
                    'question_translation' => 'Simbol mana yang memulai komentar di Python?',
                    'options' => [
                        '//',
                        '#',
                        '/*',
                        '--',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'In Python, any text after # on the same line is treated as a comment.',
                    'explanation_translation' => 'Di Python, teks apa pun setelah simbol # pada baris yang sama dianggap sebagai komentar.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to print the word Hello as a string.\nprint(___)",
                    'question_translation' => 'Lengkapi kode untuk mencetak kata Hello sebagai string.',
                    'options' => null,
                    'answer_key' => ['answer' => [['"Hello"', "'Hello'"]]],
                    'explanation' => 'Text must be wrapped in quotes—either "Hello" or \'Hello\' is a valid string.',
                    'explanation_translation' => 'Teks harus dibungkus tanda kutip—baik "Hello" maupun \'Hello\' adalah string yang valid.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        '# Greet the user',
                        'print("Hello")',
                        'Print("Python")',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'Python is case-sensitive. The function name must be lowercase print(), not Print().',
                    'explanation_translation' => 'Python peka terhadap huruf besar/kecil. Nama fungsinya harus print() huruf kecil, bukan Print().',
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
            'title' => 'Variables & Values',
            'content' => <<<'MD'
# Variables & Values

A **variable** is a named container used to store a **value** in memory. You create a variable using the `=` operator, which is called **assignment**. Variable names can contain letters, numbers, and underscores (`_`), but cannot start with a number or contain spaces. Python is **case-sensitive**, so `age` and `Age` are two different variables.
MD,
            'content_translation' => <<<'MD'
# Variabel & Nilai

**Variabel** adalah wadah bernama untuk menyimpan **nilai** di dalam memori. Kamu membuat variabel menggunakan operator `=`, yang disebut **penugasan nilai** (*assignment*). Nama variabel boleh berisi huruf, angka, dan garis bawah (`_`), tetapi tidak boleh diawali angka atau mengandung spasi. Python bersifat **peka huruf besar/kecil** (*case-sensitive*), sehingga `age` dan `Age` adalah dua variabel yang berbeda.
MD,
            'code_example' => "name = \"Rina\"\nage = 19\nprint(name)\nprint(age)\n",
            'terms' => [
                [
                    'term' => 'variable',
                    'meaning' => 'variabel',
                    'definition' => 'A named storage container in memory that holds a value.',
                    'example' => 'age = 19 creates a variable named age.',
                ],
                [
                    'term' => 'assignment',
                    'meaning' => 'penugasan nilai',
                    'definition' => 'Storing a value into a variable using the = operator.',
                    'example' => 'score = 100 is an assignment.',
                ],
                [
                    'term' => 'value',
                    'meaning' => 'nilai',
                    'definition' => 'The actual data stored inside a variable, such as text or a number.',
                    'example' => 'In name = "Rina", "Rina" is the value.',
                ],
                [
                    'term' => 'case-sensitive',
                    'meaning' => 'peka huruf besar/kecil',
                    'definition' => 'Treating uppercase and lowercase letters as different characters.',
                    'example' => 'name and Name are different in Python.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What is a variable in Python?',
                    'question_translation' => 'Apa itu variabel di Python?',
                    'options' => [
                        'A named container to store a value',
                        'A tool to delete files',
                        'A type of error message',
                        'A symbol for comments',
                    ],
                    'answer_key' => ['index' => 0],
                    'explanation' => 'A variable stores data under a name so you can reuse it later in your code.',
                    'explanation_translation' => 'Variabel menyimpan data dengan sebuah nama agar bisa kamu gunakan kembali nanti di kodemu.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::FillBlank,
                    'question' => "Store the value 10 in the variable score.\nscore ___ 10",
                    'question_translation' => 'Simpan nilai 10 ke dalam variabel score.',
                    'options' => null,
                    'answer_key' => ['answer' => [['=']]],
                    'explanation' => 'Use a single equals sign (=) to assign a value to a variable.',
                    'explanation_translation' => 'Gunakan satu tanda sama dengan (=) untuk memasukkan nilai ke dalam variabel.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which variable name is valid in Python?',
                    'question_translation' => 'Nama variabel mana yang valid di Python?',
                    'options' => [
                        '2name',
                        'first name',
                        'user_name',
                        'my-name',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'Variable names can use letters, numbers, and underscores, but cannot start with a number or use spaces or hyphens.',
                    'explanation_translation' => 'Nama variabel boleh memakai huruf, angka, dan garis bawah (_), tetapi tidak boleh diawali angka atau memakai spasi/tanda hubung.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to store "Rina" in name, print it, then print "Done".',
                    'question_translation' => 'Susun kode untuk menyimpan "Rina" di variabel name, mencetaknya, lalu mencetak "Done".',
                    'options' => [
                        'print("Done")',
                        'name = "Rina"',
                        'print(name)',
                    ],
                    'answer_key' => [
                        'position' => [
                            'name = "Rina"',
                            'print(name)',
                            'print("Done")',
                        ],
                    ],
                    'explanation' => 'You must create the variable name before printing it, and "Done" comes last as requested.',
                    'explanation_translation' => 'Kamu harus membuat variabel name terlebih dahulu sebelum mencetaknya, lalu "Done" di baris terakhir sesuai instruksi.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to print the value stored in age.\nage = 18\nprint(___)",
                    'question_translation' => 'Lengkapi kode untuk menampilkan nilai yang tersimpan di age.',
                    'options' => null,
                    'answer_key' => ['answer' => [['age']]],
                    'explanation' => 'Write the variable name age without quotes so Python prints its value (18).',
                    'explanation_translation' => 'Tulis nama variabel age tanpa tanda kutip agar Python mencetak nilainya (18).',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'name = "Budi"',
                        '1age = 20',
                        'print(name)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Line 2 is invalid because variable names cannot start with a number.',
                    'explanation_translation' => 'Baris 2 tidak valid karena nama variabel tidak boleh diawali dengan angka.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'If `x = 5` and then `x = 8`, what does `print(x)` show?',
                    'question_translation' => 'Jika `x = 5` lalu `x = 8`, apa yang ditampilkan `print(x)`?',
                    'options' => [
                        '5',
                        '8',
                        '58',
                        'x',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Assigning a new value to x replaces the old value, so print(x) displays 8.',
                    'explanation_translation' => 'Memberi nilai baru pada x menggantikan nilai lama, sehingga print(x) menampilkan 8.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'score = 90',
                        'print("Your score:")',
                        'print(Score)',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'Python is case-sensitive. The variable is named score (lowercase), not Score.',
                    'explanation_translation' => 'Python peka huruf besar/kecil. Nama variabelnya adalah score (huruf kecil), bukan Score.',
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
            'title' => 'Basic Data Types',
            'content' => <<<'MD'
# Basic Data Types

Every value in Python has a **data type**. The four most common types are **integer (`int`)** for whole numbers like `10`, **float (`float`)** for decimal numbers like `3.5`, **string (`str`)** for text in quotes like `"Python"`, and **boolean (`bool`)** for `True` or `False`. Use `type()` to check a value's type, and `int()`, `float()`, or `str()` to convert between types.
MD,
            'content_translation' => <<<'MD'
# Tipe Data Dasar

Setiap nilai di Python memiliki **tipe data**. Empat tipe yang paling umum adalah **integer (`int`)** untuk bilangan bulat seperti `10`, **float (`float`)** untuk bilangan desimal seperti `3.5`, **string (`str`)** untuk teks di dalam kutip seperti `"Python"`, dan **boolean (`bool`)** untuk `True` atau `False`. Gunakan `type()` untuk mengecek tipe nilai, serta `int()`, `float()`, atau `str()` untuk mengubah antar tipe data.
MD,
            'code_example' => "age = 20\nprice = 4.5\ncourse = \"Python\"\nis_ready = True\n\nprint(type(age))\nprint(int(\"5\") + 2)\n",
            'terms' => [
                [
                    'term' => 'data type',
                    'meaning' => 'tipe data',
                    'definition' => 'A classification that tells Python what kind of value is stored.',
                    'example' => 'int, float, str, and bool are basic data types.',
                ],
                [
                    'term' => 'integer',
                    'meaning' => 'bilangan bulat',
                    'definition' => 'A whole number without a decimal point.',
                    'example' => '25 is an integer.',
                ],
                [
                    'term' => 'float',
                    'meaning' => 'bilangan desimal',
                    'definition' => 'A number that contains a decimal point.',
                    'example' => '3.14 is a float.',
                ],
                [
                    'term' => 'boolean',
                    'meaning' => 'boolean',
                    'definition' => 'A data type with only two possible values: True or False.',
                    'example' => 'is_ready = True stores a boolean.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which value is an integer (`int`)?',
                    'question_translation' => 'Nilai mana yang merupakan integer (`int`)?',
                    'options' => [
                        '3.14',
                        '"25"',
                        '25',
                        'True',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => '25 is a whole number without quotes or a decimal point, so it is an integer.',
                    'explanation_translation' => '25 adalah bilangan bulat tanpa tanda kutip maupun titik desimal, sehingga bertipe integer.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which two values belong to the boolean (`bool`) type?',
                    'question_translation' => 'Dua nilai mana yang termasuk tipe boolean (`bool`)?',
                    'options' => [
                        'Yes and No',
                        'True and False',
                        '1 and 2',
                        'On and Off',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'In Python, boolean values are strictly True and False with capital first letters.',
                    'explanation_translation' => 'Di Python, nilai boolean hanya True dan False dengan huruf pertama kapital.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to check the data type of score.\nscore = 100\nprint(___(score))",
                    'question_translation' => 'Lengkapi kode untuk memeriksa tipe data dari score.',
                    'options' => null,
                    'answer_key' => ['answer' => [['type']]],
                    'explanation' => 'The built-in type() function returns the data type of a variable or value.',
                    'explanation_translation' => 'Fungsi bawaan type() mengembalikan tipe data dari sebuah variabel atau nilai.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Convert the text \"10\" into an integer.\nnum = ___(\"10\")",
                    'question_translation' => 'Ubah teks "10" menjadi bilangan bulat (integer).',
                    'options' => null,
                    'answer_key' => ['answer' => [['int']]],
                    'explanation' => 'Use int() to convert a numeric string like "10" into an integer.',
                    'explanation_translation' => 'Gunakan int() untuk mengubah string angka seperti "10" menjadi integer.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to convert "5" to an integer, add 3, and print the result.',
                    'question_translation' => 'Susun kode untuk mengubah "5" menjadi integer, menambahkan 3, lalu mencetak hasilnya.',
                    'options' => [
                        'print(total)',
                        'text = "5"',
                        'total = int(text) + 3',
                    ],
                    'answer_key' => [
                        'position' => [
                            'text = "5"',
                            'total = int(text) + 3',
                            'print(total)',
                        ],
                    ],
                    'explanation' => 'Define text first, convert and add 3 into total, then print total.',
                    'explanation_translation' => 'Buat variabel text terlebih dahulu, ubah ke integer dan tambah 3 ke variabel total, lalu cetak total.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'name = "Ani"',
                        'is_active = true',
                        'print(is_active)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Boolean values must start with an uppercase letter: write True, not true.',
                    'explanation_translation' => 'Nilai boolean harus diawali huruf kapital: tulis True, bukan true.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What is the data type of `3.5`?',
                    'question_translation' => 'Apa tipe data dari `3.5`?',
                    'options' => [
                        'int',
                        'float',
                        'str',
                        'bool',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Any number with a decimal point like 3.5 is a float.',
                    'explanation_translation' => 'Setiap angka yang memiliki titik desimal seperti 3.5 bertipe float.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'price = 10.5',
                        'count = "2"',
                        'total = price + count',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'You cannot add a float (10.5) and a string ("2") directly without converting count first.',
                    'explanation_translation' => 'Kamu tidak bisa langsung menjumlahkan float (10.5) dan string ("2") tanpa mengubah count terlebih dahulu.',
                ],
            ],
        ];
    }
}
