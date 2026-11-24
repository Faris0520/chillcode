<?php

namespace App\Services;

use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\Term;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class TranslationService
{
    /**
     * Resolve the translation level for a lesson from its unit.
     */
    public function levelFor(Lesson $lesson): string
    {
        $lesson->loadMissing('unit');

        $level = $lesson->unit?->translation_level;

        if ($level instanceof TranslationLevel) {
            return $level->value;
        }

        if (is_string($level) && $level !== '') {
            return $level;
        }

        return TranslationLevel::Full->value;
    }

    /**
     * Determine whether full translations should be sent for the lesson.
     */
    public function showsTranslation(Lesson $lesson): bool
    {
        return in_array(
            $this->levelFor($lesson),
            [TranslationLevel::Full->value, TranslationLevel::Partial->value],
            true,
        );
    }

    /**
     * Highlight key terms in HTML content without touching code or pre blocks.
     *
     * @param  Collection<int, mixed>  $terms
     */
    public function highlightTerms(string $html, Collection $terms): string
    {
        if ($html === '' || $terms->isEmpty()) {
            return $html;
        }

        $dictionary = $this->buildDictionary($terms);

        if ($dictionary === []) {
            return $html;
        }

        $alternation = implode('|', array_map(
            static fn (array $entry): string => preg_quote($entry['term'], '/'),
            array_values($dictionary),
        ));

        $pattern = '/\b('.$alternation.')\b/iu';

        $segments = preg_split(
            '/((?:<pre\b[^>]*>.*?<\/pre>)|(?:<code\b[^>]*>.*?<\/code>)|(?:<mark\b[^>]*>.*?<\/mark>)|(?:<[^>]+>))/isu',
            $html,
            -1,
            PREG_SPLIT_DELIM_CAPTURE,
        );

        if (! is_array($segments)) {
            return $html;
        }

        foreach ($segments as $index => $segment) {
            if ($index % 2 === 1 || $segment === '') {
                continue;
            }

            $replaced = preg_replace_callback(
                $pattern,
                static function (array $matches) use ($dictionary): string {
                    $matched = $matches[0];
                    $entry = $dictionary[Str::lower($matched)] ?? null;

                    if ($entry === null) {
                        return $matched;
                    }

                    return sprintf(
                        '<mark data-term="%s" data-meaning="%s">%s</mark>',
                        e($entry['term']),
                        e($entry['meaning']),
                        $matched,
                    );
                },
                $segment,
            );

            if (is_string($replaced)) {
                $segments[$index] = $replaced;
            }
        }

        return implode('', $segments);
    }

    /**
     * @param  Collection<int, mixed>  $terms
     * @return array<string, array{term: string, meaning: string}>
     */
    private function buildDictionary(Collection $terms): array
    {
        /** @var list<array{term: string, meaning: string}> $entries */
        $entries = [];

        foreach ($terms as $item) {
            $term = '';
            $meaning = '';

            if ($item instanceof Term) {
                $term = trim((string) $item->term);
                $meaning = trim((string) $item->meaning);
            } elseif (is_array($item)) {
                $rawTerm = $item['term'] ?? '';
                $rawMeaning = $item['meaning'] ?? '';
                $term = is_string($rawTerm) ? trim($rawTerm) : '';
                $meaning = is_string($rawMeaning) ? trim($rawMeaning) : '';
            } elseif (is_object($item)) {
                $rawTerm = $item->term ?? '';
                $rawMeaning = $item->meaning ?? '';
                $term = is_string($rawTerm) ? trim($rawTerm) : '';
                $meaning = is_string($rawMeaning) ? trim($rawMeaning) : '';
            }

            if ($term === '') {
                continue;
            }

            $entries[] = [
                'term' => $term,
                'meaning' => $meaning,
            ];
        }

        usort(
            $entries,
            static fn (array $left, array $right): int => mb_strlen($right['term']) <=> mb_strlen($left['term']),
        );

        /** @var array<string, array{term: string, meaning: string}> $dictionary */
        $dictionary = [];

        foreach ($entries as $entry) {
            $key = Str::lower($entry['term']);

            if (! array_key_exists($key, $dictionary)) {
                $dictionary[$key] = $entry;
            }
        }

        return $dictionary;
    }
}
