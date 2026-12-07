import { badgeVisuals } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { CodeBlock } from '@/components/CodeBlock';
import { ConfettiBurst } from '@/components/ConfettiBurst';
import { CountUp } from '@/components/CountUp';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { SoundToggle } from '@/components/SoundToggle';
import { QuestionRenderer } from '@/components/Question/QuestionRenderer';
import { type AnswerResult, type PlayerQuestion, type QuestionAnswer } from '@/components/Question/types';
import { ToastContainer, fireToast } from '@/components/Toast';
import { Translation } from '@/components/Translation';
import { errorMessage, http } from '@/lib/http';
import { soundManager } from '@/lib/sound-manager';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Award, BookmarkPlus, CheckCircle2, Flame, Info, Languages, TrendingUp, X, XCircle, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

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

export default function Show({ lesson, terms, question_count: questionCount }: LessonShowProps) {
    const [step, setStep] = useState<Step>('lesson');
    const [attemptId, setAttemptId] = useState<number | null>(null);
    const [queue, setQueue] = useState<PlayerQuestion[]>([]);
    const [originalCount, setOriginalCount] = useState(0);
    const [firstPassCorrect, setFirstPassCorrect] = useState(0);
    const [combo, setCombo] = useState(0);
    const [index, setIndex] = useState(0);
    const [lastResult, setLastResult] = useState<AnswerResult | null>(null);
    const [summary, setSummary] = useState<Summary | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [starting, setStarting] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [finishing, setFinishing] = useState(false);
    const [exitOpen, setExitOpen] = useState(false);
    const [openTermId, setOpenTermId] = useState<number | null>(null);
    const [selectedSummaryTermId, setSelectedSummaryTermId] = useState<number | null>(null);
    const [readProgress, setReadProgress] = useState(0);
    const [preAttemptTranslationCount, setPreAttemptTranslationCount] = useState(0);
    const preAttemptTranslationCountRef = useRef(0);
    const retriedQuestionIds = useRef<Set<number>>(new Set());
    const celebratedAttemptRef = useRef<number | null>(null);
    const badgeSoundTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (badgeSoundTimerRef.current !== null) {
                window.clearTimeout(badgeSoundTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (step !== 'lesson') {
            setReadProgress(0);
            return;
        }

        function updateScrollProgress() {
            const scrollTop = window.scrollY || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight <= 10) {
                setReadProgress(1);
                return;
            }
            setReadProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
        }

        updateScrollProgress();
        window.addEventListener('scroll', updateScrollProgress, { passive: true });
        window.addEventListener('resize', updateScrollProgress, { passive: true });

        return () => {
            window.removeEventListener('scroll', updateScrollProgress);
            window.removeEventListener('resize', updateScrollProgress);
        };
    }, [step]);

    useEffect(() => {
        if (openTermId === null) return;

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpenTermId(null);
            }
        }

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [openTermId]);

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

        soundManager.play('select');
        setStarting(true);
        setError(null);
        retriedQuestionIds.current = new Set();
        celebratedAttemptRef.current = null;
        if (badgeSoundTimerRef.current !== null) {
            window.clearTimeout(badgeSoundTimerRef.current);
            badgeSoundTimerRef.current = null;
        }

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
            setCombo(0);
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

            if (data.is_correct) {
                const nextCombo = combo + 1;
                setCombo(nextCombo);
                if (nextCombo >= 2) {
                    soundManager.play('combo', { comboStep: nextCombo });
                } else {
                    soundManager.play('correct');
                }
            } else {
                setCombo(0);
                soundManager.play('wrong');
            }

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
            soundManager.play('select');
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
            setSelectedSummaryTermId(null);
            setStep('summary');

            if (celebratedAttemptRef.current !== attemptId) {
                celebratedAttemptRef.current = attemptId;
                if (data.passed) {
                    soundManager.play('lesson_complete');
                    if (data.new_badges.length > 0) {
                        badgeSoundTimerRef.current = window.setTimeout(() => {
                            soundManager.play('badge_unlock');
                            badgeSoundTimerRef.current = null;
                        }, 420);
                    }
                } else {
                    soundManager.play('wrong');
                }
            }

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

            <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col bg-white sm:shadow-[0_0_40px_rgba(17,26,58,0.06)]">
                {step === 'lesson' && (
                    <div className="flex min-h-dvh flex-1 flex-col">
                        {/* Sticky Header with Reading Progress Bar (fixes clipped header bug) */}
                        <header className="border-line/80 sticky top-0 z-20 shrink-0 border-b bg-white/90 backdrop-blur-md">
                            <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-4">
                                <Link
                                    href={route('learn')}
                                    className="text-muted hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-focus flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                                    aria-label="Kembali ke peta"
                                >
                                    <X className="h-5 w-5" strokeWidth={2.4} />
                                </Link>
                                <span className="text-ink min-w-0 truncate text-center text-xs font-extrabold sm:text-sm">
                                    {lesson.unit_position ? `Unit ${lesson.unit_position}` : 'Materi'}
                                    {lesson.position ? ` · Pelajaran ${lesson.position}` : ''}
                                </span>
                                <div className="flex shrink-0 items-center gap-1.5">
                                    <span className="bg-snow text-muted shrink-0 rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums">
                                        {questionCount} soal
                                    </span>
                                    <SoundToggle />
                                </div>
                            </div>
                            {/* Smooth Reading Progress Indicator */}
                            <div className="bg-line/60 h-[3px] w-full overflow-hidden" aria-hidden="true">
                                <div
                                    className="bg-brand h-full w-full origin-left transition-transform duration-150 ease-out"
                                    style={{ transform: `scaleX(${readProgress})` }}
                                />
                            </div>
                        </header>

                        <main className="flex-1 space-y-6 px-4 py-5 sm:px-5 sm:py-6">
                            {/* Mascot Speech Bubble */}
                            <div className="cc-fade-up flex items-center gap-3.5">
                                <Mascot expression="think" size={62} className="shrink-0" />
                                <div className="cc-duo-card relative flex-1 rounded-2xl px-4 py-3">
                                    <span
                                        className="absolute top-1/2 -left-2 h-3.5 w-3.5 -translate-y-1/2 rotate-45 border-b-2 border-l-2 border-[#E4E7F2] bg-white"
                                        aria-hidden="true"
                                    />
                                    <p className="text-body relative text-sm leading-relaxed font-bold">
                                        Baca materinya dulu. Jawaban latihan diperiksa setelah kamu menekan <span className="text-ink font-black">Periksa</span>.
                                    </p>
                                </div>
                            </div>

                            {/* Single Non-Duplicated Lesson Heading */}
                            <div className="cc-fade-up space-y-2" style={{ animationDelay: '50ms' }}>
                                <span className="bg-brand-soft text-brand-ink inline-flex items-center gap-1.5 rounded-xl border-2 border-[#DDD6FE] px-3 py-1 text-xs font-black">
                                    <Languages className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                                    <span>{levelLabels[lesson.translation_level]}</span>
                                </span>
                                <h1 className="text-ink text-2xl leading-tight font-black tracking-tight sm:text-[26px]">
                                    {lesson.title}
                                </h1>
                                {lesson.unit_title && <p className="text-muted text-sm font-bold">{lesson.unit_title}</p>}
                            </div>

                            {/* Lesson Content + Translation + Separated Common Mistakes */}
                            <div className="cc-fade-up cc-duo-card rounded-[24px] p-5" style={{ animationDelay: '100ms' }}>
                                <Translation
                                    text={lesson.content_html}
                                    translation={lesson.content_translation}
                                    translationHtml={lesson.content_translation_html}
                                    level={lesson.translation_level}
                                    context="lesson"
                                    terms={terms}
                                    stripLeadingHeading
                                    onOpen={recordTranslationOpen}
                                />
                            </div>

                            {/* Interactive Code Example Card */}
                            {lesson.code_example && (
                                <section className="cc-fade-up space-y-2.5" style={{ animationDelay: '140ms' }} aria-label="Contoh kode">
                                    <h2 className="text-ink text-sm font-extrabold">Contoh kode</h2>
                                    <CodeBlock showOutput>{lesson.code_example}</CodeBlock>
                                </section>
                            )}

                            {/* Interactive Key Term Chips & Animated Definition Sheet */}
                            {terms.length > 0 && lesson.translation_level !== 'minimal' && (
                                <section className="cc-fade-up space-y-3" style={{ animationDelay: '180ms' }} aria-label="Istilah kunci">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <h2 className="text-ink text-sm font-extrabold">Istilah kunci</h2>
                                        <span className="text-muted text-xs font-semibold">Ketuk untuk lihat arti</span>
                                    </div>
                                    <ul className="flex flex-wrap gap-2">
                                        {terms.map((term) => {
                                            const active = openTermId === term.id;

                                            return (
                                                <li key={term.id}>
                                                    <button
                                                        type="button"
                                                        aria-expanded={active}
                                                        onClick={() => {
                                                            soundManager.play('utility_pop');
                                                            setOpenTermId((current) => (current === term.id ? null : term.id));
                                                        }}
                                                        className={`focus-visible:outline-focus inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-sm font-black transition-[background-color,border-color,color,transform,box-shadow] duration-150 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
                                                            active
                                                                ? 'border-brand bg-brand text-white shadow-[0_3px_0_var(--color-brand-dark)]'
                                                                : 'border-[#DDD6FE] bg-brand-soft text-brand-ink shadow-[0_3px_0_#DDD6FE] hover:border-brand'
                                                        }`}
                                                    >
                                                        <span className="border-b border-dotted border-current">{term.term}</span>
                                                        <Info className="h-3.5 w-3.5 shrink-0 opacity-85" strokeWidth={2.2} aria-hidden="true" />
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>

                                    {terms
                                        .filter((term) => term.id === openTermId)
                                        .map((term) => (
                                            <div
                                                key={term.id}
                                                role="region"
                                                aria-label={`Arti istilah ${term.term}`}
                                                className="cc-pop-in border-brand-light bg-brand-soft/75 flex items-start justify-between gap-3 rounded-2xl border p-4 shadow-[0_6px_18px_rgba(17,26,58,0.06)]"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-brand-ink font-mono text-xs font-extrabold">{term.term}</p>
                                                    <p className="text-ink mt-1 text-sm leading-relaxed font-bold">{term.meaning}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setOpenTermId(null)}
                                                    aria-label="Tutup arti istilah"
                                                    className="text-muted hover:text-ink hover:bg-brand/10 focus-visible:outline-focus flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2"
                                                >
                                                    <X className="h-4 w-4" aria-hidden="true" />
                                                </button>
                                            </div>
                                        ))}
                                </section>
                            )}
                        </main>

                        <div className="border-line/80 sticky bottom-0 z-10 space-y-3 border-t bg-white/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
                            {error && (
                                <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                                    {error}
                                </p>
                            )}
                            <ChillButton
                                type="button"
                                size="lg"
                                shimmer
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
                        <header className="border-line/80 sticky top-0 z-20 flex shrink-0 items-center gap-3 border-b bg-white/90 px-3 py-3 backdrop-blur-md sm:px-4">
                            <button
                                type="button"
                                onClick={() => setExitOpen(true)}
                                className="text-muted hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-focus flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                                aria-label="Keluar dari pelajaran"
                            >
                                <X className="h-5 w-5" strokeWidth={2.4} />
                            </button>
                            <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex items-center justify-between gap-2 text-xs font-extrabold tabular-nums">
                                    <span className="text-ink">
                                        Soal {index + 1} dari {queue.length}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        {combo >= 2 && (
                                            <span
                                                key={`combo-${combo}`}
                                                className="cc-combo-pop bg-flame-soft text-flame-ink border-flame/25 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-black"
                                            >
                                                <Flame className="fill-flame text-flame h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                                <span>{combo}x Beruntun</span>
                                            </span>
                                        )}
                                        {isRetry && (
                                            <span className="bg-cherry-soft text-cherry rounded-lg px-2 py-0.5 text-[11px] font-extrabold">
                                                Ulangan
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <ProgressBar
                                    value={index + 1}
                                    max={queue.length}
                                    shimmer
                                    className="h-3.5"
                                    label={`Soal ${index + 1} dari ${queue.length}`}
                                />
                            </div>
                            <SoundToggle />
                        </header>

                        {error && (
                            <p className="bg-cherry-soft text-cherry mx-4 mt-3 rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                                {error}
                            </p>
                        )}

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
                                className={`cc-drawer-up sticky bottom-0 z-20 space-y-3.5 border-t-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_28px_rgba(17,26,58,0.08)] sm:px-5 ${
                                    lastResult.is_correct ? 'border-forest/30 bg-forest-soft' : 'border-cherry/30 bg-cherry-soft'
                                }`}
                                aria-live="polite"
                            >
                                <div className="flex items-start gap-3">
                                    <Mascot
                                        expression={lastResult.is_correct ? 'cheer' : 'encourage'}
                                        size={48}
                                        alt=""
                                        className="shrink-0"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-1.5">
                                            {lastResult.is_correct ? (
                                                <CheckCircle2 className="text-forest h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                                            ) : (
                                                <XCircle className="text-cherry h-5 w-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                                            )}
                                            <p className={`text-base font-black ${lastResult.is_correct ? 'text-forest' : 'text-cherry'}`}>
                                                {lastResult.is_correct ? 'Jawaban benar' : 'Belum tepat'}
                                            </p>
                                        </div>
                                        <div className="mt-1.5">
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
                                            <p className="text-muted mt-2 text-xs font-bold">
                                                Soal ini diulang sekali di akhir. Ulangan tidak mengubah akurasi putaran pertama.
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <ChillButton
                                    type="button"
                                    size="lg"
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
                        <ConfettiBurst active={summary.passed} />

                        <main className="flex-1 space-y-6 px-4 py-6 text-center sm:px-5 sm:py-8">
                            {/* Celebrating Mascot + Headline */}
                            <div className="cc-fade-up space-y-3 pt-2">
                                <Mascot
                                    expression={summary.passed ? 'celebrate' : 'encourage'}
                                    size={108}
                                    interactive
                                    showBubble
                                    className="mx-auto"
                                />
                                <div className="space-y-1.5">
                                    <h1
                                        className={`text-2xl leading-tight font-black tracking-tight sm:text-[26px] ${
                                            summary.passed ? 'text-brand' : 'text-ink'
                                        }`}
                                    >
                                        {summary.passed ? 'Pelajaran selesai' : 'Belum lulus'}
                                    </h1>
                                    <p className="text-body mx-auto max-w-xs text-sm leading-relaxed font-medium">
                                        {summary.passed
                                            ? `Kamu menyelesaikan ${lesson.title} dan lulus. Ingatanmu makin kuat.`
                                            : `Kamu belum mencapai batas lulus di ${lesson.title}. Coba lagi untuk membuka materi berikutnya.`}
                                    </p>
                                </div>
                            </div>

                            {/* Iconic Duolingo 3-Pod Sculpted Victory Cards (Calm Honey, Sage, Ocean) */}
                            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                                <div
                                    className="cc-pop-in rounded-[20px] bg-[#E2A926] p-1 shadow-[0_4px_0_#A1700A]"
                                    style={{ animationDelay: '80ms' }}
                                >
                                    <div className="px-1.5 py-1.5 text-center text-[11px] font-black tracking-wide text-[#422802]">
                                        XP didapat
                                    </div>
                                    <div className="text-ink flex items-center justify-center gap-1 rounded-[15px] bg-white py-3.5 text-lg font-black tabular-nums sm:text-xl">
                                        <Zap className="fill-sun text-sun h-4 w-4 shrink-0" aria-hidden="true" />
                                        <CountUp to={summary.xp} delayMs={140} prefix="+" />
                                    </div>
                                </div>

                                <div
                                    className="cc-pop-in rounded-[20px] bg-forest p-1 shadow-[0_4px_0_var(--color-forest-dark)]"
                                    style={{ animationDelay: '160ms' }}
                                >
                                    <div className="px-1.5 py-1.5 text-center text-[11px] font-black tracking-wide text-white">
                                        Akurasi
                                    </div>
                                    <div className="text-ink rounded-[15px] bg-white py-3.5 text-lg font-black tabular-nums sm:text-xl">
                                        <CountUp
                                            to={summary.accuracy}
                                            decimals={Number.isInteger(summary.accuracy) ? 0 : 1}
                                            delayMs={240}
                                            suffix="%"
                                        />
                                    </div>
                                </div>

                                <div
                                    className="cc-pop-in rounded-[20px] bg-[#256D85] p-1 shadow-[0_4px_0_#134050]"
                                    style={{ animationDelay: '240ms' }}
                                >
                                    <div className="px-1.5 py-1.5 text-center text-[11px] font-black tracking-wide text-white">
                                        Benar
                                    </div>
                                    <div className="text-ink rounded-[15px] bg-white py-3.5 text-lg font-black tabular-nums sm:text-xl">
                                        <CountUp to={firstPassCorrect} delayMs={320} />
                                        <span className="text-muted text-sm font-bold">/{originalCount}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3.5 text-left">
                                {/* Daily Goal & Animated Streak Card */}
                                {summary.passed && (
                                    <div
                                        className="cc-fade-up cc-duo-card flex items-center gap-3.5 rounded-[22px] p-4 text-sm"
                                        style={{ animationDelay: '280ms' }}
                                    >
                                        <span className="bg-flame-soft relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl">
                                            <Flame
                                                className="cc-flame-alive text-flame fill-flame h-6 w-6"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div className="min-w-0 flex-1">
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
                                                    Selesaikan {Math.max(1, summary.daily_goal - summary.daily_lessons_passed)} pelajaran lagi untuk
                                                    mencapai target hari ini.
                                                </p>
                                            )}
                                        </div>
                                        {summary.daily_goal_reached && (
                                            <span
                                                className="bg-forest-soft text-forest flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                                                aria-hidden="true"
                                            >
                                                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="3">
                                                    <path
                                                        d="M5 13l4 4L19 7"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        className="cc-check-path"
                                                    />
                                                </svg>
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Level Up Banner */}
                                {summary.level_up !== null && (
                                    <div
                                        className="cc-pop-in border-brand-light bg-brand-soft flex items-center gap-3.5 rounded-2xl border p-4 text-sm"
                                        style={{ animationDelay: '340ms' }}
                                    >
                                        <span className="bg-brand flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-[0_3px_0_var(--color-brand-dark)]">
                                            <TrendingUp className="h-5 w-5" strokeWidth={2.4} aria-hidden="true" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-brand-ink text-xs font-extrabold">Level meningkat</p>
                                            <p className="text-ink text-base font-black tabular-nums">Naik ke Level {summary.level_up}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Interactive Dictionary Terms Card */}
                                {summary.passed && terms.length > 0 && (
                                    <section
                                        aria-label="Istilah masuk kamus"
                                        className="cc-fade-up cc-duo-card space-y-3 rounded-[22px] p-4"
                                        style={{ animationDelay: '380ms' }}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <BookmarkPlus className="text-brand-ink h-4 w-4 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                                                <h2 className="text-ink text-sm font-black tabular-nums">
                                                    {terms.length} istilah masuk kamus
                                                </h2>
                                            </div>
                                            <span className="text-muted text-xs font-semibold">Ketuk istilah</span>
                                        </div>

                                        <ul className="flex flex-wrap gap-2">
                                            {terms.map((term, termIdx) => {
                                                const active = selectedSummaryTermId === term.id;
                                                return (
                                                    <li
                                                        key={term.id}
                                                        className="cc-pop-in"
                                                        style={{ animationDelay: `${420 + termIdx * 55}ms` }}
                                                    >
                                                        <button
                                                            type="button"
                                                            aria-pressed={active}
                                                            onClick={() => {
                                                                soundManager.play('utility_pop');
                                                                setSelectedSummaryTermId((cur) => (cur === term.id ? null : term.id));
                                                            }}
                                                            className={`focus-visible:outline-focus inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-[background-color,border-color,color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                                                                active
                                                                    ? 'border-brand bg-brand text-white shadow-[0_2px_0_var(--color-brand-dark)]'
                                                                    : 'border-brand-light/70 bg-brand-soft text-brand-ink hover:border-brand'
                                                            }`}
                                                        >
                                                            <span className="font-mono">{term.term}</span>
                                                            <span className="opacity-50" aria-hidden="true">
                                                                ·
                                                            </span>
                                                            <span className="font-bold">{term.meaning}</span>
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                        </ul>

                                        {terms
                                            .filter((term) => term.id === selectedSummaryTermId)
                                            .map((term) => (
                                                <div
                                                    key={term.id}
                                                    className="cc-pop-in bg-snow border-line rounded-xl border px-3.5 py-2.5 text-xs"
                                                >
                                                    <p className="text-ink font-extrabold">
                                                        <span className="text-brand-ink font-mono">{term.term}</span> berarti{' '}
                                                        <span>{term.meaning}</span>.
                                                    </p>
                                                    <p className="text-muted mt-0.5 font-semibold">
                                                        Otomatis tersimpan di Kamus Saya dan dijadwalkan untuk sesi Review.
                                                    </p>
                                                </div>
                                            ))}
                                    </section>
                                )}

                                {/* Achievement Unlock Badge Cards with Metallic Shimmer */}
                                {summary.new_badges.length > 0 && (
                                    <ul className="space-y-3" aria-label="Lencana baru diperoleh">
                                        {summary.new_badges.map((badge, badgeIdx) => {
                                            const meta = badgeVisuals[badge.code];
                                            const BadgeIcon = meta?.icon ?? Award;

                                            return (
                                                <li
                                                    key={badge.code}
                                                    style={{ animationDelay: `${440 + badgeIdx * 90}ms` }}
                                                    className="cc-pop-in cc-metallic-shimmer flex items-center gap-3.5 rounded-2xl border-2 border-[#E2A926] bg-[#FEF9E7] px-4 py-3.5 shadow-[0_4px_0_#C89012]"
                                                >
                                                    <span
                                                        className="bg-sun flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_3px_0_#926306] ring-2 ring-white/70"
                                                        aria-hidden="true"
                                                    >
                                                        <BadgeIcon className="h-6 w-6 stroke-[2.3]" />
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-sun-ink text-xs font-extrabold">Lencana baru terbuka</p>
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

                            {error && (
                                <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                                    {error}
                                </p>
                            )}
                        </main>

                        {/* Sticky Celebration Action Bar */}
                        <div className="border-line/80 sticky bottom-0 z-10 border-t bg-white/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
                            {summary.passed ? (
                                <div className="flex items-center gap-3">
                                    <ChillButton
                                        type="button"
                                        variant="secondary"
                                        size="lg"
                                        className="w-1/3 shrink-0"
                                        loading={starting}
                                        onClick={() => void startAttempt()}
                                    >
                                        Ulangi
                                    </ChillButton>
                                    {summary.next_lesson ? (
                                        <Link href={route('lessons.show', summary.next_lesson.id)} className="block flex-1">
                                            <ChillButton type="button" size="lg" shimmer className="w-full">
                                                <span>Pelajaran berikutnya</span>
                                                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.6} aria-hidden="true" />
                                            </ChillButton>
                                        </Link>
                                    ) : (
                                        <Link href={route('learn')} className="block flex-1">
                                            <ChillButton type="button" size="lg" shimmer className="w-full">
                                                <span>Kembali ke peta</span>
                                                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.6} aria-hidden="true" />
                                            </ChillButton>
                                        </Link>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <Link href={route('learn')} className="block w-1/3 shrink-0">
                                        <ChillButton type="button" variant="secondary" size="lg" className="w-full">
                                            Peta
                                        </ChillButton>
                                    </Link>
                                    <ChillButton
                                        type="button"
                                        size="lg"
                                        shimmer
                                        className="flex-1"
                                        loading={starting}
                                        onClick={() => void startAttempt()}
                                    >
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
