import { ChillButton } from '@/components/ChillButton';
import { CodeBlock } from '@/components/CodeBlock';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { QuestionRenderer } from '@/components/Question/QuestionRenderer';
import { type AnswerResult, type PlayerQuestion, type QuestionAnswer } from '@/components/Question/types';
import { Translation } from '@/components/Translation';
import { errorMessage, http } from '@/lib/http';
import { Head, Link } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useRef, useState } from 'react';

interface TermItem {
    id: number;
    term: string;
    meaning: string;
}

interface LessonPayload {
    id: number;
    title: string;
    position?: number;
    unit_title?: string | null;
    unit_position?: number | null;
    content_html: string;
    code_example?: string | null;
    translation_level: 'full' | 'partial' | 'minimal';
    content_translation?: string | null;
    content_translation_html?: string | null;
}

interface Summary {
    accuracy: number;
    passed: boolean;
    xp: number;
    level_up: number | null;
    new_badges: { code: string; name: string }[];
    next_lesson: { id: number; title: string } | null;
}

interface LessonShowProps {
    lesson: LessonPayload;
    terms: TermItem[];
    question_count: number;
}

type Step = 'lesson' | 'question' | 'summary';

const levelLabels: Record<LessonPayload['translation_level'], string> = {
    full: 'Terjemahan penuh',
    partial: 'Terjemahan sebagian',
    minimal: 'Terjemahan minimal',
};

function formatAccuracy(value: number): string {
    return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(value);
}

