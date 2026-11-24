import { cn } from '@/lib/utils';
import { Languages, X } from 'lucide-react';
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
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function TranslationCopy({ plain, html, className }: { plain: string; html?: string | null; className: string }) {
    if (html) {
        return (
            <div
                className={cn(
                    className,
                    '[&_pre]:bg-editor space-y-3 [&_h1]:text-lg [&_h1]:font-black [&_h2]:text-base [&_h2]:font-black [&_p_code]:rounded [&_p_code]:bg-white/70 [&_p_code]:px-1 [&_p_code]:font-mono [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:text-[#E6E9F5] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit',
                )}
                dangerouslySetInnerHTML={{ __html: html }}
            />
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
}: TranslationProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTerm, setActiveTerm] = useState<{ term: string; meaning: string } | null>(null);

    useEffect(() => {
        setIsOpen(false);
        setActiveTerm(null);
    }, [text, translation, level]);

    const normalizedTranslation = typeof translation === 'string' ? translation.trim() : '';
    const hasTranslation = normalizedTranslation !== '';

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
        if (!isOpen) {
            setIsOpen(true);
            onOpen?.();

            return;
        }

        setIsOpen(false);
    }

    function openTermPopover(term: string, meaning: string) {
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
                        className="bg-brand-soft text-brand border-brand focus-visible:outline-focus inline cursor-pointer rounded-md border-b-2 border-dashed px-1 font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2"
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
                        className="border-line bg-snow text-ink mx-0.5 inline-block rounded-lg border px-2 py-0.5 align-baseline font-mono text-[0.88em] font-semibold"
                    >
                        {part.slice(1, -1)}
                    </code>
                );
            }

            return <span key={`${keyPrefix}-txt-${idx}`}>{renderPlainTextWithTerms(part)}</span>;
        });
    }

    return (
        <div className={cn('space-y-3', className)}>
            {showText && text !== '' && context === 'lesson' && (
                <div
                    onClick={handleHtmlClick}
                    onKeyDown={handleHtmlKeyDown}
                    className="text-ink [&_a]:text-brand [&_code]:bg-snow [&_mark]:bg-brand-soft [&_mark]:text-brand [&_mark]:border-brand [&_p]:text-body space-y-3 overflow-x-auto text-[15px] leading-relaxed [&_code]:rounded [&_code]:px-1 [&_code]:font-mono [&_h1]:text-xl [&_h1]:font-black [&_h2]:text-lg [&_h2]:font-black [&_mark]:cursor-pointer [&_mark]:rounded-md [&_mark]:border-b-2 [&_mark]:border-dashed [&_mark]:px-1 [&_mark]:font-extrabold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_strong]:font-extrabold [&_ul]:list-disc [&_ul]:pl-5"
                    dangerouslySetInnerHTML={{ __html: text }}
                />
            )}

            {showText && text !== '' && context === 'question' && (
                <h2 className="text-ink text-[22px] leading-snug font-black tracking-tight whitespace-pre-wrap">{renderInlineCode(text, 'q')}</h2>
            )}

            {showText && text !== '' && context === 'explanation' && (
                <p className="text-ink text-sm leading-relaxed font-semibold whitespace-pre-wrap">{renderPlainTextWithTerms(text)}</p>
            )}

            {level === 'full' && hasTranslation && (
                <div
                    className={cn(
                        context === 'lesson' && 'bg-brand-soft flex gap-3 rounded-2xl p-4',
                        context === 'question' && 'border-line border-l-[3px] py-0.5 pl-3',
                        context === 'explanation' && 'border-ink/10 rounded-xl border bg-white/70 px-3 py-2',
                    )}
                >
                    {context === 'lesson' && <span className="bg-brand w-1 shrink-0 rounded-full" aria-hidden="true" />}
                    <div className="min-w-0 flex-1">
                        {context === 'lesson' && <p className="text-brand mb-1 text-xs font-black tracking-wide uppercase">Terjemahan</p>}
                        {context === 'question' ? (
                            <p className="text-muted text-[15px] leading-relaxed font-medium whitespace-pre-wrap">
                                {renderInlineCode(normalizedTranslation, 'qt')}
                            </p>
                        ) : (
                            <TranslationCopy
                                plain={normalizedTranslation}
                                html={context === 'lesson' ? translationHtml : null}
                                className={cn(
                                    context === 'lesson' && 'text-body text-sm leading-relaxed font-medium',
                                    context === 'explanation' && 'text-body text-sm font-medium',
                                )}
                            />
                        )}
                    </div>
                </div>
            )}

            {level === 'partial' && hasTranslation && (
                <div className="space-y-2">
                    <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={handleToggleTranslation}
                        className="text-brand hover:bg-brand-soft focus-visible:outline-focus inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-black tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{isOpen ? 'Sembunyikan terjemahan' : 'Lihat terjemahan'}</span>
                    </button>

                    {isOpen && (
                        <div
                            className={cn(
                                context === 'lesson' && 'bg-brand-soft flex gap-3 rounded-2xl p-4',
                                context === 'question' && 'border-line border-l-[3px] py-0.5 pl-3',
                                context === 'explanation' && 'border-ink/10 rounded-xl border bg-white/70 px-3 py-2',
                            )}
                        >
                            {context === 'lesson' && <span className="bg-brand w-1 shrink-0 rounded-full" aria-hidden="true" />}
                            <div className="min-w-0 flex-1">
                                {context === 'lesson' && <p className="text-brand mb-1 text-xs font-black tracking-wide uppercase">Terjemahan</p>}
                                {context === 'question' ? (
                                    <p className="text-muted text-[15px] leading-relaxed font-medium whitespace-pre-wrap">
                                        {renderInlineCode(normalizedTranslation, 'qtp')}
                                    </p>
                                ) : (
                                    <TranslationCopy
                                        plain={normalizedTranslation}
                                        html={context === 'lesson' ? translationHtml : null}
                                        className={cn(
                                            context === 'lesson' && 'text-body text-sm leading-relaxed font-medium',
                                            context === 'explanation' && 'text-body text-sm font-medium',
                                        )}
                                    />
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {level === 'minimal' && activeTerm !== null && (
                <div
                    role="dialog"
                    aria-label={`Arti istilah ${activeTerm.term}`}
                    className="border-brand/30 bg-brand-soft flex items-start justify-between gap-3 rounded-2xl border p-3"
                >
                    <div className="min-w-0 flex-1">
                        <p className="text-brand text-xs font-black tracking-wide uppercase">{activeTerm.term}</p>
                        <p className="text-ink mt-0.5 text-sm font-bold">{activeTerm.meaning}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setActiveTerm(null)}
                        aria-label="Tutup arti istilah"
                        className="text-muted hover:text-ink focus-visible:outline-focus flex h-7 w-7 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}
