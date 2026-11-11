<?php

namespace App\Filament\Resources\UnitResource\Pages;

use App\Filament\Resources\UnitResource;
use App\Models\Unit;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\EditRecord;

class EditUnit extends EditRecord
{
    protected static string $resource = UnitResource::class;

    /**
     * @return array<Action>
     */
    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make()
                ->before(static function (DeleteAction $action, Unit $record): void {
                    if ($record->lessons()->exists()) {
                        Notification::make()
                            ->danger()
                            ->title('Unit tidak dapat dihapus')
                            ->body('Unit yang masih memiliki materi tidak dapat dihapus.')
                            ->send();

                        $action->halt();
                    }
                }),
        ];
    }
}
