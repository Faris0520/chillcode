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
                'title' => 'Conditionals & Boolean Logic',
                'description' => 'Boolean, operator perbandingan, percabangan if/elif/else, dan operator logika.',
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
            'title' => 'Booleans & Comparison Operators',
            'content' => <<<'MD'
# Booleans & Comparison Operators

A **boolean** data type represents only two values: `True` or `False`. When you compare two values using a **comparison** **operator**, Python will **evaluate** the expression and return a boolean result.

Common comparison operators:
- `==` : Equal to
- `!=` : Not equal to
- `>` / `<` : Greater than / Less than
- `>=` / `<=` : Greater than or equal / Less than or equal

**Common Mistakes:**
- Confusing `=` (assignment) with `==` (comparison).
- Writing `=<` or `=>` instead of `<=` and `>=`.
MD,
            'content_translation' => <<<'MD'
# Boolean & Operator Perbandingan

Tipe data **boolean** hanya memiliki dua nilai: `True` atau `False`. Saat membandingkan dua nilai dengan **operator perbandingan**, Python akan **mengevaluasi** ekspresi tersebut menjadi hasil boolean.

Operator perbandingan umum:
- `==` : Sama dengan
- `!=` : Tidak sama dengan
- `>` / `<` : Lebih besar / Lebih kecil
- `>=` / `<=` : Lebih besar atau sama dengan / Lebih kecil atau sama dengan

