<?php

namespace Database\Seeders;

use App\Enums\TranslationLevel;
use App\Models\Unit;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    /**
     * Seed the four learning units.
     */
    public function run(): void
    {
        $units = [
            [
                'position' => 1,
                'title' => 'Pengenalan Python',
                'description' => 'Program pertama, print, dan variabel.',
                'translation_level' => TranslationLevel::Full,
            ],
            [
                'position' => 2,
                'title' => 'Tipe Data dan Operator',
                'description' => 'Angka, teks, dan operator dasar.',
                'translation_level' => TranslationLevel::Partial,
            ],
            [
                'position' => 3,
                'title' => 'Percabangan dan Perulangan',
                'description' => 'if, for, dan while.',
                'translation_level' => TranslationLevel::Partial,
            ],
            [
                'position' => 4,
                'title' => 'Fungsi dan List',
                'description' => 'def, parameter, dan list.',
                'translation_level' => TranslationLevel::Minimal,
            ],
        ];

        foreach ($units as $unit) {
            Unit::query()->updateOrCreate(
                ['position' => $unit['position']],
                $unit,
            );
        }
    }
}
