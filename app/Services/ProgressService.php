<?php

namespace App\Services;

use App\Enums\LessonStatus;
use App\Models\Lesson;
use App\Models\LessonAttempt;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Support\Collection;

class ProgressService
{
    /**
     * Compute each lesson status in global order for the given user.
     *
     * A passing attempt marks that lesson passed. The following lesson unlocks only while every earlier lesson is passed, so a pass that skips ahead does not open the lesson after it.
     *
     * @return Collection<int, LessonStatus>
     */
    public function lessonStatus(User $user): Collection
    {
        $lessons = Lesson::query()
            ->select('lessons.id', 'lessons.unit_id', 'lessons.position')
            ->join('units', 'units.id', '=', 'lessons.unit_id')
            ->orderBy('units.position')
            ->orderBy('lessons.position')
            ->orderBy('lessons.id')
            ->get();

        $passedLessonIds = LessonAttempt::query()
            ->where('user_id', $user->id)
            ->where('passed', true)
            ->pluck('lesson_id')
            ->flip();

        /** @var Collection<int, LessonStatus> $statuses */
        $statuses = collect();
        $previousLessonsPassed = true;

        foreach ($lessons as $lesson) {
            $hasPassed = $passedLessonIds->has($lesson->id);

            if ($hasPassed) {
                $status = LessonStatus::Passed;
            } elseif ($previousLessonsPassed) {
                $status = LessonStatus::Unlocked;
            } else {
                $status = LessonStatus::Locked;
            }

            if (! $hasPassed) {
                $previousLessonsPassed = false;
            }

            $statuses->put($lesson->id, $status);
        }

        return $statuses;
    }

    /**
     * Determine whether the user can access the given lesson.
     */
    public function canAccess(User $user, Lesson $lesson): bool
    {
        $status = $this->lessonStatus($user)->get($lesson->id);

        return in_array($status, [LessonStatus::Unlocked, LessonStatus::Passed], true);
    }

    /**
     * Find the next lesson in global order (units.position, lessons.position).
     */
    public function nextLesson(Lesson $lesson): ?Lesson
    {
        $unitPosition = $lesson->relationLoaded('unit') && $lesson->unit !== null
            ? $lesson->unit->position
            : Unit::query()->whereKey($lesson->unit_id)->value('position');

        if ($unitPosition === null) {
            return null;
        }

        return Lesson::query()
            ->select('lessons.*')
            ->join('units', 'units.id', '=', 'lessons.unit_id')
            ->where(function ($query) use ($unitPosition, $lesson): void {
                $query->where('units.position', '>', $unitPosition)
                    ->orWhere(function ($subQuery) use ($unitPosition, $lesson): void {
                        $subQuery->where('units.position', $unitPosition)
                            ->where('lessons.position', '>', $lesson->position);
                    });
            })
            ->orderBy('units.position')
            ->orderBy('lessons.position')
            ->orderBy('lessons.id')
            ->first();
    }
}
