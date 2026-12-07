import { ChillButton } from '@/components/ChillButton';
import { type PlayerQuestion } from '@/components/Question/types';
import { Translation, type TranslationLevelValue, type TranslationTerm } from '@/components/Translation';
import { ArrowUpDown, Bug, ListChecks, TextCursorInput } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';

const typeMeta: Record<string, { label: string; icon: typeof ListChecks }> = {
    multiple_choice: { label: 'Pilih jawaban', icon: ListChecks },
    arrange_code: { label: 'Susun kode', icon: ArrowUpDown },
    fill_blank: { label: 'Isi yang kosong', icon: TextCursorInput },
    find_bug: { label: 'Temukan bug', icon: Bug },
};

export function QuestionPrompt({
    question,
    promptOverride,
    showQuestion = true,
    level = 'full',
    terms = [],
    onOpenTranslation,
}: {
    question: PlayerQuestion;
    promptOverride?: string;
    showQuestion?: boolean;
    level?: TranslationLevelValue;
    terms?: TranslationTerm[];
    onOpenTranslation?: () => void;
}) {
    const meta = typeMeta[question.type] ?? { label: 'Soal', icon: ListChecks };
    const Icon = meta.icon;

    return (
        <div className="space-y-3">
            <span className="bg-brand-soft text-brand-ink border-brand-light/60 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold">
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                <span>{meta.label}</span>
            </span>
            <Translation
                text={promptOverride ?? question.question}
                translation={question.question_translation}
                level={level}
                context="question"
                terms={terms}
                showText={showQuestion}
                onOpen={onOpenTranslation}
            />
        </div>
    );
}

export function QuestionFrame({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="cc-fade-up min-w-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-5">{children}</div>
            {footer}
        </div>
    );
}

export function CheckBar({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Enter' || disabled || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
                return;
            }

            if (event.target instanceof HTMLButtonElement) {
                return;
            }

            event.preventDefault();
            onClick();
        }

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [disabled, onClick]);

    return (
        <div className="border-line/80 sticky bottom-0 z-10 border-t bg-white/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
            <ChillButton type="button" size="lg" className="w-full" disabled={disabled} onClick={onClick}>
                Periksa
            </ChillButton>
        </div>
    );
}
