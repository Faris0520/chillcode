<?php

namespace Database\Seeders;

use App\Enums\QuestionType;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Term;
use App\Models\Unit;
use Illuminate\Database\Seeder;

class SampleContentSeeder extends Seeder
{
    /**
     * Seed one lesson and one question of each type for local development.
     */
    public function run(): void
    {
        $unit = Unit::query()->where('position', 1)->firstOrFail();

        $lesson = Lesson::query()->updateOrCreate(
            [
                'unit_id' => $unit->id,
                'position' => 1,
            ],
            [
                'title' => 'Your First Program',
                'content' => <<<'MD'
# Your First Program

`print()` shows text on the screen. A variable stores a value you can use later.

```python
print("Hello, ChillCode")
name = "Budi"
print(name)
```
MD,
                'content_translation' => <<<'MD'
# Program Pertama

`print()` menampilkan teks di layar. Variabel menyimpan nilai untuk dipakai lagi.

```python
print("Hello, ChillCode")
name = "Budi"
print(name)
```
MD,
                'code_example' => "print(\"Hello, ChillCode\")\nname = \"Budi\"\nprint(name)\n",
            ],
        );

        foreach ($this->questions() as $question) {
            Question::query()->updateOrCreate(
                [
                    'lesson_id' => $lesson->id,
                    'position' => $question['position'],
                ],
                $question,
            );
        }

        // Lesson 2: if and else
        Lesson::query()->updateOrCreate(
            [
                'unit_id' => $unit->id,
                'position' => 2,
            ],
            [
                'title' => 'if and else',
                'content' => "# if and else\n\nUse `if` to make decisions in code.",
                'content_translation' => "# if dan else\n\nGunakan `if` untuk membuat keputusan dalam kode.",
                'code_example' => "age = 20\nif age >= 18:\n    print('Adult')\n",
            ],
        );

        // Lesson 3: Data Types
        Lesson::query()->updateOrCreate(
            [
                'unit_id' => $unit->id,
                'position' => 3,
            ],
            [
                'title' => 'Data Types',
                'content' => "# Data Types\n\nIntegers, floats, and strings.",
                'content_translation' => "# Tipe Data\n\nBilangan bulat, desimal, dan teks.",
                'code_example' => "x = 10\npi = 3.14\ngreeting = 'Halo'\n",
            ],
        );

        $term = Term::query()->updateOrCreate(
            ['term' => 'variable'],
            [
                'slug' => 'variable',
                'meaning' => 'variabel',
                'definition' => 'A name that stores a value.',
                'example' => 'name = "Budi"',
            ],
        );

        $lesson->terms()->syncWithoutDetaching([$term->id]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function questions(): array
    {
        return [
            [
                'type' => QuestionType::MultipleChoice,
                'question' => 'What does the print() function do?',
                'question_translation' => 'Apa yang dilakukan fungsi print()?',
                'options' => [
                    'Reads input from the keyboard',
                    'Displays output on the screen',
                    'Stores a value in a variable',
                    'Stops the program',
                ],
                'answer_key' => ['index' => 1],
                'explanation' => 'print() displays output on the screen.',
                'explanation_translation' => 'print() menampilkan keluaran di layar.',
                'position' => 1,
            ],
            [
                'type' => QuestionType::ArrangeCode,
                'question' => 'Arrange the lines so the program prints Adult when age is 18 or more.',
                'question_translation' => 'Susun baris agar program mencetak Adult bila age 18 atau lebih.',
                'options' => [
                    '    print("Adult")',
                    'age = 20',
                    'if age >= 18:',
                ],
                'answer_key' => [
                    'position' => ['age = 20', 'if age >= 18:', '    print("Adult")'],
                ],
                'explanation' => 'The condition comes before the indented print.',
                'explanation_translation' => 'Kondisi ditulis sebelum print yang menjorok.',
                'position' => 2,
            ],
            [
                'type' => QuestionType::FillBlank,
                'question' => "Complete the code so it prints the numbers 0, 1, and 2:\nfor i in ___(3):\n    ___(i)",
                'question_translation' => 'Lengkapi kode agar mencetak angka 0, 1, dan 2.',
                'options' => null,
                'answer_key' => [
                    'answer' => [['range'], ['print']],
                ],
                'explanation' => 'range(3) yields 0, 1, and 2. print displays each number.',
                'explanation_translation' => 'range(3) menghasilkan 0, 1, dan 2. print menampilkan tiap angka.',
                'position' => 3,
            ],
            [
                'type' => QuestionType::FindBug,
                'question' => 'Which line contains the bug?',
                'question_translation' => 'Baris mana yang berisi bug?',
                'options' => [
                    'def greet(name):',
                    '    message = "Hello, " + name',
                    '    print(mesage)',
                    'greet("Budi")',
                ],
                'answer_key' => ['line' => 3],
                'explanation' => 'Line 3 misspells message as mesage.',
                'explanation_translation' => 'Baris 3 salah menulis message menjadi mesage.',
                'position' => 4,
            ],
        ];
    }
}
