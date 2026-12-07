<?php

namespace App\Filament\Resources\LearnerResource\Pages;

use App\Filament\Resources\LearnerResource;
use Filament\Resources\Pages\ViewRecord;
use Illuminate\Contracts\Support\Htmlable;

class ViewLearner extends ViewRecord
{
    protected static string $resource = LearnerResource::class;

    public function getSubheading(): string|Htmlable|null
    {
        return 'Riwayat ini hanya untuk dilihat.';
    }
}
