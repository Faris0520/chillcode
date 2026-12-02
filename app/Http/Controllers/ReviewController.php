<?php

namespace App\Http\Controllers;

use App\Models\Badge;
use App\Models\ReviewSession;
use App\Models\User;
use App\Models\UserTerm;
use App\Services\BadgeService;
use App\Services\LeitnerService;
use App\Services\StreakService;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    public function __construct(
        private LeitnerService $leitner,
        private XpService $xp,
        private StreakService $streak,
        private BadgeService $badges,
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        return Inertia::render('Review/Index', [
            'due_count' => $this->leitner->dueCount($user),
            'next_review' => $this->leitner->nextReviewDate($user),
            'summary' => $this->leitner->summary($user),
            'max_per_session' => LeitnerService::MAX_PER_SESSION,
        ]);
    }

    public function start(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        $dueTerms = $this->leitner->due($user);

        if ($dueTerms->isEmpty()) {
            return response()->json([
                'message' => 'Tidak ada istilah untuk diulang hari ini.',
            ], 422);
        }

        $session = ReviewSession::query()->create([
            'user_id' => $user->id,
            'total_terms' => $dueTerms->count(),
            'correct_count' => 0,
            'xp_earned' => 0,
            'started_at' => now(),
        ]);

        $cards = $dueTerms
            ->filter(fn (UserTerm $userTerm): bool => $userTerm->term !== null)
            ->map(fn (UserTerm $userTerm): array => [
                'user_term_id' => $userTerm->id,
                'term' => $userTerm->term->term,
                'meaning' => $userTerm->term->meaning,
                'definition' => $userTerm->term->definition,
                'example' => $userTerm->term->example,
                'box' => (int) $userTerm->box,
            ])
            ->values()
            ->all();

        return response()->json([
            'session_id' => $session->id,
            'cards' => $cards,
        ]);
    }

    public function answer(Request $request, ReviewSession $session): JsonResponse
    {
        Gate::authorize('answer', $session);

        /** @var array{user_term_id: int, remembered: bool} $validated */
        $validated = $request->validate([
            'user_term_id' => ['required', 'integer'],
            'remembered' => ['required', 'boolean'],
        ]);

        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        $payload = DB::transaction(function () use ($session, $user, $validated): array {
            $current = ReviewSession::query()->whereKey($session->id)->lockForUpdate()->firstOrFail();

            if ((int) $current->user_id !== (int) $user->id || $current->completed_at !== null) {
                abort(403);
            }

            $userTerm = UserTerm::query()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->find($validated['user_term_id']);

            if ($userTerm === null) {
                throw ValidationException::withMessages([
                    'user_term_id' => 'Istilah tidak ditemukan di kamus kamu.',
                ]);
            }

            $previousBox = (int) $userTerm->box;
            $remembered = (bool) $validated['remembered'];
            $updated = $this->leitner->recordAnswer($userTerm, $remembered);

            if ($remembered && (int) $current->correct_count < (int) $current->total_terms) {
                $current->increment('correct_count');
            }

            return [
                'user_term_id' => $updated->id,
                'remembered' => $remembered,
                'previous_box' => $previousBox,
                'box' => (int) $updated->box,
                'mastered' => (bool) $updated->mastered,
                'next_review_at' => $updated->next_review_at->toDateString(),
            ];
        });

        return response()->json($payload);
    }

    public function complete(Request $request, ReviewSession $session): JsonResponse
    {
        Gate::authorize('complete', $session);

        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        $payload = DB::transaction(function () use ($session, $user): array {
            $current = ReviewSession::query()->whereKey($session->id)->lockForUpdate()->firstOrFail();

            if ((int) $current->user_id !== (int) $user->id) {
                abort(403);
            }

            $totalTerms = (int) $current->total_terms;
            $correctCount = (int) $current->correct_count;
            $accuracy = $totalTerms > 0 ? round(($correctCount / $totalTerms) * 100, 1) : 0.0;

            if ($current->completed_at !== null) {
                return [
                    'total_terms' => $totalTerms,
                    'correct_count' => $correctCount,
                    'accuracy' => $accuracy,
                    'xp' => (int) $current->xp_earned,
                    'level_up' => null,
                    'new_badges' => [],
                    'remaining_due' => $this->leitner->dueCount($user),
                ];
            }

            $previousLevel = (int) $user->level;
            $current->setRelation('user', $user);

            $xpEarned = $this->xp->forReviewCompletion($current);

            $current->fill([
                'xp_earned' => $xpEarned,
                'completed_at' => now(),
            ])->save();

            $this->streak->recordActivity($user, 'review');

            $user->refresh();

            $newBadges = $this->badges->evaluate($user)
                ->map(fn (Badge $badge): array => [
                    'code' => $badge->code,
                    'name' => $badge->name,
                ])
                ->values()
                ->all();

            $levelUp = $user->level > $previousLevel ? (int) $user->level : null;

            return [
                'total_terms' => $totalTerms,
                'correct_count' => $correctCount,
                'accuracy' => $accuracy,
                'xp' => $xpEarned,
                'level_up' => $levelUp,
                'new_badges' => $newBadges,
                'remaining_due' => $this->leitner->dueCount($user),
            ];
        });

        return response()->json($payload);
    }
}
