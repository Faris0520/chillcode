<?php

namespace App\Filament\Resources\TermResource\Pages;

use App\Filament\Resources\TermResource;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Contracts\Support\Htmlable;

class ListTerms extends ListRecords
{
    protected static string $resource = TermResource::class;

    public function getSubheading(): string|Htmlable|null
    {
        return 'Arti singkat muncul saat learner mengetuk istilah. Definisi adalah penjelasan bahasa Inggris.';
    }

    /**
     * @return array<Action>
     */
    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
