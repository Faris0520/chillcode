<?php

namespace App\Http\Controllers;

use App\Http\Requests\AnswerQuestionRequest;
use App\Http\Resources\QuestionResource;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Question;
use App\Models\User;
use App\Services\AnswerChecker;
use App\Services\LessonCompletionService;
use App\Services\TranslationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class LessonAttemptController extends Controller
{
    public function __construct(
        private AnswerChecker $checker,
        private LessonCompletionService $completion,
        private TranslationService $translation,
    ) {}

    /**
     * Start a lesson attempt and return the questions without answer keys.
     */
    public function store(Request $request, Lesson $lesson): JsonResponse
    {
        Gate::authorize('access', $lesson);

        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        /** @var array{translation_open_count?: int|null} $validated */
        $validated = $request->validate([
            'translation_open_count' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ]);

        $translationOpenCount = (int) ($validated['translation_open_count'] ?? 0);
        $questions = $lesson->questions()->orderBy('position')->orderBy('id')->get();

        $attempt = Cache::lock('lesson-start:'.$user->id.':'.$lesson->id, 10)->block(5, function () use ($user, $lesson, $questions, $translationOpenCount): LessonAttempt {
            return DB::transaction(function () use ($user, $lesson, $questions, $translationOpenCount): LessonAttempt {
                $attemptNumber = LessonAttempt::query()
                    ->where('user_id', $user->id)
                    ->where('lesson_id', $lesson->id)
                    ->lockForUpdate()
                    ->count() + 1;

                return LessonAttempt::query()->create([
                    'user_id' => $user->id,
                    'lesson_id' => $lesson->id,
                    'attempt_number' => $attemptNumber,
                    'total_questions' => $questions->count(),
                    'translation_open_count' => $translationOpenCount,
                    'started_at' => now(),
                ]);
            });
        });

        return response()->json([
            'attempt_id' => $attempt->id,
            'questions' => QuestionResource::collectionFor($questions, $this->translation->showsTranslation($lesson)),
        ]);
    }

    /**
     * Grade one answer. Wrong answers can be retried once after the first round.
     */
    public function answer(AnswerQuestionRequest $request, LessonAttempt $attempt): JsonResponse
    {
        $question = Question::query()->findOrFail($request->integer('question_id'));
        $answer = $request->validated('answer');

        if (! is_array($answer)) {
            throw ValidationException::withMessages([
                'answer' => 'Jawaban harus berupa data soal.',
            ]);
        }

        /** @var array<string, mixed> $answer */
        $payload = Cache::lock('lesson-attempt:'.$attempt->id, 10)->block(5, function () use ($request, $attempt, $question, $answer): array {
            return DB::transaction(function () use ($request, $attempt, $question, $answer): array {
                $current = LessonAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();
                $user = $request->user();

                if (! $user instanceof User || (int) $current->user_id !== (int) $user->id || $current->completed_at !== null) {
                    abort(403);
                }

                $existingAnswers = $current->answerAttempts()
                    ->where('question_id', $question->id)
                    ->count();

                if ($existingAnswers >= 2) {
                    throw ValidationException::withMessages([
                        'question_id' => 'Soal ini sudah dijawab dua kali.',
                    ]);
                }

                $isRetry = $existingAnswers > 0;

                if ($isRetry) {
                    $firstAnswer = $current->answerAttempts()
                        ->where('question_id', $question->id)
                        ->where('is_retry', false)
                        ->firstOrFail();

                    if ($firstAnswer->is_correct) {
                        throw ValidationException::withMessages([
                            'question_id' => 'Soal yang sudah dijawab benar tidak dapat diulang.',
                        ]);
                    }

                    $answeredQuestions = $current->answerAttempts()
                        ->where('is_retry', false)
                        ->distinct()
                        ->count('question_id');

                    if ($answeredQuestions < $current->total_questions) {
                        throw ValidationException::withMessages([
                            'question_id' => 'Selesaikan semua soal putaran pertama sebelum mengulang.',
                        ]);
                    }
                }

                $result = $this->checker->check($question, $answer);

                $current->answerAttempts()->create([
                    'question_id' => $question->id,
                    'answer' => $answer,
                    'is_correct' => $result->isCorrect,
                    'is_retry' => $isRetry,
                ]);

                $current->loadMissing('lesson');

                $payload = [
                    'is_correct' => $result->isCorrect,
                    'explanation' => $result->explanation,
                    'correct_answer' => $result->correctAnswer,
                    'retry' => ! $result->isCorrect && ! $isRetry,
                ];

                if ($current->lesson !== null && $this->translation->showsTranslation($current->lesson)) {
                    $payload['explanation_translation'] = $question->explanation_translation;
                }

                return $payload;
            });
        });

        return response()->json($payload);
    }

    /**
     * Finish the attempt and return the summary.
     */
    public function complete(LessonAttempt $attempt): JsonResponse
    {
        Gate::authorize('complete', $attempt);

        $result = DB::transaction(function () use ($attempt) {
            $current = LessonAttempt::query()->whereKey($attempt->id)->lockForUpdate()->firstOrFail();

            if ($current->completed_at === null) {
                $answers = $current->answerAttempts()->get(['question_id', 'is_correct', 'is_retry']);
                $firstAnswers = $answers->where('is_retry', false);
                $retryIds = $answers->where('is_retry', true)->pluck('question_id');

                if ($current->total_questions === 0
                    || $firstAnswers->count() !== $current->total_questions
                    || $firstAnswers->where('is_correct', false)->whereNotIn('question_id', $retryIds)->isNotEmpty()) {
                    throw ValidationException::withMessages([
                        'attempt' => 'Selesaikan semua soal dan soal ulangan sebelum menyelesaikan pelajaran.',
                    ]);
                }
            }

            return $this->completion->complete($current);
        });

        return response()->json($result->toArray());
    }

    /**
     * Record a manual translation view during an open attempt.
     */
    public function openTranslation(LessonAttempt $attempt): Response
    {
        Gate::authorize('openTranslation', $attempt);

        $attempt->increment('translation_open_count');

        return response()->noContent();
    }
}
