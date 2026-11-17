<?php

namespace App\Http\Controllers;

use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\Term;
use App\Models\User;
use App\Services\ProgressService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class LessonController extends Controller
{
    public function __construct(private ProgressService $progress) {}

    /**
     * Show the lesson material. Questions are loaded only after the learner starts.
     */
    public function show(Request $request, Lesson $lesson): Response|RedirectResponse
    {
        $user = $request->user();

        if (! $user instanceof User || ! $this->progress->canAccess($user, $lesson)) {
            return redirect()
                ->route('learn')
                ->with('error', 'Materi ini masih terkunci. Selesaikan materi sebelumnya terlebih dahulu.');
        }

        $lesson->load([
            'unit',
            'terms' => fn ($query) => $query->orderBy('term'),
        ]);

        $level = $lesson->unit?->translation_level;

        return Inertia::render('Lessons/Show', [
            'lesson' => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'content_html' => Str::markdown($lesson->content, [
                    'html_input' => 'strip',
                    'allow_unsafe_links' => false,
                ]),
                'code_example' => $lesson->code_example,
                'translation_level' => $level instanceof TranslationLevel ? $level->value : (string) $level,
                'content_translation' => $lesson->showsTranslation() ? $lesson->content_translation : null,
            ],
            'terms' => $lesson->terms->map(fn (Term $term): array => [
                'id' => $term->id,
                'term' => $term->term,
                'meaning' => $term->meaning,
            ])->values()->all(),
            'question_count' => $lesson->questions()->count(),
        ]);
    }
}
