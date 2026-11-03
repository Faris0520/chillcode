<?php

namespace Database\Factories;

use App\Models\Lesson;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Lesson>
 */
class LessonFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'unit_id' => Unit::factory(),
            'title' => fake()->sentence(4),
            'content' => fake()->paragraphs(3, true),
            'content_translation' => fake()->paragraphs(2, true),
            'code_example' => "print('Hello')\n",
            'position' => fake()->unique()->numberBetween(1, 100000),
        ];
    }
}
