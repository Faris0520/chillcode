import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { AlertTriangle, ChevronDown, Languages, X } from 'lucide-react';
import { type KeyboardEvent, type MouseEvent, type ReactNode, useEffect, useMemo, useState } from 'react';

export type TranslationLevelValue = 'full' | 'partial' | 'minimal';
export type TranslationContext = 'lesson' | 'question' | 'explanation';

export interface TranslationTerm {
    id?: number;
    term: string;
    meaning: string;
}

export interface TranslationProps {
    text: string;
    translation?: string | null;
    level: TranslationLevelValue;
    context: TranslationContext;
    onOpen?: () => void;
    terms?: TranslationTerm[];
    showText?: boolean;
    className?: string;
    translationHtml?: string | null;
    stripLeadingHeading?: boolean;
}

interface ParsedLessonHtml {
    heading: string | null;
    bodyHtml: string;
    mistakesTitle: string | null;
    mistakesHtml: string | null;
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseLessonHtml(html: string, stripLeadingHeading: boolean): ParsedLessonHtml {
    let working = html.trim();
    let heading: string | null = null;

    if (stripLeadingHeading) {
        const h1Match = /^<h1[^>]*>([\s\S]*?)<\/h1>\s*/i.exec(working);
        if (h1Match) {
            heading = h1Match[1].replace(/<[^>]+>/g, '').trim();
            working = working.slice(h1Match[0].length).trim();
        }
    }

    // Separate Common Mistakes / Kesalahan Umum into a dedicated warning callout
    const mistakePattern =
        /<p>\s*<strong>\s*(Common Mistakes|Kesalahan Umum)\s*:?\s*<\/strong>\s*<\/p>\s*([\s\S]*)$/i;
    const mistakeMatch = mistakePattern.exec(working);

    if (mistakeMatch) {
        const bodyHtml = working.slice(0, mistakeMatch.index).trim();
        const mistakesTitle = mistakeMatch[1].trim();
        const mistakesHtml = mistakeMatch[2].trim();

        return {
            heading,
            bodyHtml,
            mistakesTitle,
            mistakesHtml: mistakesHtml || null,
        };
    }

    return {
        heading,
        bodyHtml: working,
        mistakesTitle: null,
        mistakesHtml: null,
    };
}

const lessonProseClasses =
    'text-body space-y-3 overflow-x-auto text-[15px] leading-[1.7] [&_a]:text-brand-ink [&_a]:underline [&_code]:rounded-lg [&_code]:border [&_code]:border-line [&_code]:bg-snow [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_code]:font-semibold [&_code]:text-ink [&_h1]:text-lg [&_h1]:font-black [&_h1]:text-ink [&_h2]:text-base [&_h2]:font-black [&_h2]:text-ink [&_mark]:cursor-pointer [&_mark]:rounded-md [&_mark]:border-b-2 [&_mark]:border-dashed [&_mark]:border-brand [&_mark]:bg-brand-soft [&_mark]:px-1 [&_mark]:font-extrabold [&_mark]:text-brand-ink [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-editor [&_pre]:p-3.5 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:text-[#E2E8F0] [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit [&_strong]:font-extrabold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5';

function MistakeCallout({ title, html }: { title: string; html: string }) {
    return (
        <aside className="bg-flame-soft rounded-[22px] border-2 border-[#FED7AA] p-4 shadow-[0_3px_0_#FED7AA] sm:p-5">
            <div className="text-flame-ink mb-2 flex items-center gap-2 text-sm font-black">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFEDD5] text-[#C2410C]">
                    <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                </span>
                <span>{title}</span>
            </div>
            <div
                className="text-body space-y-2 text-sm leading-relaxed font-medium [&_code]:rounded-md [&_code]:border [&_code]:border-[#FED7AA] [&_code]:bg-white/90 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_code]:font-semibold [&_code]:text-ink [&_strong]:font-extrabold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: html }}
            />
        </aside>
    );
}

function TranslationCopy({
    plain,
    html,
    className,
    stripHeading = false,
}: {
    plain: string;
    html?: string | null;
    className: string;
    stripHeading?: boolean;
}) {
    if (html) {
        const parsed = parseLessonHtml(html, stripHeading);

        return (
            <div className="space-y-3">
                {parsed.heading && <p className="text-ink text-base leading-snug font-black">{parsed.heading}</p>}
                {parsed.bodyHtml && (
                    <div
                        className={cn(
                            className,
                            'space-y-3 [&_code]:rounded-md [&_code]:border [&_code]:border-brand-light/50 [&_code]:bg-white [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.86em] [&_code]:font-semibold [&_code]:text-ink [&_h1]:text-base [&_h1]:font-black [&_h1]:text-ink [&_h2]:text-sm [&_h2]:font-black [&_h2]:text-ink [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-editor [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:text-[#E2E8F0] [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit [&_strong]:font-extrabold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5',
                        )}
                        dangerouslySetInnerHTML={{ __html: parsed.bodyHtml }}
                    />
                )}
                {parsed.mistakesTitle && parsed.mistakesHtml && (
                    <MistakeCallout title={parsed.mistakesTitle} html={parsed.mistakesHtml} />
                )}
            </div>
        );
    }

    return <p className={cn(className, 'whitespace-pre-wrap')}>{plain}</p>;
}

export function Translation({
    text,
    translation,
    level,
    context,
    onOpen,
    terms = [],
    showText = true,
    className,
    translationHtml,
    stripLeadingHeading = false,
}: TranslationProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTerm, setActiveTerm] = useState<{ term: string; meaning: string } | null>(null);

