<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateLearnerProfileRequest;
use App\Models\User;
use App\Services\BadgeService;
use App\Services\ProgressService;
use App\Services\StreakService;
use App\Services\XpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function __construct(
        private ProgressService $progress,
        private XpService $xp,
        private StreakService $streak,
        private BadgeService $badges,
    ) {}

    public function edit(Request $request): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        $statuses = $this->progress->lessonStatus($user);
        $totalXp = (int) $user->xp;

        return Inertia::render('Profile/Edit', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'joined_at' => $user->created_at?->toIso8601String(),
                'daily_goal' => max(1, (int) $user->daily_goal),
            ],
            'stats' => [
                'level' => XpService::level($totalXp),
                'xp' => $totalXp,
                'level_progress' => $this->xp->levelProgress($totalXp),
                'streak' => $this->streak->effectiveStreak($user),
                'longest_streak' => (int) $user->longest_streak,
                'lessons_passed' => $statuses->filter(fn ($status): bool => $status->value === 'passed')->count(),
                'lessons_total' => $statuses->count(),
                'terms_in_dictionary' => $user->userTerms()->count(),
            ],
            'badges' => $this->badges->catalog($user),
        ]);
    }

    public function update(UpdateLearnerProfileRequest $request): RedirectResponse
    {
        $request->user()->update($request->validated());

        return back()->with('success', 'Profil disimpan.');
    }
}
