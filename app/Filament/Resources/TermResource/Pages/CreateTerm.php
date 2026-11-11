<?php

namespace App\Filament\Resources\TermResource\Pages;

use App\Filament\Resources\TermResource;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Str;

class CreateTerm extends CreateRecord
{
    protected static string $resource = TermResource::class;

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $data['slug'] = filled($data['slug'] ?? null)
            ? Str::slug((string) $data['slug'])
            : Str::slug((string) ($data['term'] ?? ''));

        return $data;
    }
}