export default function Show({ lesson, terms, question_count: questionCount }: LessonShowProps) {
    const [step, setStep] = useState<Step>('lesson');
    const [attemptId, setAttemptId] = useState<number | null>(null);
    const [queue, setQueue] = useState<PlayerQuestion[]>([]);
    const [originalCount, setOriginalCount] = useState(0);
    const [index, setIndex] = useState(0);
    const [lastResult, setLastResult] = useState<AnswerResult | null>(null);
    const [summary, setSummary] = useState<Summary | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [starting, setStarting] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [finishing, setFinishing] = useState(false);
    const [exitOpen, setExitOpen] = useState(false);
    const [openTermId, setOpenTermId] = useState<number | null>(null);
    const [preAttemptTranslationCount, setPreAttemptTranslationCount] = useState(0);
    const preAttemptTranslationCountRef = useRef(0);
    const retriedQuestionIds = useRef<Set<number>>(new Set());

    const currentQuestion = queue[index] ?? null;
    const isRetry = originalCount > 0 && index >= originalCount;

    function recordTranslationOpen() {
        if (attemptId !== null) {
            void http.post(route('attempts.translation', attemptId)).catch(() => {});

            return;
        }

        preAttemptTranslationCountRef.current += 1;
        setPreAttemptTranslationCount(preAttemptTranslationCountRef.current);
    }

    async function startAttempt() {
        if (questionCount === 0) {
            setError('Materi ini belum memiliki soal.');
            return;
        }

        setStarting(true);
        setError(null);
        retriedQuestionIds.current = new Set();

        try {
            const { data } = await http.post<{ attempt_id: number; questions: PlayerQuestion[] }>(route('lessons.start', lesson.id), {
                translation_open_count: preAttemptTranslationCountRef.current || preAttemptTranslationCount,
            });

            if (data.questions.length === 0) {
                setError('Materi ini belum memiliki soal.');
                return;
            }

            preAttemptTranslationCountRef.current = 0;
            setPreAttemptTranslationCount(0);
            setAttemptId(data.attempt_id);
            setQueue(data.questions);
            setOriginalCount(data.questions.length);
            setIndex(0);
            setLastResult(null);
            setSummary(null);
            setStep('question');
        } catch (caught) {
            setError(errorMessage(caught));
        } finally {
            setStarting(false);
        }
    }

    async function submitAnswer(answer: QuestionAnswer) {
        if (attemptId === null || currentQuestion === null || lastResult !== null || submitting) {
            return;
        }

        const question = currentQuestion;
        setSubmitting(true);
        setError(null);

        try {
            const { data } = await http.post<AnswerResult>(route('attempts.answer', attemptId), {
                question_id: question.id,
                answer,
            });

            setLastResult(data);

            if (data.retry && !retriedQuestionIds.current.has(question.id)) {
                retriedQuestionIds.current.add(question.id);
                setQueue((items) => [...items, question]);
            }
        } catch (caught) {
            setError(errorMessage(caught));
        } finally {
            setSubmitting(false);
        }
    }

    async function goNext() {
        if (index + 1 < queue.length) {
            setIndex((current) => current + 1);
            setLastResult(null);
            setError(null);
            return;
        }

        if (attemptId === null || finishing) {
            return;
        }

        setFinishing(true);
        setError(null);

        try {
            const { data } = await http.post<Summary>(route('attempts.complete', attemptId));
            setSummary(data);
            setStep('summary');
        } catch (caught) {
            setError(errorMessage(caught));
        } finally {
            setFinishing(false);
        }
    }

    return (
        <div className="bg-snow text-ink min-h-dvh">
            <Head title={lesson.title} />

            <Modal
                open={exitOpen}
                onClose={() => setExitOpen(false)}
                title="Keluar dari pelajaran?"
                description="Percobaan yang belum diselesaikan tidak dihitung."
                footer={
                    <div className="flex w-full flex-col gap-3">
                        <ChillButton type="button" variant="secondary" className="w-full" onClick={() => setExitOpen(false)}>
                            Lanjut belajar
                        </ChillButton>
                        <Link href={route('learn')} className="block w-full">
                            <ChillButton type="button" variant="danger" className="w-full">
                                Keluar
                            </ChillButton>
                        </Link>
                    </div>
                }
            >
                <p className="text-body text-sm font-semibold">Kamu bisa mulai percobaan baru saat membuka materi ini lagi.</p>
            </Modal>

            <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-white">
                {step === 'lesson' && (
                    <div className="flex min-h-dvh flex-1 flex-col">
                        <header className="border-line flex h-14 shrink-0 items-center justify-between border-b px-4">
                            <Link
                                href={route('learn')}
                                className="text-muted hover:bg-brand-soft hover:text-brand flex h-11 w-11 items-center justify-center rounded-full"
                                aria-label="Kembali ke peta"
                            >
                                <X className="h-6 w-6" />
                            </Link>
                            <span className="text-ink min-w-0 truncate text-center text-xs font-black">
                                {lesson.unit_position ? `Unit ${lesson.unit_position}` : 'Materi'}
                                {lesson.position ? ` · Pelajaran ${lesson.position}` : ''}
                            </span>
                            <span className="text-muted w-11 text-right text-xs font-black">{questionCount} soal</span>
                        </header>

                        <main className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
                            <div className="border-line bg-snow flex items-start gap-3 rounded-2xl border p-4">
                                <Mascot expression="think" size={54} />
                                <p className="text-body text-sm leading-relaxed font-semibold">
                                    Baca materinya dulu. Jawaban latihan diperiksa setelah kamu menekan Periksa.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <span className="bg-brand-soft text-brand inline-flex rounded-full px-3 py-0.5 text-xs font-black tracking-wider uppercase">
                                    {levelLabels[lesson.translation_level]}
                                </span>
                                <h1 className="text-2xl leading-tight font-black">{lesson.title}</h1>
                                {lesson.unit_title && <p className="text-muted text-sm font-bold">{lesson.unit_title}</p>}
                            </div>

                            <Translation
                                text={lesson.content_html}
                                translation={lesson.content_translation}
                                translationHtml={lesson.content_translation_html}
                                level={lesson.translation_level}
                                context="lesson"
                                terms={terms}
                                onOpen={recordTranslationOpen}
                            />

                            {lesson.code_example && (
                                <div className="space-y-2">
                                    <p className="text-muted text-xs font-black tracking-wider uppercase">Contoh kode</p>
                                    <CodeBlock>{lesson.code_example}</CodeBlock>
                                </div>
                            )}

                            {terms.length > 0 && lesson.translation_level !== 'minimal' && (
                                <div className="space-y-2">
                                    <p className="text-muted text-xs font-black tracking-wider uppercase">Istilah kunci</p>
                                    <ul className="flex flex-wrap gap-2">
                                        {terms.map((term) => (
                                            <li key={term.id}>
                                                <button
                                                    type="button"
                                                    aria-expanded={openTermId === term.id}
                                                    onClick={() => setOpenTermId((current) => (current === term.id ? null : term.id))}
                                                    className="bg-brand-soft text-brand focus-visible:outline-focus rounded-full px-3 py-1.5 text-sm font-black focus-visible:outline-3 focus-visible:outline-offset-2"
                                                >
                                                    {term.term}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                    {terms
                                        .filter((term) => term.id === openTermId)
                                        .map((term) => (
                                            <p key={term.id} className="text-body text-sm font-semibold">
                                                <span className="text-brand font-black">{term.term}: </span>
                                                {term.meaning}
                                            </p>
                                        ))}
                                </div>
                            )}
                        </main>

                        <div className="border-line sticky bottom-0 space-y-3 border-t bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                            {error && <p className="text-cherry text-sm font-bold">{error}</p>}
                            <ChillButton
                                type="button"
                                className="w-full"
                                loading={starting}
                                disabled={questionCount === 0}
                                onClick={() => void startAttempt()}
                            >
                                Mulai Latihan
                            </ChillButton>
                        </div>
                    </div>
                )}

                {step === 'question' && currentQuestion && (
                    <div className="flex min-h-dvh flex-1 flex-col">
                        <header className="border-line flex shrink-0 items-center gap-3 border-b px-4 py-3">
                            <button
                                type="button"
                                onClick={() => setExitOpen(true)}
                                className="text-muted hover:bg-brand-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                                aria-label="Keluar dari pelajaran"
                            >
                                <X className="h-6 w-6" />
                            </button>
                            <div className="min-w-0 flex-1 space-y-1">
                                <div className="text-muted flex items-center justify-between gap-2 text-xs font-black">
                                    <span>
                                        Soal {index + 1} dari {queue.length}
                                    </span>
                                    {isRetry && <span className="text-cherry">Ulangan</span>}
                                </div>
                                <ProgressBar value={index + 1} max={queue.length} />
                            </div>
                        </header>

                        {error && <p className="text-cherry px-4 pt-3 text-sm font-bold">{error}</p>}

                        <QuestionRenderer
                            key={`${currentQuestion.id}-${index}`}
                            question={currentQuestion}
                            locked={submitting || lastResult !== null}
                            result={lastResult}
                            level={lesson.translation_level}
                            terms={terms}
                            onOpenTranslation={recordTranslationOpen}
                            onSubmit={(answer) => void submitAnswer(answer)}
                        />

                        {lastResult && (
                            <footer
                                className={`sticky bottom-0 space-y-3 border-t p-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${lastResult.is_correct ? 'border-forest/30 bg-forest-soft' : 'border-cherry/30 bg-cherry-soft'}`}
                                aria-live="polite"
                            >
                                <div>
                                    <p className={`text-lg font-black ${lastResult.is_correct ? 'text-forest' : 'text-cherry'}`}>
                                        {lastResult.is_correct ? 'Benar!' : 'Belum tepat'}
                                    </p>
                                    <div className="mt-1">
                                        <Translation
                                            text={lastResult.explanation}
                                            translation={lastResult.explanation_translation}
                                            level={lesson.translation_level}
                                            context="explanation"
                                            terms={terms}
                                            onOpen={recordTranslationOpen}
                                        />
                                    </div>
                                    {lastResult.retry && <p className="text-muted mt-1 text-xs font-bold">Soal ini diulang sekali di akhir.</p>}
                                </div>
                                <ChillButton
                                    type="button"
                                    variant={lastResult.is_correct ? 'success' : 'danger'}
                                    className="w-full"
                                    loading={finishing}
                                    onClick={() => void goNext()}
                                >
                                    Lanjut
                                </ChillButton>
                            </footer>
                        )}
                    </div>
                )}

                {step === 'summary' && summary && (
                    <div className="flex min-h-dvh flex-1 flex-col">
                        <main className="flex-1 space-y-6 px-4 py-8 text-center">
                            <Mascot expression={summary.passed ? 'happy' : 'think'} size={88} className="mx-auto" />
                            <div className="space-y-1">
                                <h1 className="text-3xl font-black">{summary.passed ? 'Lulus' : 'Belum lulus'}</h1>
                                <p className="text-muted text-sm font-bold">{lesson.title}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="border-line rounded-2xl border p-4">
                                    <p className="text-ink text-2xl font-black">{formatAccuracy(summary.accuracy)}%</p>
                                    <p className="text-muted text-xs font-bold">Akurasi</p>
                                </div>
                                <div className="border-line rounded-2xl border p-4">
                                    <p className="text-brand text-2xl font-black">+{summary.xp} XP</p>
                                    <p className="text-muted text-xs font-bold">XP</p>
                                </div>
                            </div>

                            {summary.level_up !== null && <p className="text-brand text-sm font-black">Naik ke level {summary.level_up}</p>}

                            {summary.new_badges.length > 0 && (
                                <ul className="space-y-2 text-left">
                                    {summary.new_badges.map((badge) => (
                                        <li key={badge.code} className="bg-brand-soft text-brand rounded-xl px-3 py-2 text-sm font-black">
                                            Lencana baru: {badge.name}
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {summary.passed && summary.next_lesson && (
                                <p className="text-body text-sm font-bold">Materi berikutnya: {summary.next_lesson.title}</p>
                            )}

                            {error && <p className="text-cherry text-sm font-bold">{error}</p>}
                        </main>

                        <div className="border-line sticky bottom-0 flex flex-col gap-3 border-t bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                            {summary.passed ? (
                                <>
                                    {summary.next_lesson ? (
                                        <Link href={route('lessons.show', summary.next_lesson.id)} className="block w-full">
                                            <ChillButton type="button" className="w-full">
                                                Pelajaran berikutnya
                                            </ChillButton>
                                        </Link>
                                    ) : (
                                        <Link href={route('learn')} className="block w-full">
                                            <ChillButton type="button" className="w-full">
                                                Kembali ke peta
                                            </ChillButton>
                                        </Link>
                                    )}
                                    <ChillButton
                                        type="button"
                                        variant="secondary"
                                        className="w-full"
                                        loading={starting}
                                        onClick={() => void startAttempt()}
                                    >
                                        Ulangi
                                    </ChillButton>
                                </>
                            ) : (
                                <>
                                    <ChillButton type="button" className="w-full" loading={starting} onClick={() => void startAttempt()}>
                                        Ulangi pelajaran
                                    </ChillButton>
                                    <Link href={route('learn')} className="block w-full">
                                        <ChillButton type="button" variant="secondary" className="w-full">
                                            Kembali ke peta
                                        </ChillButton>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
