<?php

namespace Database\Seeders;

use Database\Seeders\Content\Unit1Seeder;
use Database\Seeders\Content\Unit2Seeder;
use Illuminate\Database\Seeder;

class ContentSeeder extends Seeder
{
    /**
     * Seed learning content for Units 1 and 2 idempotently.
     */
    public function run(): void
    {
        $this->call([
            Unit1Seeder::class,
            Unit2Seeder::class,
        ]);
    }
}
