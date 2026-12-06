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

class Unit3Seeder extends Seeder
{
    public function run(): void
    {
        $unit = Unit::query()->updateOrCreate(
            ['position' => 3],
            [
                'title' => 'Loops, Lists & Iteration',
                'description' => 'List, indexing, perulangan for/range, while loop, break, dan continue.',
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
            'title' => 'Lists, Elements & Indexing',
            'content' => <<<'MD'
# Lists, Elements & Indexing

A **list** stores multiple ordered items in a single variable using square brackets `[]`. Each item inside a list is called an **element**.

Python uses zero-based indexing: the first element is at **index** `0`, the second at `1`, and so on. Lists are changeable: you can update an item by index, add a new item to the end with `.append()`, and count items with `len()`.

**Common Mistakes:**
- Accessing an index that does not exist (such as `courses[5]` on a 3-item list) raises an `IndexError`.
- Using parentheses `courses(0)` instead of square brackets `courses[0]`.
MD,
            'content_translation' => <<<'MD'
# List, Elemen & Pengindeksan

**List** menyimpan beberapa item berurutan dalam satu variabel memakai kurung siku `[]`. Setiap item di dalam list disebut **elemen**.

Python menggunakan indeks berbasis nol: elemen pertama berada di **indeks** `0`, yang kedua di `1`, dan seterusnya. List dapat diubah: kamu bisa memperbarui elemen lewat indeksnya, menambah item baru di akhir dengan `.append()`, dan menghitung jumlah elemen dengan `len()`.

**Kesalahan Umum:**
- Mengakses indeks yang tidak ada (misalnya `courses[5]` pada list berisi 3 item) memicu `IndexError`.
- Memakai tanda kurung biasa `courses(0)` alih-alih kurung siku `courses[0]`.
MD,
            'code_example' => "courses = [\"Algo\", \"Web\", \"DB\"]\nprint(courses[0])      # Algo\ncourses[1] = \"Python\"\ncourses.append(\"AI\")\nprint(len(courses))    # 4\n",
            'terms' => [
                [
                    'term' => 'list',
                    'meaning' => 'daftar (list)',
                    'definition' => 'An ordered, changeable collection of items in [].',
                    'example' => 'Store multiple student names inside a single ___.',
                ],
                [
                    'term' => 'index',
                    'meaning' => 'indeks / posisi',
                    'definition' => 'The zero-based position number of an item in a sequence.',
                    'example' => 'The first item in a Python list is at ___ `0`.',
                ],
                [
                    'term' => 'element',
                    'meaning' => 'elemen / anggota',
                    'definition' => 'An individual item stored inside a list or collection.',
                    'example' => '`items[1]` retrieves the second ___ of the list.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What is the index of the first element in a Python list?',
                    'question_translation' => 'Berapa indeks elemen pertama dalam sebuah list Python?',
                    'options' => [
                        '1',
                        '0',
                        '-1',
                        'first',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'Python uses zero-based indexing, so the first element is at index 0.',
                    'explanation_translation' => 'Python menggunakan indeks berbasis nol, sehingga elemen pertama ada di indeks 0.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does `nums[2]` return for `nums = [10, 20, 30, 40]`?',
                    'question_translation' => 'Apa hasil `nums[2]` untuk `nums = [10, 20, 30, 40]`?',
                    'options' => [
                        '10',
                        '20',
                        '30',
                        '40',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'Index 0 is 10, index 1 is 20, and index 2 is 30.',
                    'explanation_translation' => 'Indeks 0 adalah 10, indeks 1 adalah 20, dan indeks 2 adalah 30.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Access the first element of the langs list.\nlangs = [\"Py\", \"PHP\"]\nprint(langs[___])",
                    'question_translation' => 'Akses elemen pertama dari list langs.',
                    'options' => null,
                    'answer_key' => ['answer' => [['0']]],
                    'explanation' => 'Index 0 retrieves "Py", the first element.',
                    'explanation_translation' => 'Indeks 0 mengambil "Py", elemen pertama.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the method name to add \"CSS\" to the end of skills.\nskills = [\"HTML\"]\nskills.___(\"CSS\")",
                    'question_translation' => 'Lengkapi nama method untuk menambahkan "CSS" ke akhir list skills.',
                    'options' => null,
                    'answer_key' => ['answer' => [['append']]],
                    'explanation' => 'list.append(item) adds one element to the end of a list.',
                    'explanation_translation' => 'list.append(item) menambahkan satu elemen ke akhir list.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to create a list, add an element, and print the list.',
                    'question_translation' => 'Susun baris untuk membuat list, menambah elemen, lalu mencetak list.',
                    'options' => [
                        'print(tasks)',
                        'tasks = ["Read"]',
                        'tasks.append("Code")',
                    ],
                    'answer_key' => [
                        'position' => [
                            'tasks = ["Read"]',
                            'tasks.append("Code")',
                            'print(tasks)',
                        ],
                    ],
                    'explanation' => 'Create tasks first, append "Code", then print the updated list.',
                    'explanation_translation' => 'Buat tasks dulu, tambahkan "Code", lalu cetak list terbaru.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to update the first element and display it.',
                    'question_translation' => 'Susun baris untuk mengubah elemen pertama lalu menampilkannya.',
                    'options' => [
                        'scores[0] = 75',
                        'print(scores[0])',
                        'scores = [60, 80]',
                    ],
                    'answer_key' => [
                        'position' => [
                            'scores = [60, 80]',
                            'scores[0] = 75',
                            'print(scores[0])',
                        ],
                    ],
                    'explanation' => 'Initialize scores, modify index 0, then print the new element.',
                    'explanation_translation' => 'Buat scores, ubah indeks 0, lalu cetak elemen barunya.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that raises an `IndexError` because the index is out of range.',
                    'question_translation' => 'Ketuk baris yang memicu `IndexError` karena indeks melewati batas list.',
                    'options' => [
                        'colors = ["red", "blue"]',
                        'print(colors[0])',
                        'print(colors[2])',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'A 2-element list only has valid positive indexes 0 and 1.',
                    'explanation_translation' => 'List berisi 2 elemen hanya memiliki indeks positif 0 dan 1.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that uses parentheses instead of square brackets to access an element.',
                    'question_translation' => 'Ketuk baris yang memakai tanda kurung biasa alih-alih kurung siku untuk mengakses elemen.',
                    'options' => [
                        'items = ["pen", "book"]',
                        'first = items(0)',
                        'print(first)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Use square brackets items[0] to index a list, not items(0).',
                    'explanation_translation' => 'Gunakan kurung siku items[0] untuk mengakses indeks list, bukan items(0).',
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
            'title' => 'For Loops & range() Iteration',
            'content' => <<<'MD'
# For Loops & range() Iteration

A `for` **loop** lets you **iterate** over every item in a **sequence** (such as a list or a string) without repeating code manually.

To repeat a block a specific number of times, use the **range** (`range()`) function:
- `range(4)` generates `0, 1, 2, 3` (starts at `0`, stops before `4`).
- `range(1, 4)` generates `1, 2, 3`.

**Common Mistakes:**
- Forgetting the colon `:` at the end of `for item in items:`.
- Expecting `range(5)` to include `5` (it stops at `4`).
MD,
            'content_translation' => <<<'MD'
# Perulangan For & Iterasi range()

Perulangan `for` (**loop**) memungkinkanmu **mengiterasi** setiap item dalam sebuah **urutan** (seperti list atau string) tanpa menulis kode berulang secara manual.

Untuk mengulang blok kode sejumlah kali tertentu, gunakan fungsi **range** (`range()`):
- `range(4)` menghasilkan `0, 1, 2, 3` (mulai dari `0` dan berhenti sebelum `4`).
- `range(1, 4)` menghasilkan `1, 2, 3`.

**Kesalahan Umum:**
- Lupa menulis titik dua `:` di akhir `for item in items:`.
- Mengira `range(5)` menyertakan `5` (padahal berhenti di `4`).
MD,
            'code_example' => "names = [\"Ali\", \"Budi\"]\nfor name in names:\n    print(\"Hi\", name)\n\nfor i in range(3):\n    print(i)  # 0, 1, 2\n",
            'terms' => [
                [
                    'term' => 'loop',
                    'meaning' => 'perulangan',
                    'definition' => 'A structure that repeats a block of code multiple times.',
                    'example' => 'Use a `for` ___ to process every item in a list.',
                ],
                [
                    'term' => 'iterate',
                    'meaning' => 'mengiterasi / menelusuri satu per satu',
                    'definition' => 'To go through each item in a sequence one by one.',
                    'example' => 'A `for` loop lets you ___ over a list of scores.',
                ],
                [
                    'term' => 'range',
                    'meaning' => 'rentang angka (range)',
                    'definition' => 'Built-in function that generates a sequence of integers.',
                    'example' => '`range(5)` generates numbers in the ___ `0` to `4`.',
                ],
                [
                    'term' => 'sequence',
                    'meaning' => 'urutan',
                    'definition' => 'An ordered collection of items, such as a list or string.',
                    'example' => 'Both a list and a string are types of ___.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which numbers does `range(4)` generate?',
                    'question_translation' => 'Angka apa saja yang dihasilkan oleh `range(4)`?',
                    'options' => [
                        '1, 2, 3, 4',
                        '0, 1, 2, 3',
                        '0, 1, 2, 3, 4',
                        '1, 2, 3',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'range(4) starts at 0 and stops before 4 (0, 1, 2, 3).',
                    'explanation_translation' => 'range(4) mulai dari 0 dan berhenti sebelum 4 (0, 1, 2, 3).',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'How many times does `for i in range(1, 4):` run?',
                    'question_translation' => 'Berapa kali `for i in range(1, 4):` berjalan?',
                    'options' => [
                        '2',
                        '3',
                        '4',
                        '5',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'range(1, 4) produces 1, 2, and 3, for a total of 3 iterations.',
                    'explanation_translation' => 'range(1, 4) menghasilkan 1, 2, dan 3, dengan total 3 iterasi.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the for loop keyword that connects the variable to the sequence.\nfor item ___ items:\n    print(item)",
                    'question_translation' => 'Lengkapi kata kunci for loop yang menghubungkan variabel dengan urutan.',
                    'options' => null,
                    'answer_key' => ['answer' => [['in']]],
                    'explanation' => 'Python uses for <var> in <sequence>: to iterate.',
                    'explanation_translation' => 'Python memakai pola for <var> in <urutan>: untuk iterasi.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Fill in the function name to loop 5 times from 0 to 4.\nfor i in ___(5):\n    print(i)",
                    'question_translation' => 'Isi nama fungsi untuk mengulang 5 kali dari 0 sampai 4.',
                    'options' => null,
                    'answer_key' => ['answer' => [['range']]],
                    'explanation' => 'range(5) creates a sequence of 5 integers: 0 through 4.',
                    'explanation_translation' => 'range(5) membuat urutan 5 angka: 0 hingga 4.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to iterate over a list of fruits and print each one.',
                    'question_translation' => 'Susun baris untuk mengiterasi list buah dan mencetak tiap elemennya.',
                    'options' => [
                        '    print(fruit)',
                        'fruits = ["apple", "pear"]',
                        'for fruit in fruits:',
                    ],
                    'answer_key' => [
                        'position' => [
                            'fruits = ["apple", "pear"]',
                            'for fruit in fruits:',
                            '    print(fruit)',
                        ],
                    ],
                    'explanation' => 'Define fruits, start the for loop, then indent print(fruit).',
                    'explanation_translation' => 'Buat fruits, mulai for loop, lalu indentasi print(fruit).',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to sum the numbers `0, 1, 2` using a `for` loop.',
                    'question_translation' => 'Susun baris untuk menjumlahkan angka `0, 1, 2` memakai `for` loop.',
                    'options' => [
                        'for n in range(3):',
                        'print(total)',
                        'total = 0',
                        '    total = total + n',
                    ],
                    'answer_key' => [
                        'position' => [
                            'total = 0',
                            'for n in range(3):',
                            '    total = total + n',
                            'print(total)',
                        ],
                    ],
                    'explanation' => 'Initialize total before the loop, update it inside, and print after.',
                    'explanation_translation' => 'Inisialisasi total sebelum loop, perbarui di dalam loop, lalu cetak setelahnya.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line missing a colon at the end of the `for` loop header.',
                    'question_translation' => 'Ketuk baris yang kehilangan titik dua di akhir header `for` loop.',
                    'options' => [
                        'nums = [1, 2, 3]',
                        'for n in nums',
                        '    print(n)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'A for statement must end with a colon :.',
                    'explanation_translation' => 'Pernyataan for wajib diakhiri titik dua :.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that fails because `print` is not indented inside the loop.',
                    'question_translation' => 'Ketuk baris yang error karena `print` tidak diberi indentasi di dalam loop.',
                    'options' => [
                        'for i in range(3):',
                        'print(i)',
                    ],
                    'answer_key' => ['line' => 2],
                    'explanation' => 'Code inside a for loop must be indented with spaces.',
                    'explanation_translation' => 'Kode di dalam for loop wajib diberi indentasi spasi.',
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
            'title' => 'While Loops, break & continue',
            'content' => <<<'MD'
# While Loops, break & continue

A `while` loop repeats a block of code as long as its condition stays `True`. Always **increment** or update your counter variable (for example, `count += 1`) inside the loop so it eventually stops and avoids an infinite loop.

You can control loop flow with two statements:
- `break`: Immediately exits the loop.
- `continue`: Skips the rest of the current iteration and jumps to the next one.

**Common Mistakes:**
- Forgetting to increment the counter inside a `while` loop (causes an infinite loop).
- Writing `stop` instead of `break`.
MD,
            'content_translation' => <<<'MD'
# Perulangan While, break & continue

Perulangan `while` terus mengulang blok kode selama kondisinya bernilai `True`. Selalu **naikkan (`increment`)** atau ubah variabel penghitung (misalnya `count += 1`) di dalam loop agar akhirnya berhenti dan tidak terjadi infinite loop.

Kamu bisa mengontrol alur perulangan dengan dua perintah:
- `break`: Langsung keluar dari loop.
- `continue`: Melewati sisa iterasi saat ini dan lanjut ke iterasi berikutnya.

**Kesalahan Umum:**
- Lupa menaikkan penghitung di dalam `while` loop (memicu perulangan tak terbatas).
- Menulis `stop` alih-alih `break`.
MD,
            'code_example' => "count = 0\nwhile count < 4:\n    count += 1\n    if count == 2:\n        continue\n    if count == 4:\n        break\n    print(count)  # 1, 3\n",
            'terms' => [
                [
                    'term' => 'increment',
                    'meaning' => 'menaikkan / menambah nilai',
                    'definition' => 'To increase a variable\'s value, usually by 1.',
                    'example' => 'Remember to ___ the counter so the `while` loop stops.',
                ],
                [
                    'term' => 'break',
                    'meaning' => 'menghentikan paksa (break)',
                    'definition' => 'Statement that immediately exits the current loop.',
                    'example' => 'Use ___ to stop the loop as soon as the target is found.',
                ],
                [
                    'term' => 'continue',
                    'meaning' => 'melewati iterasi (continue)',
                    'definition' => 'Statement that skips the rest of the current iteration.',
                    'example' => 'Use ___ to skip negative numbers and move to the next item.',
                ],
            ],
            'questions' => [
                [
                    'position' => 1,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'Which statement immediately exits the current loop?',
                    'question_translation' => 'Perintah mana yang langsung keluar dari perulangan saat ini?',
                    'options' => [
                        'stop',
                        'continue',
                        'break',
                        'exit_loop',
                    ],
                    'answer_key' => ['index' => 2],
                    'explanation' => 'break stops the loop immediately and moves to the code after it.',
                    'explanation_translation' => 'break langsung menghentikan loop dan melanjutkan kode setelahnya.',
                ],
                [
                    'position' => 2,
                    'type' => QuestionType::MultipleChoice,
                    'question' => 'What does `continue` do inside a loop?',
                    'question_translation' => 'Apa fungsi `continue` di dalam perulangan?',
                    'options' => [
                        'Ends the entire program',
                        'Skips the rest of the current iteration',
                        'Exits the loop permanently',
                        'Resets count to 0',
                    ],
                    'answer_key' => ['index' => 1],
                    'explanation' => 'continue skips remaining lines in the current cycle and jumps to the next iteration.',
                    'explanation_translation' => 'continue melewati sisa baris di siklus ini dan lanjut ke iterasi berikutnya.',
                ],
                [
                    'position' => 3,
                    'type' => QuestionType::FillBlank,
                    'question' => "Complete the loop header so it runs while n is less than 5.\n___ n < 5:\n    n += 1",
                    'question_translation' => 'Lengkapi header loop agar berjalan selama n kurang dari 5.',
                    'options' => null,
                    'answer_key' => ['answer' => [['while']]],
                    'explanation' => 'Use while when repeating code based on a condition.',
                    'explanation_translation' => 'Gunakan while saat mengulang kode berdasarkan suatu kondisi.',
                ],
                [
                    'position' => 4,
                    'type' => QuestionType::FillBlank,
                    'question' => "Increment step by 1 using shorthand addition assignment.\nstep ___ 1",
                    'question_translation' => 'Naikkan nilai step sebesar 1 menggunakan operator singkat.',
                    'options' => null,
                    'answer_key' => ['answer' => [['+=']]],
                    'explanation' => 'step += 1 is shorthand for step = step + 1.',
                    'explanation_translation' => 'step += 1 adalah bentuk singkat dari step = step + 1.',
                ],
                [
                    'position' => 5,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to print `1`, `2`, `3` using a `while` loop.',
                    'question_translation' => 'Susun baris untuk mencetak `1`, `2`, `3` memakai `while` loop.',
                    'options' => [
                        'while i <= 3:',
                        '    i += 1',
                        'i = 1',
                        '    print(i)',
                    ],
                    'answer_key' => [
                        'position' => [
                            'i = 1',
                            'while i <= 3:',
                            '    print(i)',
                            '    i += 1',
                        ],
                    ],
                    'explanation' => 'Start i at 1, test i <= 3, print i, then increment i so it stops after 3.',
                    'explanation_translation' => 'Mulai i = 1, uji i <= 3, cetak i, lalu naikkan i agar berhenti setelah 3.',
                ],
                [
                    'position' => 6,
                    'type' => QuestionType::ArrangeCode,
                    'question' => 'Arrange the lines to stop looping when `n` equals `2`.',
                    'question_translation' => 'Susun baris untuk menghentikan loop ketika `n` bernilai `2`.',
                    'options' => [
                        '        break',
                        'for n in range(5):',
                        '    print(n)',
                        '    if n == 2:',
                    ],
                    'answer_key' => [
                        'position' => [
                            'for n in range(5):',
                            '    if n == 2:',
                            '        break',
                            '    print(n)',
                        ],
                    ],
                    'explanation' => 'Check n == 2 inside the loop to break before printing 2.',
                    'explanation_translation' => 'Periksa n == 2 di dalam loop agar break berjalan sebelum mencetak 2.',
                ],
                [
                    'position' => 7,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line that causes an infinite loop because `count` never increases.',
                    'question_translation' => 'Ketuk baris yang memicu perulangan tak terbatas karena `count` tidak pernah bertambah.',
                    'options' => [
                        'count = 1',
                        'while count < 4:',
                        '    print(count)',
                        '    count = 1',
                    ],
                    'answer_key' => ['line' => 4],
                    'explanation' => 'Resetting count = 1 keeps count < 4 forever; use count += 1.',
                    'explanation_translation' => 'Menetapkan count = 1 terus-menerus membuat kondisi selalu benar; gunakan count += 1.',
                ],
                [
                    'position' => 8,
                    'type' => QuestionType::FindBug,
                    'question' => 'Tap the line with an invalid keyword used to exit a loop.',
                    'question_translation' => 'Ketuk baris dengan kata kunci tidak valid untuk keluar dari loop.',
                    'options' => [
                        'for x in range(5):',
                        '    if x == 3:',
                        '        stop',
                    ],
                    'answer_key' => ['line' => 3],
                    'explanation' => 'Python uses break to exit a loop, not stop.',
                    'explanation_translation' => 'Python memakai break untuk keluar dari loop, bukan stop.',
                ],
            ],
        ];
    }
}
