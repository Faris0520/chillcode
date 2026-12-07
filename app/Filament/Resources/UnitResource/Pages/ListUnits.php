<?php

namespace App\Filament\Resources\UnitResource\Pages;

use App\Filament\Resources\UnitResource;
use App\Models\Unit;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Contracts\Support\Htmlable;
use Illuminate\Support\Facades\DB;

class ListUnits extends ListRecords
{
    protected static string $resource = UnitResource::class;

    public function getSubheading(): string|Htmlable|null
    {
        return 'Urutan baris adalah urutan unit di peta belajar. Seret baris untuk mengubahnya.';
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
            Unit::query()
                ->whereIn('id', array_values($order))
                ->update(['position' => DB::raw('position + 1000000')]);

            parent::reorderTable($order, $draggedRecordKey);
        });
    }
}