    useEffect(() => {
        setIsOpen(false);
        setActiveTerm(null);
    }, [text, translation, level]);

    useEffect(() => {
        if (!activeTerm) return;

        function onKeyDown(event: globalThis.KeyboardEvent) {
            if (event.key === 'Escape') {
                setActiveTerm(null);
            }
        }

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [activeTerm]);

    const normalizedTranslation = typeof translation === 'string' ? translation.trim() : '';
    const hasTranslation = normalizedTranslation !== '';

    const parsedLessonContent = useMemo(() => {
        if (context !== 'lesson' || text === '') {
            return null;
        }
        return parseLessonHtml(text, stripLeadingHeading);
    }, [context, text, stripLeadingHeading]);

    const normalizedTerms = useMemo(() => {
        const entries = terms
            .map((item) => ({
                term: item.term.trim(),
                meaning: item.meaning.trim(),
            }))
            .filter((item) => item.term !== '');

        entries.sort((left, right) => right.term.length - left.term.length);

        const unique = new Map<string, { term: string; meaning: string }>();

        for (const entry of entries) {
            const key = entry.term.toLowerCase();

            if (!unique.has(key)) {
                unique.set(key, entry);
            }
        }

        return unique;
    }, [terms]);

    function handleToggleTranslation() {
        soundManager.play('utility_pop');

        if (!isOpen) {
            setIsOpen(true);
            onOpen?.();

            return;
        }

        setIsOpen(false);
    }

    function openTermPopover(term: string, meaning: string) {
        soundManager.play('utility_pop');

        if (activeTerm !== null && activeTerm.term.toLowerCase() === term.toLowerCase()) {
            setActiveTerm(null);

            return;
        }

        setActiveTerm({ term, meaning });
        onOpen?.();
    }

    function handleHtmlClick(event: MouseEvent<HTMLDivElement>) {
        if (level !== 'minimal') {
            return;
        }

        const target = event.target;

        if (!(target instanceof HTMLElement)) {
            return;
        }

        const mark = target.closest<HTMLElement>('[data-term]');

        if (!mark) {
            return;
        }

        const term = mark.dataset.term ?? mark.textContent ?? '';
        const meaning = mark.dataset.meaning ?? '';

        if (term !== '' && meaning !== '') {
            openTermPopover(term, meaning);
        }
    }

    function handleHtmlKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (level !== 'minimal' || (event.key !== 'Enter' && event.key !== ' ')) {
            return;
        }

        const target = event.target;

        if (!(target instanceof HTMLElement)) {
            return;
        }

        const mark = target.closest<HTMLElement>('[data-term]');

        if (!mark) {
            return;
        }

        event.preventDefault();

        const term = mark.dataset.term ?? mark.textContent ?? '';
        const meaning = mark.dataset.meaning ?? '';

        if (term !== '' && meaning !== '') {
            openTermPopover(term, meaning);
        }
    }

    function renderPlainTextWithTerms(content: string): ReactNode {
        if (level !== 'minimal' || normalizedTerms.size === 0 || content === '') {
            return content;
        }

        const pattern = new RegExp(
            `\\b(${Array.from(normalizedTerms.values())
                .map((entry) => escapeRegExp(entry.term))
                .join('|')})\\b`,
            'gi',
        );

        const nodes: ReactNode[] = [];
        let lastIndex = 0;
        let match: RegExpExecArray | null = pattern.exec(content);

        while (match !== null) {
            const matchedText = match[0];
            const startIndex = match.index;

            if (startIndex > lastIndex) {
                nodes.push(content.slice(lastIndex, startIndex));
            }

            const entry = normalizedTerms.get(matchedText.toLowerCase());

            if (entry) {
                nodes.push(
                    <button
                        key={`${entry.term}-${startIndex}`}
                        type="button"
                        data-term={entry.term}
                        data-meaning={entry.meaning}
                        onClick={() => openTermPopover(entry.term, entry.meaning)}
                        className="bg-brand-soft text-brand-ink border-brand focus-visible:outline-focus inline cursor-pointer rounded-md border-b-2 border-dashed px-1 font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        {matchedText}
                    </button>,
                );
            } else {
                nodes.push(matchedText);
            }

            lastIndex = startIndex + matchedText.length;
            match = pattern.exec(content);
        }

        if (lastIndex < content.length) {
            nodes.push(content.slice(lastIndex));
        }

        return nodes.length > 0 ? nodes : content;
    }

