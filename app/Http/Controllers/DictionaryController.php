<?php

namespace App\Http\Controllers;

use App\Enums\TermSource;
use App\Models\Term;
use App\Models\User;
use App\Models\UserTerm;
use App\Services\LeitnerService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class DictionaryController extends Controller
{
    /**
     * List IT terms, optionally filtered to the learner's personal dictionary.
     */
    public function index(Request $request): Response
    {
        $user = $this->learner($request);
        $search = $request->string('search')->trim()->toString();
        $tab = $request->string('tab')->toString() === 'mine' ? 'mine' : 'all';

        $terms = Term::query()
            ->with([
                'lessons' => fn ($query) => $query->select('lessons.id', 'lessons.title')->orderBy('title'),
                'userTerms' => fn ($query) => $query
                    ->select('id', 'term_id', 'user_id', 'box', 'mastered', 'source')
                    ->whereBelongsTo($user),
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $needle = '%'.$this->escapeLike(Str::lower($search)).'%';

                $query->where(function ($query) use ($needle): void {
                    $query->whereRaw('LOWER(term) LIKE ? ESCAPE ?', [$needle, '\\'])
                        ->orWhereRaw('LOWER(meaning) LIKE ? ESCAPE ?', [$needle, '\\']);
                });
            })
            ->when($tab === 'mine', fn ($query) => $query->whereHas(
                'userTerms',
                fn ($query) => $query->whereBelongsTo($user),
            ))
            ->orderBy('term')
            ->orderBy('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Term $term): array => $this->present($term));

        return Inertia::render('Dictionary/Index', [
            'terms' => $terms,
            'filters' => [
                'search' => $search,
                'tab' => $tab,
            ],
        ]);
    }

    /**
     * Save a term into the learner's personal dictionary at box 1.
     */
    public function store(Request $request, Term $term, LeitnerService $leitner): RedirectResponse
    {
        $user = $this->learner($request);

        try {
            $saved = $leitner->add($user, $term, TermSource::Manual->value);
        } catch (UniqueConstraintViolationException) {
            $saved = UserTerm::query()->whereBelongsTo($user)->whereBelongsTo($term)->firstOrFail();
        }

        $message = $saved->wasRecentlyCreated
            ? 'Istilah masuk ke kamus kamu, kotak 1.'
            : 'Istilah ini sudah ada di kamus kamu.';

        return back()->with('success', $message);
    }

    /**
     * Remove a manually saved term. Lesson terms stay until review owns them.
     */
    public function destroy(Request $request, Term $term): RedirectResponse
    {
        $user = $this->learner($request);

        $saved = UserTerm::query()
            ->whereBelongsTo($user)
            ->whereBelongsTo($term)
            ->first();

        if ($saved === null) {
            abort(404);
        }

        if ($saved->source !== TermSource::Manual) {
            abort(403);
        }

        $saved->delete();

        return back()->with('success', 'Istilah dihapus dari kamus kamu.');
    }

    private function learner(Request $request): User
    {
        $user = $request->user();

        if (! $user instanceof User) {
            abort(403);
        }

        return $user;
    }

    /**
     * @return array{
     *     id: int,
     *     term: string,
     *     meaning: string,
     *     definition: string,
     *     example: string|null,
     *     lessons: list<string>,
     *     personal_status: array{box: int, mastered: bool, source: string}|null
     * }
     */
    private function present(Term $term): array
    {
        $saved = $term->userTerms->first();

        return [
            'id' => $term->id,
            'term' => $term->term,
            'meaning' => $term->meaning,
            'definition' => $term->definition,
            'example' => $term->example,
            'lessons' => $term->lessons->pluck('title')->values()->all(),
            'personal_status' => $saved === null ? null : [
                'box' => $saved->box,
                'mastered' => $saved->mastered,
                'source' => $saved->source instanceof TermSource ? $saved->source->value : (string) $saved->source,
            ],
        ];
    }

    private function escapeLike(string $value): string
    {
        return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
    }
}
