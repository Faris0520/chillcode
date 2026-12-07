<?php

namespace Tests\Feature\Filament;

use App\Filament\Resources\LessonResource\Pages\EditLesson;
use App\Filament\Resources\LessonResource\RelationManagers\TermsRelationManager;
use App\Filament\Resources\TermResource;
use App\Filament\Resources\TermResource\Pages\CreateTerm;
use App\Filament\Resources\TermResource\Pages\EditTerm;
use App\Filament\Resources\TermResource\Pages\ListTerms;
use App\Models\Lesson;
use App\Models\Term;
use App\Models\Unit;
use App\Models\User;
use Filament\Actions\AttachAction;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\DetachAction;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class TermResourceTest extends TestCase
{
    use RefreshDatabase;

    public function test_learner_cannot_access_term_resource_pages(): void
    {
        $learner = User::factory()->learner()->create();
        $term = Term::factory()->create();

        $this->actingAs($learner)
            ->get(TermResource::getUrl('index'))
            ->assertForbidden();

        $this->actingAs($learner)
            ->get(TermResource::getUrl('create'))
            ->assertForbidden();

        $this->actingAs($learner)
            ->get(TermResource::getUrl('edit', ['record' => $term]))
            ->assertForbidden();
    }

    public function test_admin_can_render_term_pages_search_and_filter_by_lesson(): void
    {
        $admin = User::factory()->admin()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        $lessonOne = Lesson::factory()->for($unit)->create(['position' => 1, 'title' => 'Variables']);
        $lessonTwo = Lesson::factory()->for($unit)->create(['position' => 2, 'title' => 'Loops']);

        $termVariable = Term::factory()->create([
            'term' => 'Variable',
            'slug' => 'variable',
            'meaning' => 'Variabel penyimpan nilai',
            'definition' => 'A named storage location in memory.',
        ]);
        $termVariable->lessons()->attach([$lessonOne->id, $lessonTwo->id]);

        $termIndentation = Term::factory()->create([
            'term' => 'Indentation',
            'slug' => 'indentation',
            'meaning' => 'Lekukan spasi awal baris',
            'definition' => 'Spaces at the beginning of a code line.',
        ]);
        $termIndentation->lessons()->attach([$lessonTwo->id]);

        $this->actingAs($admin)
            ->get(TermResource::getUrl('index'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(TermResource::getUrl('create'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(TermResource::getUrl('edit', ['record' => $termVariable]))
            ->assertOk();

        // Search by term and by meaning, plus verify lessons_count column
        Livewire::actingAs($admin)
            ->test(ListTerms::class)
            ->assertCanSeeTableRecords([$termIndentation, $termVariable], inOrder: true)
            ->assertTableColumnStateSet('lessons_count', 2, record: $termVariable)
            ->assertTableColumnStateSet('lessons_count', 1, record: $termIndentation)
            ->searchTable('Variable')
            ->assertCanSeeTableRecords([$termVariable])
            ->assertCanNotSeeTableRecords([$termIndentation])
            ->searchTable('Lekukan spasi')
            ->assertCanSeeTableRecords([$termIndentation])
            ->assertCanNotSeeTableRecords([$termVariable]);

        // Filter by lesson
        Livewire::actingAs($admin)
            ->test(ListTerms::class)
            ->filterTable('lessons', $lessonOne->id)
            ->assertCanSeeTableRecords([$termVariable])
            ->assertCanNotSeeTableRecords([$termIndentation]);
    }

    public function test_admin_can_create_update_and_delete_term_with_lesson_pivot_links(): void
    {
        $admin = User::factory()->admin()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        $lessonOne = Lesson::factory()->for($unit)->create(['position' => 1, 'title' => 'Lesson 1']);
        $lessonTwo = Lesson::factory()->for($unit)->create(['position' => 2, 'title' => 'Lesson 2']);

        Livewire::actingAs($admin)
            ->test(CreateTerm::class)
            ->fillForm([
                'term' => 'Boolean Expression',
                'meaning' => 'Ekspresi bernilai benar atau salah',
                'definition' => 'An expression that evaluates to True or False.',
                'example' => "is_ready = True\nprint(is_ready)",
                'lessons' => [$lessonOne->id, $lessonTwo->id],
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $term = Term::query()->where('term', 'Boolean Expression')->firstOrFail();

        $this->assertSame('boolean-expression', $term->slug);
        $this->assertSame('Ekspresi bernilai benar atau salah', $term->meaning);
        $this->assertSame('An expression that evaluates to True or False.', $term->definition);
        $this->assertSame("is_ready = True\nprint(is_ready)", $term->example);
        $this->assertDatabaseHas('lesson_term', [
            'lesson_id' => $lessonOne->id,
            'term_id' => $term->id,
        ]);
        $this->assertDatabaseHas('lesson_term', [
            'lesson_id' => $lessonTwo->id,
            'term_id' => $term->id,
        ]);

        // Update term and sync lessons
        Livewire::actingAs($admin)
            ->test(EditTerm::class, ['record' => $term->getRouteKey()])
            ->fillForm([
                'term' => 'Conditional Statement',
                'meaning' => 'Pernyataan bersyarat',
                'definition' => 'A statement that runs code based on a condition.',
                'example' => "if score >= 70:\n    print('Pass')",
                'lessons' => [$lessonTwo->id],
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $term->refresh();

        $this->assertSame('Conditional Statement', $term->term);
        $this->assertSame('conditional-statement', $term->slug);
        $this->assertSame('Pernyataan bersyarat', $term->meaning);
        $this->assertDatabaseMissing('lesson_term', [
            'lesson_id' => $lessonOne->id,
            'term_id' => $term->id,
        ]);
        $this->assertDatabaseHas('lesson_term', [
            'lesson_id' => $lessonTwo->id,
            'term_id' => $term->id,
        ]);

        // Delete term
        Livewire::actingAs($admin)
            ->test(EditTerm::class, ['record' => $term->getRouteKey()])
            ->callAction(DeleteAction::class);

        $this->assertDatabaseMissing('terms', [
            'id' => $term->id,
        ]);
        $this->assertDatabaseMissing('lesson_term', [
            'term_id' => $term->id,
        ]);
    }

    public function test_term_form_rejects_empty_required_fields_and_duplicate_terms(): void
    {
        $admin = User::factory()->admin()->create();
        Term::factory()->create([
            'term' => 'Function',
            'slug' => 'function',
        ]);

        // Empty required fields
        Livewire::actingAs($admin)
            ->test(CreateTerm::class)
            ->fillForm([
                'term' => '',
                'meaning' => '',
                'definition' => '',
            ])
            ->call('create')
            ->assertHasFormErrors([
                'term' => 'required',
                'meaning' => 'required',
                'definition' => 'required',
            ]);

        // Duplicate term
        Livewire::actingAs($admin)
            ->test(CreateTerm::class)
            ->fillForm([
                'term' => 'Function',
                'meaning' => 'Fungsi',
                'definition' => 'A reusable block of code.',
            ])
            ->call('create')
            ->assertHasFormErrors([
                'term' => 'unique',
            ]);

        // Max length on term (> 100 chars)
        Livewire::actingAs($admin)
            ->test(CreateTerm::class)
            ->fillForm([
                'term' => str_repeat('a', 101),
                'meaning' => 'Arti',
                'definition' => 'Definition text.',
            ])
            ->call('create')
            ->assertHasFormErrors([
                'term' => 'max',
            ]);
    }

    public function test_term_form_rejects_a_term_whose_generated_slug_is_already_used(): void
    {
        $admin = User::factory()->admin()->create();
        Term::factory()->create([
            'term' => 'variable',
            'slug' => 'variable',
            'meaning' => 'variabel',
            'definition' => 'A name that stores a value.',
        ]);
        $other = Term::factory()->create([
            'term' => 'loop',
            'slug' => 'loop',
            'meaning' => 'perulangan',
            'definition' => 'Repeats code.',
        ]);

        Livewire::actingAs($admin)
            ->test(CreateTerm::class)
            ->fillForm([
                'term' => 'Variable',
                'slug' => '',
                'meaning' => 'Variabel',
                'definition' => 'A named storage location.',
            ])
            ->set('data.slug', '')
            ->call('create')
            ->assertHasFormErrors([
                'term' => 'Slug dari istilah ini sudah dipakai.',
            ]);

        $this->assertDatabaseMissing('terms', [
            'term' => 'Variable',
        ]);

        Livewire::actingAs($admin)
            ->test(EditTerm::class, ['record' => $other->getRouteKey()])
            ->fillForm([
                'term' => 'Variable',
                'meaning' => 'Variabel',
                'definition' => 'A named storage location.',
            ])
            ->set('data.slug', 'loop')
            ->call('save')
            ->assertHasFormErrors([
                'term' => 'Slug dari istilah ini sudah dipakai.',
            ]);

        $other->refresh();

        $this->assertSame('loop', $other->term);
        $this->assertSame('loop', $other->slug);
    }

    public function test_term_form_rejects_a_term_that_does_not_generate_a_slug(): void
    {
        $admin = User::factory()->admin()->create();

        Livewire::actingAs($admin)
            ->test(CreateTerm::class)
            ->fillForm([
                'term' => '???',
                'meaning' => 'Tanda tanya',
                'definition' => 'Punctuation only.',
            ])
            ->call('create')
            ->assertHasFormErrors([
                'term' => 'Istilah ini tidak menghasilkan slug yang valid.',
            ]);

        $this->assertDatabaseMissing('terms', [
            'term' => '???',
        ]);
    }

    public function test_admin_can_attach_and_detach_terms_via_lesson_terms_relation_manager(): void
    {
        $admin = User::factory()->admin()->create();
        $lesson = Lesson::factory()->create(['position' => 1]);
        $term = Term::factory()->create([
            'term' => 'Syntax',
            'slug' => 'syntax',
            'meaning' => 'Aturan penulisan kode',
        ]);

        Livewire::actingAs($admin)
            ->test(EditLesson::class, [
                'record' => $lesson->getRouteKey(),
                'activeRelationManager' => '1',
            ])
            ->assertSeeLivewire(TermsRelationManager::class);

        Livewire::actingAs($admin)
            ->test(TermsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(AttachAction::class)->table(), data: [
                'recordId' => $term->id,
            ])
            ->assertHasNoFormErrors()
            ->assertCanSeeTableRecords([$term]);

        $this->assertDatabaseHas('lesson_term', [
            'lesson_id' => $lesson->id,
            'term_id' => $term->id,
        ]);

        Livewire::actingAs($admin)
            ->test(TermsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(DetachAction::class)->table($term))
            ->assertCanNotSeeTableRecords([$term]);

        $this->assertDatabaseMissing('lesson_term', [
            'lesson_id' => $lesson->id,
            'term_id' => $term->id,
        ]);
    }

    public function test_admin_can_create_a_term_from_the_lesson_and_it_is_attached(): void
    {
        $admin = User::factory()->admin()->create();
        $lesson = Lesson::factory()->create(['position' => 1]);

        Livewire::actingAs($admin)
            ->test(TermsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'term' => 'Variable',
                'meaning' => 'Variabel',
                'definition' => 'A named storage location.',
                'example' => 'x = 1',
            ])
            ->assertHasNoFormErrors();

        $term = Term::query()->where('term', 'Variable')->firstOrFail();

        $this->assertSame('variable', $term->slug);
        $this->assertDatabaseHas('lesson_term', [
            'lesson_id' => $lesson->id,
            'term_id' => $term->id,
        ]);
    }
}