**Kesalahan Umum:**
- Tertukar antara `=` (penetapan nilai) dan `==` (perbandingan).
- Menulis `=<` atau `=>` alih-alih `<=` dan `>=`.
MD,
            'code_example' => "score = 75\npassed = score >= 70\nprint(passed)        # True\nprint(score == 100)  # False\nprint(score != 50)   # True\n",
            'terms' => [
                [
                    'term' => 'boolean',
                    'meaning' => 'boolean (benar/salah)',
                    'definition' => 'A data type with only two values: True or False.',
                    'example' => 'A comparison always produces a ___ result.',
                ],
                [
                    'term' => 'operator',
                    'meaning' => 'operator',
                    'definition' => 'A symbol that performs an operation on values.',
                    'example' => 'The `==` ___ checks whether two values are equal.',
                ],
                [
                    'term' => 'comparison',
                    'meaning' => 'perbandingan',
                    'definition' => 'Comparing two values to produce True or False.',
                    'example' => '`x > 10` is a ___ that checks if `x` is greater than 10.',
                ],
                [
                    'term' => 'evaluate',
                    'meaning' => 'mengevaluasi / menilai hasil',
                    'definition' => 'To compute the final value of an expression.',
                    'example' => 'Python will ___ `5 > 3` to `True`.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which operator checks whether two values are equal?',
                    'question_translation' => 'Operator mana yang memeriksa apakah dua nilai sama besar?',
                    'options' => [
                        '=',
                        '==',
                        '!=',
                        '<=',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => '== compares equality, while = assigns a value.',
                    'explanation_translation' => '== membandingkan kesamaan, sedangkan = menetapkan nilai.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does `15 != 10` evaluate to?',
                    'question_translation' => 'Apa hasil evaluasi dari `15 != 10`?',
                    'options' => [
                        'True',
                        'False',
                        '15',
                        '5',
                    ],
                    'answer_key' => ['index' => 0],
                    'explanation' => '!= means "not equal", and 15 is not equal to 10, so it is True.',
                    'explanation_translation' => '!= berarti "tidak sama dengan", dan 15 memang tidak sama dengan 10, jadi hasilnya True.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Fill in the comparison operator to check if age is at least 18.\nis_adult = age ___ 18",
                    'question_translation' => 'Isi operator perbandingan untuk memeriksa apakah age minimal 18.',
                    'options' => null,
                    'answer_key' => ['answer' => [['>=']]],
                    'explanation' => '>= means "greater than or equal to".',
                    'explanation_translation' => '>= berarti "lebih besar dari atau sama dengan".',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the expression so it checks if a is not equal to b.\nprint(a ___ b)",
                    'question_translation' => 'Lengkapi ekspresi agar memeriksa apakah a tidak sama dengan b.',
                    'options' => null,
                    'answer_key' => ['answer' => [['!=']]],
                    'explanation' => 'Use != to test inequality in Python.',
                    'explanation_translation' => 'Gunakan != untuk menguji ketidaksamaan di Python.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to compare `temp` with 30 and print the boolean result.',
                    'question_translation' => 'Susun baris untuk membandingkan `temp` dengan 30 lalu mencetak hasil boolean.',
                    'options' => [
                        'print(is_hot)',
                        'temp = 34',
                        'is_hot = temp > 30',
                    ],
                    'answer_key' => [
                        'position' => [
                            'temp = 34',
                            'is_hot = temp > 30',
                            'print(is_hot)',
                        ],
                    ],
                    'explanation' => 'Set temp first, evaluate is_hot, then print is_hot.',
                    'explanation_translation' => 'Tetapkan temp dulu, evaluasi is_hot, lalu cetak is_hot.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to test if a score equals the target.',
                    'question_translation' => 'Susun baris untuk menguji apakah skor sama dengan target.',
                    'options' => [
                        'exact = score == 90',
                        'print(exact)',
                        'score = 90',
                    ],
                    'answer_key' => [
                        'position' => [
                            'score = 90',
                            'exact = score == 90',
                            'print(exact)',
                        ],
                    ],
                    'explanation' => 'Assign score, compare it to 90, and output exact.',
                    'explanation_translation' => 'Tetapkan score, bandingkan dengan 90, lalu tampilkan exact.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that mistakenly uses assignment instead of comparison.',
                    'question_translation' => 'Ketuk baris yang keliru memakai penetapan nilai alih-alih perbandingan.',
                    'options' => [
                        'x = 5',
                        'print(x = 5)',
                        'print(x > 2)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Inside print(), use x == 5 to compare values, not x = 5.',
                    'explanation_translation' => 'Di dalam print(), gunakan x == 5 untuk perbandingan, bukan x = 5.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line with an invalid comparison operator.',
                    'question_translation' => 'Ketuk baris yang memiliki operator perbandingan tidak valid.',
                    'options' => [
                        'a = 10',
                        'b = 20',
                        'print(a =< b)',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'The correct "less than or equal" operator is <=, not =<.',
                    'explanation_translation' => 'Operator "kurang dari atau sama dengan" yang benar adalah <=, bukan =<.',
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
            'title' => 'If, Elif, Else & Indentation',
            'content' => <<<'MD'
# If, Elif, Else & Indentation

An `if` statement tests a **condition**. If the condition evaluates to `True`, Python runs the code inside that **branch**.

Python uses **indentation** (4 leading spaces) instead of curly braces `{}` to define a code block. Every `if` or `elif` header must end with a colon (`:`). Use `elif` ("else if") to test another condition when the previous one is `False`.

**Common Mistakes:**
- Forgetting the colon `:` at the end of `if score >= 70:`.
- Forgetting to **indent** the code inside the `if` block (`IndentationError`).
- Writing `elseif` instead of `elif`.
MD,
            'content_translation' => <<<'MD'
# If, Elif, Else & Indentasi

Pernyataan `if` menguji suatu **kondisi**. Jika bernilai `True`, Python menjalankan kode di dalam **cabang** tersebut.

Python memakai **indentasi** (4 spasi di awal baris), bukan kurung kurawal `{}`, untuk menandai blok kode. Setiap baris header `if` atau `elif` wajib diakhiri titik dua (`:`). Gunakan `elif` ("else if") untuk menguji kondisi berikutnya jika kondisi sebelumnya bernilai `False`.

**Kesalahan Umum:**
- Lupa menulis titik dua `:` di akhir `if score >= 70:`.
- Lupa memberi indentasi pada kode di dalam blok `if` (`IndentationError`).
- Menulis `elseif` alih-alih `elif`.
MD,
            'code_example' => "score = 78\nif score >= 85:\n    print(\"Grade A\")\nelif score >= 70:\n    print(\"Grade B\")\n",
            'terms' => [
                [
                    'term' => 'condition',
                    'meaning' => 'kondisi / syarat',
                    'definition' => 'An expression tested to decide which code runs.',
                    'example' => 'The code inside `if` runs only when the ___ is true.',
                ],
                [
                    'term' => 'branch',
                    'meaning' => 'cabang (alur program)',
                    'definition' => 'A path of execution chosen by a conditional statement.',
                    'example' => 'Each `elif` adds another ___ to the decision logic.',
                ],
                [
                    'term' => 'indent',
                    'meaning' => 'indentasi / spasi menjorok',
                    'definition' => 'Leading spaces that define a code block in Python.',
                    'example' => 'Always ___ code inside an `if` block with four spaces.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What symbol must appear at the end of an `if` condition line?',
                    'question_translation' => 'Simbol apa yang wajib ada di akhir baris kondisi `if`?',
                    'options' => [
                        ';',
                        ':',
                        '.',
                        ',',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Python requires a colon : to start an indented block.',
                    'explanation_translation' => 'Python mewajibkan titik dua : untuk memulai blok terindentasi.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which keyword checks an additional condition when the first `if` is false?',
                    'question_translation' => 'Kata kunci mana yang menguji kondisi tambahan saat `if` pertama bernilai salah?',
                    'options' => [
                        'elseif',
                        'elif',
                        'other',
                        'next',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Python shortens "else if" into the keyword elif.',
                    'explanation_translation' => 'Python menyingkat "else if" menjadi kata kunci elif.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the conditional header to test if score is 70 or higher.\n___ score >= 70:\n    print(\"Pass\")",
                    'question_translation' => 'Lengkapi header kondisi untuk menguji apakah score 70 atau lebih.',
                    'options' => null,
                    'answer_key' => ['answer' => [['if']]],
                    'explanation' => 'Start a conditional branch with the if keyword.',
                    'explanation_translation' => 'Mulai cabang kondisional dengan kata kunci if.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Add the missing character at the end of the elif condition.\nif x > 10:\n    print(\"Big\")\nelif x > 5___\n    print(\"Medium\")",
                    'question_translation' => 'Tambahkan karakter yang hilang di akhir kondisi elif.',
                    'options' => null,
                    'answer_key' => ['answer' => [[':']]],
                    'explanation' => 'Every if and elif line must end with a colon :.',
                    'explanation_translation' => 'Setiap baris if dan elif wajib diakhiri titik dua :.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines into a valid `if` branch.',
                    'question_translation' => 'Susun baris menjadi cabang `if` yang valid.',
                    'options' => [
                        '    print("Low")',
                        'battery = 15',
                        'if battery < 20:',
                    ],
                    'answer_key' => [
                        'position' => [
                            'battery = 15',
                            'if battery < 20:',
                            '    print("Low")',
                        ],
                    ],
                    'explanation' => 'Define battery, write the if condition, then indent the action line.',
                    'explanation_translation' => 'Buat battery, tulis kondisi if, lalu indentasi baris aksi.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to check Grade A before Grade B.',
                    'question_translation' => 'Susun baris untuk memeriksa Grade A sebelum Grade B.',
                    'options' => [
                        'elif score >= 70:',
                        '    print("A")',
                        'if score >= 85:',
                        '    print("B")',
                    ],
                    'answer_key' => [
                        'position' => [
                            'if score >= 85:',
                            '    print("A")',
                            'elif score >= 70:',
                            '    print("B")',
                        ],
                    ],
                    'explanation' => 'if comes first with its indented print("A"), followed by elif and print("B").',
                    'explanation_translation' => 'if ditulis lebih dulu bersama print("A"), diikuti elif dan print("B").',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line containing a syntax error in this conditional branch.',
                    'question_translation' => 'Ketuk baris yang mengandung kesalahan sintaks pada cabang kondisional ini.',
                    'options' => [
                        'score = 75',
                        'if score >= 70',
                        '    print("Passed")',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Python requires a colon (:) after an if condition.',
                    'explanation_translation' => 'Python mewajibkan titik dua (:) setelah kondisi if.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that causes an `IndentationError`.',
                    'question_translation' => 'Ketuk baris yang menyebabkan `IndentationError`.',
                    'options' => [
                        'temp = 38',
                        'if temp > 37:',
                        'print("Fever")',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'Statements inside an if block must be indented.',
                    'explanation_translation' => 'Pernyataan di dalam blok if wajib diberi indentasi.',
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
            'title' => 'Logical Operators & Boolean Values',
            'content' => <<<'MD'
# Logical Operators & Boolean Values

Use `else:` as a fallback branch when all previous `if` and `elif` conditions are **False**. Note that `else:` never takes a condition.

You can combine multiple conditions using logical operators:
- `and`: Returns **True** only if both conditions are `True`.
- `or`: Returns **True** if at least one condition is `True`.
- `not`: Reverses the boolean result (`not True` is `False`; `not False` is `True`).

**Common Mistakes:**
- Writing lowercase `true` or `false` instead of capitalized `True` / `False`.
- Adding a condition after `else` (for example, `else x < 0:`).
MD,
            'content_translation' => <<<'MD'
# Operator Logika & Nilai Boolean

Gunakan `else:` sebagai cabang cadangan saat semua kondisi `if` dan `elif` sebelumnya bernilai **False**. Perlu diingat bahwa `else:` tidak pernah menerima kondisi.

Kamu dapat menggabungkan beberapa kondisi dengan operator logika:
- `and`: Menghasilkan **True** hanya jika kedua kondisi bernilai `True`.
- `or`: Menghasilkan **True** jika minimal satu kondisi bernilai `True`.
- `not`: Membalik nilai boolean (`not True` menjadi `False`; `not False` menjadi `True`).

**Kesalahan Umum:**
- Menulis `true` atau `false` dengan huruf kecil alih-alih `True` / `False`.
- Menambahkan kondisi setelah `else` (misalnya `else x < 0:`).
MD,
            'code_example' => "has_id = True\nregistered = False\n\nif has_id and registered:\n    print(\"Allowed\")\nelse:\n    print(\"Denied\")\n",
            'terms' => [
                [
                    'term' => 'else',
                    'meaning' => 'selain itu / cabang cadangan',
                    'definition' => 'Keyword for the fallback block when all conditions are false.',
                    'example' => 'The ___ block executes when the `if` condition fails.',
                ],
                [
                    'term' => 'true',
                    'meaning' => 'benar (True)',
                    'definition' => 'Boolean value indicating a condition is met.',
                    'example' => '`10 == 10` evaluates to ___.',
                ],
                [
                    'term' => 'false',
                    'meaning' => 'salah (False)',
                    'definition' => 'Boolean value indicating a condition is not met.',
                    'example' => '`3 > 7` evaluates to ___.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does `True and False` evaluate to?',
                    'question_translation' => 'Apa hasil evaluasi dari `True and False`?',
                    'options' => [
                        'True',
                        'False',
                        'None',
                        'Error',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'and returns True only if both sides are True.',
                    'explanation_translation' => 'and hanya menghasilkan True jika kedua sisi bernilai True.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does `not False` evaluate to?',
                    'question_translation' => 'Apa hasil evaluasi dari `not False`?',
                    'options' => [
                        'False',
                        'True',
                        '0',
                        'Error',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'not reverses a boolean value, turning False into True.',
                    'explanation_translation' => 'not membalik nilai boolean, mengubah False menjadi True.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Add the fallback keyword that runs when if is False.\nif age >= 17:\n    print(\"Yes\")\n___:\n    print(\"No\")",
                    'question_translation' => 'Tambahkan kata kunci cadangan yang berjalan saat if bernilai False.',
                    'options' => null,
                    'answer_key' => ['answer' => [['else']]],
                    'explanation' => 'else: handles all cases where the if condition is False.',
                    'explanation_translation' => 'else: menangani semua kasus saat kondisi if bernilai False.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Fill in the logical operator so either condition makes the check True.\nif is_admin ___ is_mentor:\n    print(\"Access\")",
                    'question_translation' => 'Isi operator logika agar salah satu kondisi saja cukup membuat hasil True.',
                    'options' => null,
                    'answer_key' => ['answer' => [['or']]],
                    'explanation' => 'or evaluates to True if at least one condition is True.',
                    'explanation_translation' => 'or bernilai True jika minimal salah satu kondisi bernilai True.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to handle both `True` and `False` cases of `is_open`.',
                    'question_translation' => 'Susun baris untuk menangani kondisi `True` dan `False` dari `is_open`.',
                    'options' => [
                        'else:',
                        '    print("Enter")',
                        '    print("Closed")',
                        'if is_open:',
                    ],
                    'answer_key' => [
                        'position' => [
                            'if is_open:',
                            '    print("Enter")',
                            'else:',
                            '    print("Closed")',
                        ],
                    ],
                    'explanation' => 'if prints Enter when open; else prints Closed otherwise.',
                    'explanation_translation' => 'if mencetak Enter saat terbuka; else mencetak Closed jika tidak.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to assign a boolean and negate it.',
                    'question_translation' => 'Susun baris untuk menetapkan boolean lalu membalik nilainya.',
                    'options' => [
                        '    print("Login")',
                        'logged_in = False',
                        'if not logged_in:',
                    ],
                    'answer_key' => [
                        'position' => [
                            'logged_in = False',
                            'if not logged_in:',
                            '    print("Login")',
                        ],
                    ],
                    'explanation' => 'Define logged_in first, test not logged_in, then print Login.',
                    'explanation_translation' => 'Buat logged_in dulu, uji not logged_in, lalu cetak Login.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that uses lowercase `true` instead of Python\'s boolean `True`.',
                    'question_translation' => 'Ketuk baris yang memakai `true` huruf kecil alih-alih boolean `True`.',
                    'options' => [
                        'active = true',
                        'if active:',
                        '    print("Online")',
                    ],
                    'answer_key' => ['line' => 1],
                    'explanation' => 'Boolean literals in Python must be capitalized: True and False.',
                    'explanation_translation' => 'Nilai boolean di Python wajib diawali huruf kapital: True dan False.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line where `else` mistakenly includes a condition.',
                    'question_translation' => 'Ketuk baris di mana `else` keliru diberi kondisi.',
                    'options' => [
                        'if x > 0:',
                        '    print("Pos")',
                        'else x <= 0:',
                        '    print("Non-pos")',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'else: never takes a condition; use elif if you need another condition.',
                    'explanation_translation' => 'else: tidak pernah menerima kondisi; gunakan elif jika butuh kondisi tambahan.',
                ],
            ],
        ];
    }
}
