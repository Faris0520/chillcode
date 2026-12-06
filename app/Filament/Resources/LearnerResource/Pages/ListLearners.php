<?php

namespace App\Filament\Resources\LearnerResource\Pages;

use App\Filament\Resources\LearnerResource;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Contracts\Support\Htmlable;

class ListLearners extends ListRecords
{
    protected static string $resource = LearnerResource::class;

    public function getSubheading(): string|Htmlable|null
    {
        return 'Buka satu learner untuk melihat riwayat belajar. Akun tidak diubah dari sini.';
    }
}
