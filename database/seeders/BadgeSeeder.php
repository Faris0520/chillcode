<?php

namespace Database\Seeders;

use App\Models\Badge;
use Illuminate\Database\Seeder;

class BadgeSeeder extends Seeder
{
    /**
     * Seed the eight badges.
     */
    public function run(): void
    {
        $badges = [
            [
                'code' => 'hello_world',
                'name' => 'Hello World',
                'description' => 'Lulus materi pertama kali (materi apa pun).',
            ],
            [
                'code' => 'perfect_run',
                'name' => 'Perfect Run',
                'description' => 'Akurasi 100% pada sebuah percobaan materi (tanpa ulangan).',
            ],
            [
                'code' => 'on_fire',
                'name' => 'On Fire',
                'description' => 'Streak 3 hari berturut-turut.',
            ],
            [
                'code' => 'week_warrior',
                'name' => 'Week Warrior',
                'description' => 'Streak 7 hari berturut-turut.',
            ],
            [
                'code' => 'unit_clear',
                'name' => 'Unit Clear',
                'description' => 'Semua materi dalam satu unit lulus.',
            ],
            [
                'code' => 'pythonista',
                'name' => 'Pythonista',
                'description' => 'Seluruh 12 materi dari 4 unit lulus.',
            ],
            [
                'code' => 'word_collector',
                'name' => 'Word Collector',
                'description' => 'Minimal 20 istilah di kamus pribadi.',
            ],
            [
                'code' => 'xp_500',
                'name' => 'XP 500',
                'description' => 'Total XP mencapai 500.',
            ],
        ];

        foreach ($badges as $badge) {
            Badge::query()->updateOrCreate(
                ['code' => $badge['code']],
                [
                    'name' => $badge['name'],
                    'description' => $badge['description'],
                    'icon' => null,
                ],
            );
        }
    }
}
