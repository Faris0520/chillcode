<?php

namespace Database\Factories;

use App\Models\Term;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Term>
 */
class TermFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $term = fake()->unique()->lexify('term????');

        return [
            'term' => $term,
            'slug' => Str::slug($term),
            'meaning' => fake()->words(2, true),
            'definition' => fake()->sentence(),
            'example' => fake()->optional()->sentence(),
        ];
    }
}
