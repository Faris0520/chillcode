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

class Unit4Seeder extends Seeder
{
    public function run(): void
    {
        $unit = Unit::query()->updateOrCreate(
            ['position' => 4],
            [
                'title' => 'Functions, Scope & Basic Debugging',
                'description' => 'Definisi fungsi, parameter, return, cakupan variabel, dan debugging traceback.',
                'translation_level' => TranslationLevel::Minimal,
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
                    'content_translation' => null,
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

            if (! empty($lessonData['linked_terms'])) {
                $extraIds = Term::query()
                    ->whereIn('term', $lessonData['linked_terms'])
                    ->pluck('id')
                    ->all();

                $termIds = array_values(array_unique([...$termIds, ...$extraIds]));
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
            'title' => 'Defining & Calling Functions',
            'content' => <<<'MD'
# Defining & Calling Functions

A **function** is a reusable block of code that runs only when it is called. Define a function using the `def` keyword followed by its name, parentheses `()`, and a colon `:`.

- A **parameter** is the variable listed inside the parentheses in the function definition.
- An **argument** is the actual value you pass into the function when calling it.

**Common Mistakes:**
- Missing the colon `:` after `def greet(name)`.
- Calling a function with the wrong number of **argument** values (raises `TypeError`).
MD,
            'code_example' => "def greet(name):\n    print(\"Hello,\", name)\n\ngreet(\"Nadia\")\ngreet(\"Budi\")\n",
            'terms' => [
                [
                    'term' => 'function',
                    'meaning' => 'fungsi',
                    'definition' => 'A reusable block of code defined with def.',
                    'example' => 'Define a ___ with `def` to avoid repeating code.',
                ],
                [
                    'term' => 'parameter',
                    'meaning' => 'parameter',
                    'definition' => 'A variable listed inside the parentheses of a function definition.',
                    'example' => 'In `def greet(name):`, `name` is a ___.',
                ],
                [
                    'term' => 'argument',
                    'meaning' => 'argumen',
                    'definition' => 'The actual value passed into a function when calling it.',
                    'example' => 'In `greet("Siti")`, `"Siti"` is the ___ passed to the function.',
                ],
            ],
            'linked_terms' => ['syntax', 'print'],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which keyword defines a new function in Python?',
                    'question_translation' => null,
                    'options' => [
                        'func',
                        'define',
                        'def',
                        'fn',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'Python uses the def keyword to define a function.',
                    'explanation_translation' => 'Python memakai kata kunci def untuk mendefinisikan fungsi.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'In `def double(num):` and `double(5)`, what is `5` called?',
                    'question_translation' => null,
                    'options' => [
                        'A parameter',
                        'An argument',
                        'A loop',
                        'A syntax error',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'num is the parameter; 5 is the actual argument passed in.',
                    'explanation_translation' => 'num adalah parameter; 5 adalah argumen nyata yang dikirimkan.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the header to define a function named welcome.\n___ welcome():\n    print(\"Hi\")",
                    'question_translation' => null,
                    'options' => null,
                    'answer_key' => ['answer' => [['def']]],
                    'explanation' => 'Every Python function definition begins with def.',
                    'explanation_translation' => 'Setiap definisi fungsi Python diawali def.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Pass \"Siti\" as the argument to the greet function.\ndef greet(name):\n    print(name)\ngreet(___)",
                    'question_translation' => null,
                    'options' => null,
                    'answer_key' => ['answer' => [['"Siti"', "'Siti'"]]],
                    'explanation' => 'Wrap string arguments in single or double quotes.',
                    'explanation_translation' => 'Bungkus argumen string dengan tanda kutip tunggal atau ganda.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to define a function with one parameter and run it.',
                    'question_translation' => null,
                    'options' => [
                        'show("Ready")',
                        'def show(msg):',
                        '    print(msg)',
                    ],
                    'answer_key' => [
                        'position' => [
                            'def show(msg):',
                            '    print(msg)',
                            'show("Ready")',
                        ],
                    ],
                    'explanation' => 'Define the function and its indented body before calling show("Ready").',
                    'explanation_translation' => 'Definisikan fungsi dan isinya sebelum memanggil show("Ready").',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to define `add_print` and pass two numbers as argument values.',
                    'question_translation' => null,
                    'options' => [
                        '    print(total)',
                        'def add_print(a, b):',
                        'add_print(3, 4)',
                        '    total = a + b',
                    ],
                    'answer_key' => [
                        'position' => [
                            'def add_print(a, b):',
                            '    total = a + b',
                            '    print(total)',
                            'add_print(3, 4)',
                        ],
                    ],
                    'explanation' => 'Compute total, print it inside the body, then invoke add_print(3, 4).',
                    'explanation_translation' => 'Hitung total, cetak di dalam badan fungsi, lalu jalankan add_print(3, 4).',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line missing a colon in the function definition.',
                    'question_translation' => null,
                    'options' => [
                        'def hello(user)',
                        '    print("Hi", user)',
                        'hello("Budi")',
                    ],
                    'answer_key' => ['line' => 1],
                    'explanation' => 'A def header must end with a colon :.',
                    'explanation_translation' => 'Header def wajib diakhiri titik dua :.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that passes too few argument values to `add(a, b)`.',
                    'question_translation' => null,
                    'options' => [
                        'def add(a, b):',
                        '    print(a + b)',
                        'add(5)',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'add requires 2 arguments (a and b), so add(5) raises a TypeError.',
                    'explanation_translation' => 'add membutuhkan 2 argumen (a dan b), sehingga add(5) memicu TypeError.',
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
            'title' => 'Return Values & Variable Scope',
            'content' => <<<'MD'
# Return Values & Variable Scope

Use the **return** statement to send a result back from a function to its **call** site. Once `return` runs, the function stops immediately. If a function has no `return` statement, it returns `None`.

A variable's **scope** is the region of code where it can be accessed. A variable created inside a function has local scope: it only exists inside that function and cannot be used outside it.

**Common Mistakes:**
- Trying to access a local variable outside its function (raises `NameError`).
- Writing code after a return statement inside the same block (it will never execute).
MD,
            'code_example' => "def square(n):\n    result = n * n  # local scope\n    return result\n\nans = square(4)     # function call\nprint(ans)          # 16\n",
            'terms' => [
                [
                    'term' => 'return',
                    'meaning' => 'mengembalikan nilai (return)',
                    'definition' => 'Statement that sends a result back to the caller.',
                    'example' => 'Use ___ to send the calculated total back from the function.',
                ],
                [
                    'term' => 'call',
                    'meaning' => 'memanggil (fungsi)',
                    'definition' => 'To execute a function by writing its name followed by ().',
                    'example' => 'Write `greet("Adi")` to ___ the function.',
                ],
                [
                    'term' => 'scope',
                    'meaning' => 'cakupan / ruang lingkup',
                    'definition' => 'The region of code where a variable can be accessed.',
                    'example' => 'A variable created inside a function has local ___.',
                ],
            ],
            'linked_terms' => ['function', 'variable'],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What value does a function return if it has no `return` statement?',
                    'question_translation' => null,
                    'options' => [
                        '0',
                        'False',
                        'None',
                        'Error',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'Functions without an explicit return statement return None.',
                    'explanation_translation' => 'Fungsi tanpa perintah return secara otomatis mengembalikan None.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Where can a variable created inside a function be accessed (its scope)?',
                    'question_translation' => null,
                    'options' => [
                        'Anywhere in the file',
                        'Only inside that function',
                        'Only inside loops',
                        'Only after print()',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Variables defined inside a function have local scope and exist only inside it.',
                    'explanation_translation' => 'Variabel yang dibuat di dalam fungsi memiliki cakupan lokal dan hanya hidup di dalam fungsi itu.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the statement to send x * 2 back to the caller.\ndef double(x):\n    ___ x * 2",
                    'question_translation' => null,
                    'options' => null,
                    'answer_key' => ['answer' => [['return']]],
                    'explanation' => 'return sends the computed value back to the function call.',
                    'explanation_translation' => 'return mengirimkan nilai hasil perhitungan kembali ke pemanggil fungsi.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the function call to store the returned sum in res.\ndef add(a, b):\n    return a + b\nres = ___(2, 3)",
                    'question_translation' => null,
                    'options' => null,
                    'answer_key' => ['answer' => [['add']]],
                    'explanation' => 'Call the function by writing its name add followed by (2, 3).',
                    'explanation_translation' => 'Panggil fungsi dengan menulis namanya add diikuti (2, 3).',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to define `triple`, return the result, and print the call.',
                    'question_translation' => null,
                    'options' => [
                        '    return out',
                        'def triple(n):',
                        'print(triple(5))',
                        '    out = n * 3',
                    ],
                    'answer_key' => [
                        'position' => [
                            'def triple(n):',
                            '    out = n * 3',
                            '    return out',
                            'print(triple(5))',
                        ],
                    ],
                    'explanation' => 'Compute out, return out, then call triple(5) inside print().',
                    'explanation_translation' => 'Hitung out, kembalikan out, lalu panggil triple(5) di dalam print().',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to store a returned value in a variable and print it.',
                    'question_translation' => null,
                    'options' => [
                        'pi = get_pi()',
                        'def get_pi():',
                        'print(pi)',
                        '    return 3.14',
                    ],
                    'answer_key' => [
                        'position' => [
                            'def get_pi():',
                            '    return 3.14',
                            'pi = get_pi()',
                            'print(pi)',
                        ],
                    ],
                    'explanation' => 'Define get_pi, assign its return value to pi, then print pi.',
                    'explanation_translation' => 'Definisikan get_pi, simpan nilai kembaliannya ke pi, lalu cetak pi.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that fails due to local scope (`NameError`).',
                    'question_translation' => null,
                    'options' => [
                        'def make_num():',
                        '    secret = 7',
                        'make_num()',
                        'print(secret)',
                    ],
                    'answer_key' => ['line' => 4],
                    'explanation' => 'secret is local to make_num() and cannot be read outside it.',
                    'explanation_translation' => 'secret bersifat lokal di dalam make_num() dan tidak bisa diakses di luar fungsi.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that never runs because it sits after a return statement.',
                    'question_translation' => null,
                    'options' => [
                        'def calc(x):',
                        '    return x + 1',
                        '    print("Done")',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'return immediately exits the function, making code below it unreachable.',
                    'explanation_translation' => 'return langsung mengakhiri fungsi sehingga baris di bawahnya tidak pernah dijalankan.',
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
            'title' => 'Reading Tracebacks & Basic Debugging',
            'content' => <<<'MD'
# Reading Tracebacks & Basic Debugging

A **bug** is an error in your code that causes a crash or wrong output. When Python crashes, it prints a **traceback**: an error report showing the file, line number, and error type.

To **debug** quickly, always read the last line of the traceback first:
- `SyntaxError` (a **syntax error**): Violating Python grammar rules (for example, missing `:`).
- `NameError`: Using a variable name that has not been defined (often a typo).
- `TypeError`: Performing an operation on incompatible types (such as `"5" + 2`).
- `IndexError`: Accessing a list index that is out of range.
- `ZeroDivisionError`: Dividing a number by `0`.

**Common Mistakes:**
- Panicking at a long traceback instead of reading the bottom line and line number first.
- Forgetting to guard division (`if divisor != 0:`) or check list length (`len(items)`) before indexing.
MD,
            'code_example' => "# Example Traceback:\n# File \"app.py\", line 3\n#   print(prise)\n# NameError: name 'prise' is not defined\n\nprice = 100\nprint(price)  # Fixed typo!\n",
            'terms' => [
                [
                    'term' => 'bug',
                    'meaning' => 'kutu / kesalahan program',
                    'definition' => 'An error or flaw in code that causes wrong behavior.',
                    'example' => 'Testing edge cases helps you catch a hidden ___.',
                ],
                [
                    'term' => 'traceback',
                    'meaning' => 'jejak error (traceback)',
                    'definition' => 'Error report showing where and why a program crashed.',
                    'example' => 'Read the last line of the ___ to see the error type.',
                ],
                [
                    'term' => 'syntax error',
                    'meaning' => 'kesalahan sintaks',
                    'definition' => 'An error caused by violating Python\'s grammar rules.',
                    'example' => 'Missing a colon after `def` causes a ___.',
                ],
                [
                    'term' => 'debug',
                    'meaning' => 'melacak & memperbaiki bug',
                    'definition' => 'The process of finding and fixing errors in code.',
                    'example' => 'Print intermediate values to ___ your function step by step.',
                ],
            ],
            'linked_terms' => [],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which part of a Python traceback usually shows the error type and message?',
                    'question_translation' => null,
                    'options' => [
                        'The first line only',
                        'The last line',
                        'A random comment',
                        'The file size',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Reading the bottom line of a traceback immediately reveals the error type and cause.',
                    'explanation_translation' => 'Membaca baris paling bawah traceback langsung menunjukkan jenis error dan penyebabnya.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which error occurs when you write `if x == 5` without a colon?',
                    'question_translation' => null,
                    'options' => [
                        'IndexError',
                        'NameError',
                        'SyntaxError',
                        'ZeroDivisionError',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'Breaking Python\'s grammar rules causes a SyntaxError.',
                    'explanation_translation' => 'Melanggar aturan tata bahasa Python menyebabkan SyntaxError.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Fix the bug by matching the exact variable name in the print call.\ntotal = 50\nprint(___)",
                    'question_translation' => null,
                    'options' => null,
                    'answer_key' => ['answer' => [['total']]],
                    'explanation' => 'Using the defined name total prevents a NameError.',
                    'explanation_translation' => 'Menggunakan nama variabel total mencegah NameError.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Fix the ZeroDivisionError by checking that divisor is not 0.\nif divisor ___ 0:\n    print(10 / divisor)",
                    'question_translation' => null,
                    'options' => null,
                    'answer_key' => ['answer' => [['!=']]],
                    'explanation' => 'Guarding division with != 0 prevents crashing on zero.',
                    'explanation_translation' => 'Melindungi pembagian dengan != 0 mencegah program error saat pembagi nol.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to safely check a list length before indexing to prevent a bug.',
                    'question_translation' => null,
                    'options' => [
                        'if len(items) > 1:',
                        '    print("Empty")',
                        'items = ["a"]',
                        'else:',
                        '    print(items[1])',
                    ],
                    'answer_key' => [
                        'position' => [
                            'items = ["a"]',
                            'if len(items) > 1:',
                            '    print(items[1])',
                            'else:',
                            '    print("Empty")',
                        ],
                    ],
                    'explanation' => 'Check len(items) > 1 before accessing items[1], and use else as fallback.',
                    'explanation_translation' => 'Periksa len(items) > 1 sebelum mengakses items[1], dan gunakan else sebagai cadangan.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to debug a sum by printing the input before returning the result.',
                    'question_translation' => null,
                    'options' => [
                        '    return n + 1',
                        'def add_one(n):',
                        'print(add_one(4))',
                        '    print("n =", n)',
                    ],
                    'answer_key' => [
                        'position' => [
                            'def add_one(n):',
                            '    print("n =", n)',
                            '    return n + 1',
                            'print(add_one(4))',
                        ],
                    ],
                    'explanation' => 'Print n before return so you can inspect the value during debugging.',
                    'explanation_translation' => 'Cetak n sebelum return agar nilai bisa diperiksa saat debugging.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that triggers a `ZeroDivisionError` traceback.',
                    'question_translation' => null,
                    'options' => [
                        'total = 20',
                        'count = 0',
                        'avg = total / count',
                        'print(avg)',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'Dividing any number by 0 raises a ZeroDivisionError.',
                    'explanation_translation' => 'Membagi angka apa pun dengan 0 memicu ZeroDivisionError.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that causes a `NameError` when trying to debug `price`.',
                    'question_translation' => null,
                    'options' => [
                        'price = 100',
                        'tax = 10',
                        'print(prise + tax)',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'prise is a typo for price, which triggers NameError.',
                    'explanation_translation' => 'prise adalah salah ketik dari price yang memicu NameError.',
                ],
            ],
        ];
    }
}
