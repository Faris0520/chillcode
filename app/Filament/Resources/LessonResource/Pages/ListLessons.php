<?php

namespace App\Filament\Resources\LessonResource\Pages;

use App\Filament\Resources\LessonResource;
use App\Models\Lesson;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Contracts\Support\Htmlable;
use Illuminate\Support\Facades\DB;

class ListLessons extends ListRecords
{
    protected static string $resource = LessonResource::class;

    public function getSubheading(): string|Htmlable|null
    {
        return 'Materi dikelompokkan per unit. Filter satu unit, lalu seret baris untuk mengubah urutan di unit itu.';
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

    /**
     * @param  array<int | string>  $order
     */
    public function reorderTable(array $order, int|string|null $draggedRecordKey = null): void
    {
        if (! $this->getTable()->isReorderable()) {
            return;
        }

        DB::transaction(function () use ($order, $draggedRecordKey): void {
            Lesson::query()
                ->whereIn('id', array_values($order))
                ->update(['position' => DB::raw('position + 1000000')]);

            parent::reorderTable($order, $draggedRecordKey);
        });
    }
}
