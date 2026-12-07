<?php

namespace Tests\Feature\Filament;

use App\Enums\QuestionType;
use App\Filament\Resources\LessonResource;
use App\Filament\Resources\LessonResource\Pages\CreateLesson;
use App\Filament\Resources\LessonResource\Pages\EditLesson;
use App\Filament\Resources\LessonResource\Pages\ListLessons;
use App\Filament\Resources\LessonResource\RelationManagers\QuestionsRelationManager;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Unit;
use App\Models\User;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class LessonResourceTest extends TestCase
{
    use RefreshDatabase;

    public function test_learner_cannot_access_lesson_resource_pages(): void
    {
        $learner = User::factory()->learner()->create();
        $lesson = Lesson::factory()->create();

        $this->actingAs($learner)
            ->get(LessonResource::getUrl('index'))
            ->assertForbidden();

        $this->actingAs($learner)
            ->get(LessonResource::getUrl('create'))
            ->assertForbidden();

        $this->actingAs($learner)
            ->get(LessonResource::getUrl('edit', ['record' => $lesson]))
            ->assertForbidden();
    }

    public function test_admin_can_render_lesson_resource_pages_and_filter_by_unit(): void
    {
        $admin = User::factory()->admin()->create();
        $unitOne = Unit::factory()->create(['position' => 1, 'title' => 'Unit 1']);
        $unitTwo = Unit::factory()->create(['position' => 2, 'title' => 'Unit 2']);

        $lessonOne = Lesson::factory()->for($unitOne)->create(['position' => 1, 'title' => 'Pelajaran 1']);
        $lessonTwo = Lesson::factory()->for($unitTwo)->create(['position' => 1, 'title' => 'Pelajaran 2']);

        $this->actingAs($admin)
            ->get(LessonResource::getUrl('index'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(LessonResource::getUrl('create'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(LessonResource::getUrl('edit', ['record' => $lessonOne]))
            ->assertOk();

        Livewire::actingAs($admin)
            ->test(ListLessons::class)
            ->assertCanSeeTableRecords([$lessonOne, $lessonTwo])
            ->filterTable('unit_id', $unitOne->id)
            ->assertCanSeeTableRecords([$lessonOne])
            ->assertCanNotSeeTableRecords([$lessonTwo]);
    }

    public function test_admin_can_create_update_delete_and_reorder_lessons(): void
    {
        $admin = User::factory()->admin()->create();
        $unit = Unit::factory()->create(['position' => 1]);

        Livewire::actingAs($admin)
            ->test(CreateLesson::class)
            ->fillForm([
                'unit_id' => $unit->id,
                'title' => 'Variables and Assignment',
                'content' => 'In Python, a **variable** stores a value.',
                'content_translation' => 'Di Python, **variabel** menyimpan nilai.',
                'code_example' => "score = 10\nprint(score)",
                'position' => 1,
            ])
            ->call('create')
            ->assertHasNoFormErrors();

        $firstLesson = Lesson::query()->where('title', 'Variables and Assignment')->firstOrFail();

        $secondLesson = Lesson::factory()->for($unit)->create([
            'title' => 'Data Types',
            'position' => 2,
        ]);

        Livewire::actingAs($admin)
            ->test(EditLesson::class, ['record' => $firstLesson->getRouteKey()])
            ->assertSeeLivewire(QuestionsRelationManager::class)
            ->fillForm([
                'title' => 'Variables Updated',
                'code_example' => 'score = 20',
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->assertDatabaseHas('lessons', [
            'id' => $firstLesson->id,
            'title' => 'Variables Updated',
            'code_example' => 'score = 20',
        ]);

        $laterUnit = Unit::factory()->create(['position' => 2, 'title' => 'Unit Berikutnya']);
        $laterLesson = Lesson::factory()->for($laterUnit)->create([
            'title' => 'Materi Unit Berikut',
            'position' => 1,
        ]);

        Livewire::actingAs($admin)
            ->test(ListLessons::class)
            ->assertCanSeeTableRecords([$firstLesson, $secondLesson, $laterLesson], inOrder: true)
            ->call('reorderTable', [$secondLesson->id, $firstLesson->id]);

        $this->assertSame(1, $firstLesson->fresh()->position);
        $this->assertSame(2, $secondLesson->fresh()->position);

        Livewire::actingAs($admin)
            ->test(ListLessons::class)
            ->filterTable('unit_id', $unit->id)
            ->call('reorderTable', [$secondLesson->id, $firstLesson->id]);

        $this->assertSame(1, $secondLesson->fresh()->position);
        $this->assertSame(2, $firstLesson->fresh()->position);
        $this->assertSame(1, $laterLesson->fresh()->position);

        Livewire::actingAs($admin)
            ->test(EditLesson::class, ['record' => $secondLesson->getRouteKey()])
            ->callAction(DeleteAction::class);

        $this->assertDatabaseMissing('lessons', [
            'id' => $secondLesson->id,
        ]);
    }

    public function test_lesson_position_must_be_unique_within_the_same_unit(): void
    {
        $admin = User::factory()->admin()->create();
        $unit = Unit::factory()->create(['position' => 1]);
        Lesson::factory()->for($unit)->create(['position' => 1]);

        Livewire::actingAs($admin)
            ->test(CreateLesson::class)
            ->fillForm([
                'unit_id' => $unit->id,
                'title' => 'Duplikat Posisi',
                'content' => 'Isi materi.',
                'position' => 1,
            ])
            ->call('create')
            ->assertHasFormErrors(['position' => 'unique']);
    }

    public function test_admin_can_manage_all_four_question_types_and_reorder_via_relation_manager(): void
    {
        $admin = User::factory()->admin()->create();
        $lesson = Lesson::factory()->create(['position' => 1]);

        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::MultipleChoice->value,
                'position' => 1,
                'question' => 'What does `print()` do?',
                'question_translation' => 'Apa fungsi `print()`?',
                'options' => ['Reads input', 'Displays output', 'Deletes a variable'],
                'answer_key' => ['index' => 2],
                'explanation' => '`print()` displays output to the screen.',
                'explanation_translation' => '`print()` menampilkan output ke layar.',
            ])
            ->assertHasNoFormErrors()
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::ArrangeCode->value,
                'position' => 2,
                'question' => 'Arrange the lines to print 5.',
                'options' => ['print(x)', 'x = 5'],
                'answer_key' => ['position' => ['x = 5', 'print(x)']],
                'explanation' => 'Assign `x` before printing it.',
            ])
            ->assertHasNoFormErrors()
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::FillBlank->value,
                'position' => 3,
                'question' => 'Use ___ to display output in Python.',
                'answer_key' => ['answer' => [['print', 'print()']]],
                'explanation' => 'The `print` function outputs text.',
            ])
            ->assertHasNoFormErrors()
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::FindBug->value,
                'position' => 4,
                'question' => 'Which line contains a bug?',
                'options' => ['x = 10', 'y = 20', 'pritn(x + y)'],
                'answer_key' => ['line' => 3],
                'explanation' => '`pritn` is a typo for `print`.',
            ])
            ->assertHasNoFormErrors();

        $questions = $lesson->questions()->orderBy('position')->get();
        $this->assertCount(4, $questions);

        $multipleChoice = $questions[0];
        $arrangeCode = $questions[1];
        $fillBlank = $questions[2];
        $findBug = $questions[3];

        $this->assertSame(QuestionType::MultipleChoice, $multipleChoice->type);
        $this->assertSame(['Reads input', 'Displays output', 'Deletes a variable'], $multipleChoice->options);
        $this->assertSame(['index' => 1], $multipleChoice->answer_key);

        $this->assertSame(QuestionType::ArrangeCode, $arrangeCode->type);
        $this->assertSame(['print(x)', 'x = 5'], $arrangeCode->options);
        $this->assertSame(['position' => ['x = 5', 'print(x)']], $arrangeCode->answer_key);

        $this->assertSame(QuestionType::FillBlank, $fillBlank->type);
        $this->assertNull($fillBlank->options);
        $this->assertSame(['answer' => [['print', 'print()']]], $fillBlank->answer_key);

        $this->assertSame(QuestionType::FindBug, $findBug->type);
        $this->assertSame(['x = 10', 'y = 20', 'pritn(x + y)'], $findBug->options);
        $this->assertSame(['line' => 3], $findBug->answer_key);

        // Update an existing question and verify answer_key is hydrated and updated properly
        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(EditAction::class)->table($multipleChoice), data: [
                'question' => 'Updated question text',
                'options' => ['Reads input', 'Displays output', 'Deletes a variable'],
                'answer_key' => ['index' => 3],
            ])
            ->assertHasNoFormErrors();

        $multipleChoice->refresh();
        $this->assertSame('Updated question text', $multipleChoice->question);
        $this->assertSame(['index' => 2], $multipleChoice->answer_key);

        // Reorder questions
        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->call('reorderTable', [$findBug->id, $fillBlank->id, $arrangeCode->id, $multipleChoice->id]);

        $this->assertSame(1, $findBug->fresh()->position);
        $this->assertSame(4, $multipleChoice->fresh()->position);

        // Delete a question
        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(DeleteAction::class)->table($findBug));

        $this->assertDatabaseMissing('questions', [
            'id' => $findBug->id,
        ]);
    }

    public function test_question_relation_manager_validates_answer_key_per_type(): void
    {
        $admin = User::factory()->admin()->create();
        $lesson = Lesson::factory()->create(['position' => 1]);

        // multiple_choice: index out of bounds (options has 2 items: 0 and 1, index 2 is invalid)
        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::MultipleChoice->value,
                'position' => 1,
                'question' => 'Pick one',
                'options' => ['Option A', 'Option B'],
                'answer_key' => ['index' => 3],
                'explanation' => 'Explanation',
            ])
            ->assertHasFormErrors(['answer_key.index']);

        // find_bug: line out of bounds (options has 2 lines: 1 and 2, line 3 is invalid)
        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::FindBug->value,
                'position' => 1,
                'question' => 'Find the bug',
                'options' => ['x = 1', 'y = 2'],
                'answer_key' => ['line' => 3],
                'explanation' => 'Explanation',
            ])
            ->assertHasFormErrors(['answer_key.line']);

        // arrange_code: answer_key.position does not contain the same lines as options
        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::ArrangeCode->value,
                'position' => 1,
                'question' => 'Arrange the lines',
                'options' => ['print(x)', 'x = 1'],
                'answer_key' => ['position' => ['x = 999', 'print(x)']],
                'explanation' => 'Explanation',
            ])
            ->assertHasFormErrors(['answer_key.position']);

        // fill_blank: question missing ___ or blank count mismatch
        Livewire::actingAs($admin)
            ->test(QuestionsRelationManager::class, [
                'ownerRecord' => $lesson,
                'pageClass' => EditLesson::class,
            ])
            ->callAction(TestAction::make(CreateAction::class)->table(), data: [
                'type' => QuestionType::FillBlank->value,
                'position' => 1,
                'question' => 'Use ___ and ___ in Python.',
                'answer_key' => ['answer' => [['print']]],
                'explanation' => 'Explanation',
            ])
            ->assertHasFormErrors(['answer_key.answer']);

        $this->assertSame(0, Question::query()->count());
    }
}
