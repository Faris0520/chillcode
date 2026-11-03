<?php

namespace Database\Factories;

use App\Enums\TranslationLevel;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Unit>
 */
class UnitFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->words(3, true),
            'description' => fake()->optional()->sentence(),
            'position' => fake()->unique()->numberBetween(1, 100000),
            'translation_level' => fake()->randomElement(TranslationLevel::cases()),
        ];
    }
}
