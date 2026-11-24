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

class Unit2Seeder extends Seeder
{
    public function run(): void
    {
        $unit = Unit::query()->updateOrCreate(
            ['position' => 2],
            [
                'title' => 'Logika & Alur Program',
                'description' => 'Operator, perbandingan, dan percabangan if.',
                'translation_level' => TranslationLevel::Partial,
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
            'title' => 'Math & Text Operators',
            'content' => <<<'MD'
# Math & Text Operators

Python uses arithmetic **operators** to build math **expressions**: `+` (add), `-` (subtract), `*` (multiply), `/` (divide), `//` (whole-number division), and `%` (**modulo**, which returns the remainder). For strings, `+` joins text together—this is called **concatenation**. To join text with a number, convert the number using `str()` first.
MD,
            'content_translation' => <<<'MD'
# Operator Matematika & Teks

Python menggunakan **operator** aritmetika untuk membentuk **ekspresi** matematika: `+` (tambah), `-` (kurang), `*` (kali), `/` (bagi), `//` (pembagian bilangan bulat), dan `%` (**modulo**, yang menghasilkan sisa bagi). Untuk string, `+` menggabungkan teks—ini disebut **concatenation**. Untuk menggabungkan teks dengan angka, ubah angka memakai `str()` terlebih dahulu.
MD,
            'code_example' => "a = 10\nb = 3\nprint(a + b)\nprint(a % b)\n\ngreeting = \"Hi, \" + \"Dika\"\nprint(greeting)\n",
            'terms' => [
                [
                    'term' => 'operator',
                    'meaning' => 'operator',
                    'definition' => 'A symbol that performs an action on values, such as + or *.',
                    'example' => 'The * symbol is a multiplication operator.',
                ],
                [
                    'term' => 'expression',
                    'meaning' => 'ekspresi',
                    'definition' => 'A combination of values, variables, and operators that produces a result.',
                    'example' => '4 * 5 is an expression equal to 20.',
                ],
                [
                    'term' => 'modulo',
                    'meaning' => 'sisa bagi / modulo',
                    'definition' => 'The % operator that returns the remainder of a division.',
                    'example' => '10 % 3 returns 1.',
                ],
                [
                    'term' => 'concatenation',
                    'meaning' => 'penggabungan teks',
                    'definition' => 'Joining two or more strings end-to-end using +.',
                    'example' => '"Hi " + "Ana" is string concatenation.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What is the result of `10 % 3` in Python?',
                    'question_translation' => 'Berapa hasil dari `10 % 3` di Python?',
                    'options' => [
                        '3',
                        '1',
                        '0',
                        '13',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => '10 divided by 3 is 3 with a remainder of 1, so 10 % 3 returns 1.',
                    'explanation_translation' => '10 dibagi 3 menghasilkan 3 dengan sisa 1, jadi 10 % 3 bernilai 1.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What is string concatenation?',
                    'question_translation' => 'Apa itu string concatenation?',
                    'options' => [
                        'Deleting a string',
                        'Joining two or more strings using +',
                        'Turning a string into a number',
                        'Counting letters in a word',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Concatenation means combining two or more strings into one string using the + operator.',
                    'explanation_translation' => 'Concatenation berarti menggabungkan dua atau lebih string menjadi satu string menggunakan operator +.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to multiply 4 and 5.\nresult = 4 ___ 5",
                    'question_translation' => 'Lengkapi kode untuk mengalikan 4 dan 5.',
                    'options' => null,
                    'answer_key' => ['answer' => [['*']]],
                    'explanation' => 'Python uses the asterisk (*) operator for multiplication.',
                    'explanation_translation' => 'Python menggunakan simbol bintang (*) sebagai operator perkalian.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Join the two strings so it prints \"Hi Ana\".\nprint(\"Hi \" ___ \"Ana\")",
                    'question_translation' => 'Gabungkan dua string agar mencetak "Hi Ana".',
                    'options' => null,
                    'answer_key' => ['answer' => [['+']]],
                    'explanation' => 'Use the + operator to concatenate two strings.',
                    'explanation_translation' => 'Gunakan operator + untuk menggabungkan dua string.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to store 6 in x, double it into y, and print y.',
                    'question_translation' => 'Susun kode untuk menyimpan 6 di x, mengalikannya dengan 2 ke y, lalu mencetak y.',
                    'options' => [
                        'print(y)',
                        'x = 6',
                        'y = x * 2',
                    ],
                    'answer_key' => [
                        'position' => [
                            'x = 6',
                            'y = x * 2',
                            'print(y)',
                        ],
                    ],
                    'explanation' => 'Define x first, compute y using x, and finally print y.',
                    'explanation_translation' => 'Tentukan x dulu, hitung y memakai x, lalu terakhir cetak y.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'age = 20',
                        'msg = "Age: " + age',
                        'print(msg)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'You cannot join a string and an integer directly. Use str(age) instead.',
                    'explanation_translation' => 'Kamu tidak bisa langsung menggabungkan string dengan integer. Gunakan str(age).',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which operator gives whole-number (floor) division in Python?',
                    'question_translation' => 'Operator mana yang menghasilkan pembagian bilangan bulat di Python?',
                    'options' => [
                        '/',
                        '//',
                        '%',
                        '**',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'The // operator divides two numbers and drops the decimal part.',
                    'explanation_translation' => 'Operator // membagi dua angka dan membuang bagian desimalnya.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FillBlank,
                    'question' => "Convert age to a string so it can be joined with text.\nage = 17\nprint(\"Age: \" + ___(age))",
                    'question_translation' => 'Ubah age menjadi string agar bisa digabungkan dengan teks.',
                    'options' => null,
                    'answer_key' => ['answer' => [['str']]],
                    'explanation' => 'str(age) converts the integer 17 into the string "17" so + can join them.',
                    'explanation_translation' => 'str(age) mengubah integer 17 menjadi string "17" agar bisa digabungkan dengan +.',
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
            'title' => 'Comparisons & Logic',
            'content' => <<<'MD'
# Comparisons & Logic

**Comparison** operators compare two values and return `True` or `False`: `==` (equal), `!=` (not equal), `>` (greater than), `<` (less than), `>=` (greater or equal), and `<=` (less or equal). Remember: `=` assigns a value, while `==` checks equality. You can combine **conditions** with **logical operators**: `and` (both True), `or` (at least one True), and `not` (flips True/False).
MD,
            'content_translation' => <<<'MD'
# Perbandingan & Logika

Operator **perbandingan** membandingkan dua nilai dan menghasilkan `True` atau `False`: `==` (sama dengan), `!=` (tidak sama dengan), `>` (lebih besar), `<` (lebih kecil), `>=` (lebih besar atau sama dengan), dan `<=` (lebih kecil atau sama dengan). Ingat: `=` untuk memberi nilai, sedangkan `==` untuk mengecek kesamaan. Kamu bisa menggabungkan **kondisi** dengan **operator logika**: `and` (keduanya True), `or` (minimal satu True), dan `not` (membalik True/False).
MD,
            'code_example' => "score = 80\nprint(score >= 70)\nprint(score == 100)\nprint(score >= 70 and score <= 100)\nprint(not False)\n",
            'terms' => [
                [
                    'term' => 'comparison',
                    'meaning' => 'perbandingan',
                    'definition' => 'Checking the relationship between two values, producing True or False.',
                    'example' => 'score >= 70 is a comparison.',
                ],
                [
                    'term' => 'condition',
                    'meaning' => 'kondisi',
                    'definition' => 'An expression that evaluates to True or False to guide program logic.',
                    'example' => 'age >= 17 is a condition.',
                ],
                [
                    'term' => 'logical operator',
                    'meaning' => 'operator logika',
                    'definition' => 'A keyword (and, or, not) that combines or reverses boolean values.',
                    'example' => 'Use and to require two True conditions.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which operator checks if two values are equal?',
                    'question_translation' => 'Operator mana yang memeriksa apakah dua nilai sama?',
                    'options' => [
                        '=',
                        '==',
                        '!=',
                        '<=',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Use double equals (==) for comparison. Single equals (=) is only for variable assignment.',
                    'explanation_translation' => 'Gunakan sama dengan ganda (==) untuk perbandingan. Sama dengan tunggal (=) hanya untuk memberi nilai ke variabel.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does `5 > 3 and 2 > 10` evaluate to?',
                    'question_translation' => 'Apa hasil evaluasi dari `5 > 3 and 2 > 10`?',
                    'options' => [
                        'True',
                        'False',
                        '5',
                        'Error',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => '5 > 3 is True, but 2 > 10 is False. With and, both sides must be True to return True.',
                    'explanation_translation' => '5 > 3 bernilai True, tetapi 2 > 10 bernilai False. Pada and, kedua sisi harus True agar hasilnya True.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to check if score is greater than or equal to 70.\npassed = score ___ 70",
                    'question_translation' => 'Lengkapi kode untuk memeriksa apakah score lebih besar atau sama dengan 70.',
                    'options' => null,
                    'answer_key' => ['answer' => [['>=']]],
                    'explanation' => 'The >= operator means "greater than or equal to".',
                    'explanation_translation' => 'Operator >= berarti "lebih besar atau sama dengan".',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code so it returns True when at least one condition is True.\nis_allowed = is_admin ___ is_member",
                    'question_translation' => 'Lengkapi kode agar mengembalikan True jika minimal satu kondisi bernilai True.',
                    'options' => null,
                    'answer_key' => ['answer' => [['or']]],
                    'explanation' => 'The or operator returns True as long as at least one side is True.',
                    'explanation_translation' => 'Operator or mengembalikan True selama minimal satu sisi bernilai True.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to set age to 18, check if it is at least 17, and print the result.',
                    'question_translation' => 'Susun kode untuk mengisi age dengan 18, mengecek apakah minimal 17, lalu mencetak hasilnya.',
                    'options' => [
                        'print(can_drive)',
                        'age = 18',
                        'can_drive = age >= 17',
                    ],
                    'answer_key' => [
                        'position' => [
                            'age = 18',
                            'can_drive = age >= 17',
                            'print(can_drive)',
                        ],
                    ],
                    'explanation' => 'Create age first, evaluate can_drive using age, then print can_drive.',
                    'explanation_translation' => 'Buat variabel age dulu, cek can_drive menggunakan age, lalu cetak can_drive.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'x = 10',
                        'is_ten = (x = 10)',
                        'print(is_ten)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Line 2 uses = instead of == inside the comparison. Use x == 10 to compare values.',
                    'explanation_translation' => 'Baris 2 memakai = padahal seharusnya == di dalam perbandingan. Gunakan x == 10 untuk membandingkan nilai.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does the `not` operator do?',
                    'question_translation' => 'Apa yang dilakukan operator `not`?',
                    'options' => [
                        'Adds two numbers',
                        'Reverses a boolean value',
                        'Joins two strings',
                        'Stops a program',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'The not operator flips True to False and False to True.',
                    'explanation_translation' => 'Operator not membalik True menjadi False dan False menjadi True.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the code to check if password is NOT equal to \"1234\".\nis_safe = password ___ \"1234\"",
                    'question_translation' => 'Lengkapi kode untuk memeriksa apakah password TIDAK sama dengan "1234".',
                    'options' => null,
                    'answer_key' => ['answer' => [['!=']]],
                    'explanation' => 'The != operator checks whether two values are not equal.',
                    'explanation_translation' => 'Operator != memeriksa apakah dua nilai tidak sama.',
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
            'title' => 'Making Decisions with if',
            'content' => <<<'MD'
# Making Decisions with if

**Conditional** statements let your program choose what to do based on a condition. Use `if` to run a **block** of code when a condition is `True`. Add `elif` ("else if") to test another condition, and `else` as a fallback when all previous conditions are `False`. Always end the condition line with a **colon** (`:`) and use **indentation** (4 spaces) for the lines inside the block.
MD,
            'content_translation' => <<<'MD'
# Mengambil Keputusan dengan if

Pernyataan **kondisional** membuat program memilih tindakan berdasarkan kondisi. Gunakan `if` untuk menjalankan **blok** kode saat kondisi bernilai `True`. Tambahkan `elif` ("else if") untuk mengecek kondisi lain, dan `else` sebagai cadangan saat semua kondisi sebelumnya `False`. Selalu akhiri baris kondisi dengan **titik dua** (`:`) dan gunakan **indentasi** (4 spasi) untuk baris di dalam blok.
MD,
            'code_example' => "score = 75\n\nif score >= 85:\n    print(\"Grade A\")\nelif score >= 70:\n    print(\"Grade B\")\nelse:\n    print(\"Try again\")\n",
            'terms' => [
                [
                    'term' => 'conditional',
                    'meaning' => 'kondisional / percabangan',
                    'definition' => 'A statement (if, elif, else) that runs code based on a condition.',
                    'example' => 'An if statement is a conditional.',
                ],
                [
                    'term' => 'indentation',
                    'meaning' => 'indentasi',
                    'definition' => 'Leading spaces at the start of a line used by Python to group code blocks.',
                    'example' => 'Indent lines inside an if block with 4 spaces.',
                ],
                [
                    'term' => 'block',
                    'meaning' => 'blok kode',
                    'definition' => 'One or more indented lines of code that run together under a header.',
                    'example' => 'The indented print() line is an if block.',
                ],
                [
                    'term' => 'colon',
                    'meaning' => 'titik dua',
                    'definition' => 'The : symbol placed at the end of an if, elif, or else header.',
                    'example' => 'Always put a colon after if score >= 70:',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does `elif` mean in Python?',
                    'question_translation' => 'Apa arti `elif` di Python?',
                    'options' => [
                        'End of file',
                        'Else if',
                        'Equal list',
                        'Exit loop',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'elif is short for "else if" and checks another condition if the previous if was False.',
                    'explanation_translation' => 'elif adalah singkatan dari "else if" untuk memeriksa kondisi lain jika if sebelumnya bernilai False.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'How does Python know which lines belong inside an `if` block?',
                    'question_translation' => 'Bagaimana Python tahu baris mana yang termasuk di dalam blok `if`?',
                    'options' => [
                        'By using curly braces {}',
                        'By indentation (spaces at the start)',
                        'By writing end at the bottom',
                        'By using semicolons ;',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Python uses indentation (usually 4 spaces) instead of curly braces to define code blocks.',
                    'explanation_translation' => 'Python menggunakan indentasi (biasanya 4 spasi), bukan kurung kurawal, untuk menentukan blok kode.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Add the missing symbol at the end of the if line.\nif score >= 70___\n    print(\"Pass\")",
                    'question_translation' => 'Tambahkan simbol yang hilang di akhir baris if.',
                    'options' => null,
                    'answer_key' => ['answer' => [[':']]],
                    'explanation' => 'Every if statement header in Python must end with a colon (:).',
                    'explanation_translation' => 'Setiap baris kepala if di Python wajib diakhiri dengan tanda titik dua (:).',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the keyword to run fallback code when the if condition is False.\nif age >= 17:\n    print(\"Adult\")\n___:\n    print(\"Minor\")",
                    'question_translation' => 'Lengkapi kata kunci untuk menjalankan kode cadangan saat kondisi if bernilai False.',
                    'options' => null,
                    'answer_key' => ['answer' => [['else']]],
                    'explanation' => 'The else block runs automatically when the if condition is False.',
                    'explanation_translation' => 'Blok else dijalankan otomatis ketika kondisi if bernilai False.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to set score to 80 and print "Pass" if score is at least 70.',
                    'question_translation' => 'Susun kode untuk mengisi score dengan 80 lalu mencetak "Pass" jika score minimal 70.',
                    'options' => [
                        '    print("Pass")',
                        'score = 80',
                        'if score >= 70:',
                    ],
                    'answer_key' => [
                        'position' => [
                            'score = 80',
                            'if score >= 70:',
                            '    print("Pass")',
                        ],
                    ],
                    'explanation' => 'Assign score first, write the if header, then put the indented print() line inside it.',
                    'explanation_translation' => 'Isi score terlebih dahulu, tulis baris if, lalu letakkan baris print() yang berindentasi di bawahnya.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'temp = 35',
                        'if temp > 30',
                        '    print("Hot")',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Line 2 is missing a colon (:) at the end of the if condition.',
                    'explanation_translation' => 'Baris 2 kekurangan tanda titik dua (:) di akhir kondisi if.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Find the line with a bug.',
                    'question_translation' => 'Temukan baris yang mengandung bug.',
                    'options' => [
                        'is_raining = True',
                        'if is_raining:',
                        'print("Bring an umbrella")',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'Line 3 must be indented (4 spaces) so Python knows it belongs inside the if block.',
                    'explanation_translation' => 'Baris 3 harus diberi indentasi (4 spasi) agar Python tahu baris itu berada di dalam blok if.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the code to print "Great" if score is 90 or more, otherwise print "Good".',
                    'question_translation' => 'Susun kode untuk mencetak "Great" jika score 90 atau lebih, jika tidak cetak "Good".',
                    'options' => [
                        'else:',
                        '    print("Great")',
                        '    print("Good")',
                        'if score >= 90:',
                    ],
                    'answer_key' => [
                        'position' => [
                            'if score >= 90:',
                            '    print("Great")',
                            'else:',
                            '    print("Good")',
                        ],
                    ],
                    'explanation' => 'The if block comes first with "Great", followed by else and its indented "Good" block.',
                    'explanation_translation' => 'Blok if beserta "Great" berada di atas, diikuti oleh else dan blok "Good" yang berindentasi.',
                ],
            ],
        ];
    }
}
