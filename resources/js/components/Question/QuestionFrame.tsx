import { ChillButton } from '@/components/ChillButton';
import { type PlayerQuestion } from '@/components/Question/types';
import { type ReactNode, useEffect } from 'react';

const typeLabels: Record<string, string> = {
    multiple_choice: 'Pilihan ganda',
    arrange_code: 'Susun kode',
    fill_blank: 'Isi bagian rumpang',
    find_bug: 'Temukan bug',
};

export function QuestionPrompt({ question, showQuestion = true }: { question: PlayerQuestion; showQuestion?: boolean }) {
    return (
        <div className="space-y-2">
            <span className="bg-brand-soft text-brand inline-flex rounded-full px-3 py-0.5 text-xs font-black tracking-wide uppercase">
                {typeLabels[question.type] ?? 'Soal'}
            </span>
            {showQuestion && <h2 className="text-ink text-lg leading-snug font-black whitespace-pre-wrap">{question.question}</h2>}
            {question.question_translation && <p className="text-muted text-sm font-semibold">Artinya: {question.question_translation}</p>}
        </div>
    );
}

export function QuestionFrame({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-w-0 flex-1 space-y-4 overflow-y-auto px-4 py-5">{children}</div>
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
        <div className="border-line sticky bottom-0 border-t bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <ChillButton type="button" className="w-full" disabled={disabled} onClick={onClick}>
                Periksa
            </ChillButton>
        </div>
    );
}
