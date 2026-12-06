import { badgeVisuals } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { CodeBlock } from '@/components/CodeBlock';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { QuestionRenderer } from '@/components/Question/QuestionRenderer';
import { type AnswerResult, type PlayerQuestion, type QuestionAnswer } from '@/components/Question/types';
import { ToastContainer, fireToast } from '@/components/Toast';
import { Translation } from '@/components/Translation';
import { errorMessage, http } from '@/lib/http';
import { Head, Link, router } from '@inertiajs/react';
import { Award, BookmarkPlus, Flame, TrendingUp, X, Zap } from 'lucide-react';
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
    current_streak: number;
    daily_goal_reached: boolean;
    daily_lessons_passed: number;
    daily_goal: number;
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
    const [firstPassCorrect, setFirstPassCorrect] = useState(0);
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
            setFirstPassCorrect(0);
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

            if (data.is_correct && !isRetry) {
                setFirstPassCorrect((count) => count + 1);
            }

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

            for (const badge of data.new_badges) {
                fireToast('success', `Lencana baru: ${badge.name}`);
            }

            if (data.level_up !== null) {
                fireToast('success', `Level naik ke ${data.level_up}`);
            }

            router.reload({ only: ['auth'] });
        } catch (caught) {
            setError(errorMessage(caught));
        } finally {
            setFinishing(false);
        }
    }

    return (
        <div className="bg-snow text-ink min-h-dvh">
            <Head title={lesson.title} />
            <ToastContainer />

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
                                    {lastResult.retry && (
                                        <p className="text-muted mt-1 text-xs font-bold">
                                            Soal ini diulang sekali di akhir. Ulangan tidak mengubah akurasi putaran pertama.
                                        </p>
                                    )}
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
                        <main className="flex-1 space-y-5 px-4 py-6 text-center">
                            <div className="space-y-3 pt-2">
                                <Mascot expression={summary.passed ? 'happy' : 'think'} size={96} className="mx-auto" />
                                <div className="space-y-1">
                                    <h1 className={`text-2xl leading-tight font-black tracking-tight ${summary.passed ? 'text-brand' : 'text-ink'}`}>
                                        {summary.passed ? 'Pelajaran selesai' : 'Belum lulus'}
                                    </h1>
                                    <p className="text-body mx-auto max-w-xs text-sm leading-relaxed font-medium">
                                        {summary.passed
                                            ? `Kamu menyelesaikan ${lesson.title} dan lulus. Ingatanmu makin kuat.`
                                            : `Kamu belum mencapai batas lulus di ${lesson.title}. Coba lagi untuk membuka materi berikutnya.`}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2.5">
                                <div className="overflow-hidden rounded-2xl border-2 border-[#FFC800] bg-white">
                                    <div className="bg-[#FFC800] px-2 py-1.5 text-xs font-extrabold text-[#5C3B00]">
                                        XP didapat
                                    </div>
                                    <div className="text-ink flex items-center justify-center gap-1 py-3.5 text-xl font-black tabular-nums">
                                        <Zap className="h-4 w-4 fill-[#FFC800] text-[#FFC800]" aria-hidden="true" />
                                        <span>+{summary.xp}</span>
                                    </div>
                                </div>

                                <div className="border-forest overflow-hidden rounded-2xl border-2 bg-white">
                                    <div className="bg-forest px-2 py-1.5 text-xs font-extrabold text-white">
                                        Akurasi
                                    </div>
                                    <div className="text-ink py-3.5 text-xl font-black tabular-nums">
                                        {formatAccuracy(summary.accuracy)}%
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-2xl border-2 border-[#2B6FEA] bg-white">
                                    <div className="bg-[#2B6FEA] px-2 py-1.5 text-xs font-extrabold text-white">
                                        Benar
                                    </div>
                                    <div className="text-ink py-3.5 text-xl font-black tabular-nums">
                                        {firstPassCorrect}/{originalCount}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 text-left">
                                {summary.passed && (
                                    <div className="border-line bg-snow flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm">
                                        <Flame className="text-flame fill-flame h-5 w-5 shrink-0" aria-hidden="true" />
                                        {summary.daily_goal_reached ? (
                                            <p className="text-body leading-snug font-medium">
                                                <span className="text-ink font-black">Target harian tercapai.</span>{' '}
                                                {summary.current_streak > 0
                                                    ? `Streak kamu sekarang ${summary.current_streak} hari.`
                                                    : 'Langkah bagus untuk menjaga ritme belajarmu.'}
                                            </p>
                                        ) : (
                                            <p className="text-body leading-snug font-medium tabular-nums">
                                                <span className="text-ink font-black">
                                                    Progres harian {summary.daily_lessons_passed}/{summary.daily_goal} pelajaran.
                                                </span>{' '}
                                                Selesaikan {Math.max(1, summary.daily_goal - summary.daily_lessons_passed)} pelajaran lagi untuk mencapai target hari ini.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {summary.level_up !== null && (
                                    <div className="border-brand-light bg-brand-soft flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm">
                                        <TrendingUp className="text-brand h-5 w-5 shrink-0 stroke-[2.2]" aria-hidden="true" />
                                        <p className="text-brand font-extrabold tabular-nums">
                                            Naik ke Level {summary.level_up}
                                        </p>
                                    </div>
                                )}

                                {summary.passed && terms.length > 0 && (
                                    <section
                                        aria-label="Istilah masuk kamus"
                                        className="border-line space-y-3 rounded-2xl border bg-white p-4"
                                    >
                                        <div className="flex items-center gap-2">
                                            <BookmarkPlus className="text-brand h-4 w-4 shrink-0 stroke-[2.2]" aria-hidden="true" />
                                            <h2 className="text-ink text-sm font-black tabular-nums">
                                                {terms.length} istilah masuk kamus
                                            </h2>
                                        </div>
                                        <ul className="flex flex-wrap gap-2">
                                            {terms.map((term) => (
                                                <li
                                                    key={term.id}
                                                    className="bg-brand-soft text-brand rounded-xl px-3 py-1.5 text-xs font-extrabold"
                                                >
                                                    <span>{term.term}</span>
                                                    <span className="mx-1.5 opacity-50" aria-hidden="true">
                                                        ·
                                                    </span>
                                                    <span className="font-bold">{term.meaning}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                )}

                                {summary.new_badges.length > 0 && (
                                    <ul className="space-y-3" aria-label="Lencana baru diperoleh">
                                        {summary.new_badges.map((badge) => {
                                            const meta = badgeVisuals[badge.code];
                                            const BadgeIcon = meta?.icon ?? Award;

                                            return (
                                                <li
                                                    key={badge.code}
                                                    className="flex items-center gap-3.5 rounded-2xl border-2 border-[#F5B800] bg-[#FFFBEB] px-4 py-3.5 shadow-[0_3px_0_#E0A800]"
                                                >
                                                    <span
                                                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFC800] text-[#5C3B00] ring-2 ring-white/70 ring-inset"
                                                        aria-hidden="true"
                                                    >
                                                        <BadgeIcon className="h-5 w-5 stroke-[2.3]" />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs font-extrabold text-[#7A5200]">Lencana baru</p>
                                                        <p className="text-ink mt-0.5 text-sm leading-snug font-black">
                                                            <span>{badge.name}</span>
                                                            {meta?.shortDescription && (
                                                                <span className="text-body font-semibold">
                                                                    {' · '}
                                                                    {meta.shortDescription}
                                                                </span>
                                                            )}
                                                        </p>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>

                            {error && <p className="text-cherry text-sm font-bold">{error}</p>}
                        </main>

                        <div className="border-line sticky bottom-0 border-t bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                            {summary.passed ? (
                                <div className="flex items-center gap-3">
                                    <ChillButton
                                        type="button"
                                        variant="secondary"
                                        className="w-1/3 shrink-0"
                                        loading={starting}
                                        onClick={() => void startAttempt()}
                                    >
                                        Ulangi
                                    </ChillButton>
                                    {summary.next_lesson ? (
                                        <Link href={route('lessons.show', summary.next_lesson.id)} className="block flex-1">
                                            <ChillButton type="button" className="w-full">
                                                Pelajaran berikutnya
                                            </ChillButton>
                                        </Link>
                                    ) : (
                                        <Link href={route('learn')} className="block flex-1">
                                            <ChillButton type="button" className="w-full">
                                                Kembali ke peta
                                            </ChillButton>
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <Link href={route('learn')} className="block w-1/3 shrink-0">
                                        <ChillButton type="button" variant="secondary" className="w-full">
                                            Peta
                                        </ChillButton>
                                    </Link>
                                    <ChillButton type="button" className="flex-1" loading={starting} onClick={() => void startAttempt()}>
                                        Ulangi pelajaran
                                    </ChillButton>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
