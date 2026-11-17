import { ArrangeCode } from '@/components/Question/ArrangeCode';
import { FillBlank } from '@/components/Question/FillBlank';
import { FindBug } from '@/components/Question/FindBug';
import { MultipleChoice } from '@/components/Question/MultipleChoice';
import { type QuestionComponentProps } from '@/components/Question/types';

export function QuestionRenderer(props: QuestionComponentProps) {
    switch (props.question.type) {
        case 'multiple_choice':
            return <MultipleChoice {...props} />;
        case 'arrange_code':
            return <ArrangeCode {...props} />;
        case 'fill_blank':
            return <FillBlank {...props} />;
        case 'find_bug':
            return <FindBug {...props} />;
        default:
            return <p className="text-cherry px-4 py-6 text-sm font-bold">Tipe soal ini belum bisa dikerjakan.</p>;
    }
}
