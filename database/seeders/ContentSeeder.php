<?php

namespace Database\Seeders;

use Database\Seeders\Content\Unit1Seeder;
use Database\Seeders\Content\Unit2Seeder;
use Database\Seeders\Content\Unit3Seeder;
use Database\Seeders\Content\Unit4Seeder;
use Illuminate\Database\Seeder;

class ContentSeeder extends Seeder
{
    /**
     * Seed learning content for Units 1 to 4 idempotently.
     */
    public function run(): void
    {
        $this->call([
            Unit1Seeder::class,
            Unit2Seeder::class,
            Unit3Seeder::class,
            Unit4Seeder::class,
        ]);
    }
}
