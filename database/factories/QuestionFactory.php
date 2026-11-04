<?php

namespace Database\Factories;

use App\Enums\QuestionType;
use App\Models\Lesson;
use App\Models\Question;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Question>
 */
class QuestionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return $this->multipleChoiceDefinition();
    }

    public function multipleChoice(): static
    {
        return $this->state(fn (): array => $this->multipleChoiceDefinition());
    }

    public function arrangeCode(): static
    {
        return $this->state(fn (): array => [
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
        ]);
    }

    public function fillBlank(): static
    {
        return $this->state(fn (): array => [
            'type' => QuestionType::FillBlank,
            'question' => "Complete the code so it prints the numbers 0, 1, and 2:\nfor i in ___(3):\n    ___(i)",
            'question_translation' => 'Lengkapi kode agar mencetak angka 0, 1, dan 2.',
            'options' => null,
            'answer_key' => [
                'answer' => [['range'], ['print']],
            ],
            'explanation' => 'range(3) yields 0, 1, and 2. print displays each number.',
            'explanation_translation' => 'range(3) menghasilkan 0, 1, dan 2. print menampilkan tiap angka.',
        ]);
    }

    public function findBug(): static
    {
        return $this->state(fn (): array => [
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
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function multipleChoiceDefinition(): array
    {
        return [
            'lesson_id' => Lesson::factory(),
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
        ];
    }
}
