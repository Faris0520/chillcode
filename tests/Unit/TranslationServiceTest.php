<?php

namespace Tests\Unit;

use App\Enums\TranslationLevel;
use App\Models\Lesson;
use App\Models\Term;
use App\Models\Unit;
use App\Services\TranslationService;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class TranslationServiceTest extends TestCase
{
    private TranslationService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->service = new TranslationService;
    }

    #[DataProvider('unitTranslationLevels')]
    public function test_level_for_returns_the_units_translation_level(
        TranslationLevel $unitLevel,
        string $expectedLevel,
        bool $showsTranslation,
    ): void {
        $unit = Unit::factory()->make(['translation_level' => $unitLevel]);
        $lesson = Lesson::factory()->make(['unit_id' => null]);
        $lesson->setRelation('unit', $unit);

        $this->assertSame($expectedLevel, $this->service->levelFor($lesson));
        $this->assertSame($showsTranslation, $this->service->showsTranslation($lesson));
    }

    /**
     * @return array<string, array{TranslationLevel, string, bool}>
     */
    public static function unitTranslationLevels(): array
    {
        return [
            'unit 1 full translation' => [TranslationLevel::Full, 'full', true],
            'unit 2 partial translation' => [TranslationLevel::Partial, 'partial', true],
            'unit 4 minimal translation' => [TranslationLevel::Minimal, 'minimal', false],
        ];
    }

    public function test_highlight_terms_marks_whole_words_case_insensitively(): void
    {
        $terms = collect([
            Term::factory()->make(['term' => 'print', 'meaning' => 'menampilkan ke layar']),
            Term::factory()->make(['term' => 'variable', 'meaning' => 'tempat menyimpan nilai']),
        ]);

        $html = '<p>Print a Variable, not printing or sprint.</p>';

        $result = $this->service->highlightTerms($html, $terms);

        $this->assertSame(
            '<p><mark data-term="print" data-meaning="menampilkan ke layar">Print</mark> a <mark data-term="variable" data-meaning="tempat menyimpan nilai">Variable</mark>, not printing or sprint.</p>',
            $result,
        );
    }

    public function test_highlight_terms_does_not_touch_code_or_pre_blocks_or_tag_attributes(): void
    {
        $terms = collect([
            Term::factory()->make(['term' => 'print', 'meaning' => 'menampilkan ke layar']),
            Term::factory()->make(['term' => 'output', 'meaning' => 'hasil keluaran']),
        ]);

        $html = '<p class="print">Call <code>print("output")</code> to show output.</p><pre><code>print("output")</code></pre>';

        $result = $this->service->highlightTerms($html, $terms);

        $this->assertSame(
            '<p class="print">Call <code>print("output")</code> to show <mark data-term="output" data-meaning="hasil keluaran">output</mark>.</p><pre><code>print("output")</code></pre>',
            $result,
        );
    }

    public function test_highlight_terms_returns_original_html_when_terms_are_empty(): void
    {
        $html = '<p>Call <code>print()</code> now.</p>';

        $this->assertSame($html, $this->service->highlightTerms($html, collect()));
    }
}