    function renderInlineCode(segment: string, keyPrefix: string): ReactNode {
        if (!segment.includes('`')) {
            return renderPlainTextWithTerms(segment);
        }

        const parts = segment.split(/(`[^`]+`)/g);

        return parts.map((part, idx) => {
            if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
                return (
                    <code
                        key={`${keyPrefix}-code-${idx}`}
                        className="border-line bg-snow text-ink mx-0.5 inline-block rounded-lg border px-2 py-0.5 align-baseline font-mono text-[0.86em] font-semibold"
                    >
                        {part.slice(1, -1)}
                    </code>
                );
            }

            return <span key={`${keyPrefix}-txt-${idx}`}>{renderPlainTextWithTerms(part)}</span>;
        });
    }

    const translationBox = (
        <div
            className={cn(
                context === 'lesson' &&
                    'rounded-[22px] border-2 border-[#DDD6FE] bg-[#FAF8FF] p-4 shadow-[0_3px_0_#E9D5FF] sm:p-5',
                context === 'question' && 'bg-snow border-line rounded-2xl border-2 px-3.5 py-2.5',
                context === 'explanation' && 'border-ink/10 rounded-xl border bg-white/90 px-3.5 py-2.5',
            )}
        >
            {context === 'lesson' && (
                <div className="text-brand-ink mb-2.5 inline-flex items-center gap-1.5 text-xs font-extrabold">
                    <Languages className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                    <span>Terjemahan Indonesia</span>
                </div>
            )}
            {context === 'question' ? (
                <p className="text-body text-[14px] leading-relaxed font-semibold whitespace-pre-wrap">
                    {renderInlineCode(normalizedTranslation, 'qt')}
                </p>
            ) : (
                <TranslationCopy
                    plain={normalizedTranslation}
                    html={context === 'lesson' ? translationHtml : null}
                    stripHeading={context === 'lesson'}
                    className={cn(
                        context === 'lesson' && 'text-body text-sm leading-relaxed font-medium',
                        context === 'explanation' && 'text-body text-sm leading-relaxed font-medium',
                    )}
                />
            )}
        </div>
    );

    return (
        <div className={cn('space-y-4', className)}>
            {showText && context === 'lesson' && parsedLessonContent && (
                <div className="space-y-4">
                    {parsedLessonContent.bodyHtml && (
                        <div
                            onClick={handleHtmlClick}
                            onKeyDown={handleHtmlKeyDown}
                            className={lessonProseClasses}
                            dangerouslySetInnerHTML={{ __html: parsedLessonContent.bodyHtml }}
                        />
                    )}
                    {parsedLessonContent.mistakesTitle && parsedLessonContent.mistakesHtml && (
                        <MistakeCallout title={parsedLessonContent.mistakesTitle} html={parsedLessonContent.mistakesHtml} />
                    )}
                </div>
            )}

            {showText && text !== '' && context === 'question' && (
                <h2 className="text-ink text-[21px] leading-snug font-black tracking-tight whitespace-pre-wrap sm:text-[22px]">
                    {renderInlineCode(text, 'q')}
                </h2>
            )}

            {showText && text !== '' && context === 'explanation' && (
                <p className="text-ink text-sm leading-relaxed font-bold whitespace-pre-wrap">{renderPlainTextWithTerms(text)}</p>
            )}

            {level === 'full' && hasTranslation && translationBox}

            {level === 'partial' && hasTranslation && (
                <div className="space-y-2">
                    <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={handleToggleTranslation}
                        className="bg-brand-soft/80 text-brand-ink border-brand-light/70 hover:bg-brand-soft focus-visible:outline-focus inline-flex min-h-10 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition-[background-color,transform] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <Languages className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                        <span>{isOpen ? 'Sembunyikan terjemahan' : 'Lihat terjemahan'}</span>
                        <ChevronDown
                            className={cn('h-4 w-4 shrink-0 transition-transform duration-200', isOpen && 'rotate-180')}
                            strokeWidth={2.3}
                            aria-hidden="true"
                        />
                    </button>

                    <div className="cc-accordion" data-open={isOpen ? 'true' : 'false'}>
                        <div className="pt-1">{translationBox}</div>
                    </div>
                </div>
            )}

            {level === 'minimal' && activeTerm !== null && (
                <div
                    role="dialog"
                    aria-label={`Arti istilah ${activeTerm.term}`}
                    className="cc-pop-in border-brand-light bg-brand-soft flex items-start justify-between gap-3 rounded-2xl border p-3.5 shadow-[0_6px_18px_rgba(17,26,58,0.08)]"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-brand-ink font-mono text-xs font-extrabold">{activeTerm.term}</p>
                        <p className="text-ink mt-0.5 text-sm leading-snug font-bold">{activeTerm.meaning}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setActiveTerm(null)}
                        aria-label="Tutup arti istilah"
                        className="text-muted hover:text-ink hover:bg-brand/10 focus-visible:outline-focus flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}
