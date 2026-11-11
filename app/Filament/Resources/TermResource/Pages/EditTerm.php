<?php

namespace App\Filament\Resources\TermResource\Pages;

use App\Filament\Resources\TermResource;
use App\Models\Term;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Support\Str;

class EditTerm extends EditRecord
{
    protected static string $resource = TermResource::class;

    /**
     * @return array<Action>
     */
    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function mutateFormDataBeforeSave(array $data): array
    {
        $record = $this->getRecord();

        if (
            blank($data['slug'] ?? null) ||
            ($record instanceof Term && ($data['slug'] ?? null) === $record->slug && ($data['term'] ?? null) !== $record->term)
        ) {
            $data['slug'] = Str::slug((string) ($data['term'] ?? ''));
        } else {
            $data['slug'] = Str::slug((string) $data['slug']);
        }

        return $data;
    }
}
