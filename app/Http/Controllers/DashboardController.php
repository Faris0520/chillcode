<?php

namespace App\Http\Controllers;

use App\Models\LessonAttempt;
use App\Models\User;
use App\Services\BadgeService;
use App\Services\LeitnerService;
use App\Services\ProgressService;
use App\Services\StreakService;
use App\Services\XpService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private ProgressService $progress,
        private XpService $xp,
        private StreakService $streak,
        private LeitnerService $leitner,
        private BadgeService $badges,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        $totalXp = (int) $user->xp;
        $terms = $this->leitner->summary($user);
        $badges = $this->badges->catalog($user);
        $earnedBadges = array_values(array_filter($badges, fn (array $badge): bool => $badge['earned']));

        usort($earnedBadges, fn (array $a, array $b): int => strcmp((string) $b['earned_at'], (string) $a['earned_at']));

        return Inertia::render('Dashboard', [
            'progress' => [
                ...$this->progress->summary($user),
                'average_accuracy' => $this->averageBestAccuracy($user),
            ],
            'xp' => [
                'total' => $totalXp,
                'level' => XpService::level($totalXp),
                'level_progress' => $this->xp->levelProgress($totalXp),
            ],
            'streak' => [
                'effective' => $this->streak->effectiveStreak($user),
                'longest' => (int) $user->longest_streak,
                'goal_reached_today' => $this->streak->goalReachedToday($user),
                'daily_goal' => max(1, (int) $user->daily_goal),
            ],
            'terms' => [
                ...$terms,
                'due' => $this->leitner->dueCount($user),
            ],
            'badges' => [
                'count' => count($earnedBadges),
                'total' => count($badges),
                'latest' => array_slice($earnedBadges, 0, 3),
                'all' => $badges,
            ],
            'history' => $this->streak->history($user, 7),
        ]);
    }

    /**
     * Mean of the best accuracy on each passed lesson, or null before the first pass.
     */
    private function averageBestAccuracy(User $user): ?float
    {
        $bestPerLesson = LessonAttempt::query()
            ->where('user_id', $user->id)
            ->where('passed', true)
            ->groupBy('lesson_id')
            ->selectRaw('MAX(accuracy) as best_accuracy');

        $average = LessonAttempt::query()
            ->fromSub($bestPerLesson, 'best')
            ->avg('best_accuracy');

        return $average === null ? null : round((float) $average, 1);
    }
}
