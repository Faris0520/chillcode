<?php

namespace App\Filament\Resources\UnitResource\Pages;

use App\Filament\Resources\LessonResource;
use App\Filament\Resources\UnitResource;
use App\Models\Unit;
use Filament\Actions\Action;
use Filament\Resources\Pages\EditRecord;
use Filament\Support\Icons\Heroicon;
use Illuminate\Contracts\Support\Htmlable;

class EditUnit extends EditRecord
{
    protected static string $resource = UnitResource::class;

    public function getSubheading(): string|Htmlable|null
    {
        return 'Materi unit ini diatur dari daftar Materi, terfilter ke unit ini.';
    }

    /**
     * @return array<Action>
     */
    protected function getHeaderActions(): array
    {
        return [
            Action::make('lessons')
                ->label('Lihat materi')
                ->icon(Heroicon::OutlinedBookOpen)
                ->color('gray')
                ->url(fn (): string => LessonResource::getUrl('index', [
                    'filters' => [
                        'unit_id' => ['value' => $this->getRecord() instanceof Unit ? $this->getRecord()->getKey() : null],
                    ],
                ])),
            UnitResource::deleteAction(),
        ];
    }
}
