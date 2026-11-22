import { type TranslationLevelValue, type TranslationTerm } from '@/components/Translation';

export interface PlayerQuestion {
    id: number;
    type: string;
    question: string;
    question_translation?: string | null;
    options?: string[] | null;
    position: number;
}

export interface AnswerResult {
    is_correct: boolean;
    explanation: string;
    explanation_translation?: string | null;
    correct_answer: {
        index?: number | null;
        position?: string[];
        answer?: string[];
        line?: number | null;
    };
    retry: boolean;
}

export type QuestionAnswer = { index: number } | { position: string[] } | { answer: string[] } | { line: number };

export interface QuestionComponentProps {
    question: PlayerQuestion;
    locked: boolean;
    result: AnswerResult | null;
    onSubmit: (answer: QuestionAnswer) => void;
    level?: TranslationLevelValue;
    terms?: TranslationTerm[];
    onOpenTranslation?: () => void;
}
