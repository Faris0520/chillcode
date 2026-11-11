<?php

namespace Tests\Feature\Filament;

use App\Enums\TranslationLevel;
use App\Filament\Resources\UnitResource;
use App\Filament\Resources\UnitResource\Pages\CreateUnit;
use App\Filament\Resources\UnitResource\Pages\EditUnit;
use App\Filament\Resources\UnitResource\Pages\ListUnits;
use App\Models\Lesson;
use App\Models\Unit;
use App\Models\User;
use Filament\Actions\DeleteAction;
use Filament\Actions\Testing\TestAction;
use Filament\Notifications\Notification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class UnitResourceTest extends TestCase
{
    use RefreshDatabase;

    public function test_learner_cannot_access_unit_resource_pages(): void
    {
        $learner = User::factory()->learner()->create();
        $unit = Unit::factory()->create();

        $this->actingAs($learner)
            ->get(UnitResource::getUrl('index'))
            ->assertForbidden();

        $this->actingAs($learner)
            ->get(UnitResource::getUrl('create'))
            ->assertForbidden();

        $this->actingAs($learner)
            ->get(UnitResource::getUrl('edit', ['record' => $unit]))
            ->assertForbidden();
    }

    public function test_admin_can_render_unit_resource_pages_and_list_units_in_position_order(): void
    {
        $admin = User::factory()->admin()->create();
        $secondUnit = Unit::factory()->create([
            'title' => 'Unit Kedua',
            'position' => 2,
            'translation_level' => TranslationLevel::Partial,
        ]);
        $firstUnit = Unit::factory()->create([
            'title' => 'Unit Pertama',
            'position' => 1,
            'translation_level' => TranslationLevel::Full,
        ]);
        Lesson::factory()->count(2)->sequence(
            ['position' => 1],
            ['position' => 2],
        )->for($firstUnit)->create();

        $this->actingAs($admin)
            ->get(UnitResource::getUrl('index'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(UnitResource::getUrl('create'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(UnitResource::getUrl('edit', ['record' => $firstUnit]))
            ->assertOk();

        Livewire::actingAs($admin)
            ->test(ListUnits::class)
            ->assertCanSeeTableRecords([$firstUnit, $secondUnit], inOrder: true)
            ->assertTableColumnStateSet('lessons_count', 2, record: $firstUnit)
            ->assertTableColumnStateSet('lessons_count', 0, record: $secondUnit);
    }

    public function test_admin_can_create_unit_and_configure_translation_level(): void
    {
        $admin = User::factory()->admin()->create();

        Livewire::actingAs($admin)
            ->test(CreateUnit::class)
            ->fillForm([
                'title' => 'Unit 1: Dasar Pemrograman',
                'description' => 'Pengenalan variabel dan tipe data.',
                'position' => 1,
                'translation_level' => TranslationLevel::Partial->value,
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas('units', [
            'title' => 'Unit 1: Dasar Pemrograman',
            'description' => 'Pengenalan variabel dan tipe data.',
            'position' => 1,
            'translation_level' => TranslationLevel::Partial->value,
        ]);
    }

    public function test_unit_validation_enforces_required_max_length_and_unique_position(): void
    {
        $admin = User::factory()->admin()->create();
        Unit::factory()->create(['position' => 1]);

        Livewire::actingAs($admin)
            ->test(CreateUnit::class)
            ->fillForm([
                'title' => str_repeat('a', 151),
                'position' => 1,
                'translation_level' => null,
            ])
            ->call('create')
            ->assertHasFormErrors([
                'title' => 'max',
                'position' => 'unique',
                'translation_level' => 'required',
            ]);
    }

    public function test_admin_can_update_unit(): void
    {
        $admin = User::factory()->admin()->create();
        $unit = Unit::factory()->create([
            'title' => 'Judul Lama',
            'position' => 1,
            'translation_level' => TranslationLevel::Full,
        ]);

        Livewire::actingAs($admin)
            ->test(EditUnit::class, ['record' => $unit->getRouteKey()])
            ->fillForm([
                'title' => 'Judul Baru',
                'description' => 'Deskripsi diperbarui.',
                'position' => 3,
                'translation_level' => TranslationLevel::Minimal->value,
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $unit->refresh();

        $this->assertSame('Judul Baru', $unit->title);
        $this->assertSame('Deskripsi diperbarui.', $unit->description);
        $this->assertSame(3, $unit->position);
        $this->assertSame(TranslationLevel::Minimal, $unit->translation_level);
    }

    public function test_admin_can_delete_empty_unit(): void
    {
        $admin = User::factory()->admin()->create();
        $unit = Unit::factory()->create(['position' => 1]);

        Livewire::actingAs($admin)
            ->test(EditUnit::class, ['record' => $unit->getRouteKey()])
            ->callAction(DeleteAction::class);

        $this->assertDatabaseMissing('units', [
            'id' => $unit->id,
        ]);
    }

    public function test_deleting_unit_with_lessons_is_rejected_with_notification(): void
    {
        $admin = User::factory()->admin()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        Lesson::factory()->for($unit)->create(['position' => 1]);

        Livewire::actingAs($admin)
            ->test(EditUnit::class, ['record' => $unit->getRouteKey()])
            ->callAction(DeleteAction::class)
            ->assertActionHalted(DeleteAction::class);

        Notification::assertNotified('Unit tidak dapat dihapus');

        $this->assertDatabaseHas('units', [
            'id' => $unit->id,
        ]);

        Livewire::actingAs($admin)
            ->test(ListUnits::class)
            ->callAction(TestAction::make(DeleteAction::class)->table($unit))
            ->assertActionHalted(TestAction::make(DeleteAction::class)->table($unit));

        $this->assertDatabaseHas('units', [
            'id' => $unit->id,
        ]);
    }
}
