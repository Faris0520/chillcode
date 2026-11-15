<?php

namespace App\Http\Controllers;

use App\Enums\LessonStatus;
use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\Unit;
use App\Services\ProgressService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LearnController extends Controller
{
    public function __construct(public ProgressService $progressService) {}

    /**
     * Display the learning roadmap with units and lessons.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();

        $units = Unit::query()
            ->with(['lessons' => static fn ($query) => $query->orderBy('position')])
            ->orderBy('position')
            ->get();

        $statuses = $this->progressService->lessonStatus($user);

        $unitsData = $units->map(static function (Unit $unit) use ($statuses): array {
            $lessons = $unit->lessons->map(static function (Lesson $lesson) use ($statuses): array {
                $status = $statuses->get($lesson->id, LessonStatus::Locked);

                return [
                    'id' => $lesson->id,
                    'title' => $lesson->title,
                    'position' => $lesson->position,
                    'status' => $status->value,
                ];
            })->values();

            $passedCount = $lessons->where('status', LessonStatus::Passed->value)->count();

            return [
                'id' => $unit->id,
                'title' => $unit->title,
                'description' => $unit->description,
                'position' => $unit->position,
                'translation_level' => $unit->translation_level instanceof TranslationLevel
                    ? $unit->translation_level->value
                    : (string) $unit->translation_level,
                'passed_count' => $passedCount,
                'lesson_count' => $lessons->count(),
                'lessons' => $lessons->all(),
            ];
        })->values()->all();

        return Inertia::render('Learn/Map', [
            'units' => $unitsData,
        ]);
    }
}
