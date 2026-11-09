import { ChillButton } from '@/components/ChillButton';
import { CodeBlock } from '@/components/CodeBlock';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Bug,
    CheckCircle2,
    Clock,
    Languages,
    RotateCcw,
    Sparkles,
    Trophy,
    X,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface QuestionItem {
    id: number;
    type: string | { value: string };
    question: string;
    question_translation?: string;
    options?: string[] | null;
    answer_key?: {
        index?: number;
        position?: string[];
        answer?: string[][];
        line?: number;
    };
    explanation?: string;
    explanation_translation?: string;
    position: number;
}

interface TermItem {
    id: number;
    term: string;
    meaning: string;
    definition: string;
    example: string;
}

interface LessonData {
    id: number;
    title: string;
    content: string;
    content_translation: string;
    code_example?: string;
    position: number;
    unit: {
        id: number;
        title: string;
        position: number;
        translation_level: 'full' | 'partial' | 'minimal';
    };
    terms: TermItem[];
    questions: QuestionItem[];
}

interface LessonShowProps {
    lesson: LessonData;
}

type LessonAnswer = number | string[];

function answerLines(answer: LessonAnswer | undefined): string[] {
    return Array.isArray(answer) ? answer : [];
}

export default function LessonShow({ lesson }: LessonShowProps) {
    // Stage state: 'material' | 'quiz' | 'result'
    const [stage, setStage] = useState<'material' | 'quiz' | 'result'>('material');

    // UI State
    const [showTranslation, setShowTranslation] = useState(true);
    const [exitModalOpen, setExitModalOpen] = useState(false);
    const [selectedTerm, setSelectedTerm] = useState<TermItem | null>(null);

    // Quiz State
    const [questionQueue, setQuestionQueue] = useState<QuestionItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<Record<number, LessonAnswer>>({});
    const [isReviewed, setIsReviewed] = useState(false);
    const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
    const [firstAttemptCorrect, setFirstAttemptCorrect] = useState(0);
    const [startTime] = useState<string>(new Date().toISOString());

    // Initialize question queue
    useEffect(() => {
        if (lesson.questions?.length > 0) {
            setQuestionQueue([...lesson.questions]);
        }
    }, [lesson.questions]);

    const currentQuestion = questionQueue[currentIndex];
    const totalOriginalQuestions = lesson.questions?.length || 1;
    const isRepeatQuestion = currentIndex >= totalOriginalQuestions;

    // Helper to get string question type
    const getQuestionType = (q?: QuestionItem): string => {
        if (!q) return '';
        if (typeof q.type === 'string') return q.type.toLowerCase();
        if (typeof q.type === 'object' && q.type?.value) return q.type.value.toLowerCase();
        return '';
    };

    const currentType = getQuestionType(currentQuestion);

    // Current Answer state for active question
    const currentAnswer = currentQuestion ? userAnswers[currentQuestion.id] : undefined;

    const setAnswer = (val: LessonAnswer) => {
        if (isReviewed || !currentQuestion) return;
        setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }));
    };

    // Keyboard shortcuts (1, 2, 3, 4) for Multiple Choice
    useEffect(() => {
        if (stage !== 'quiz' || isReviewed || currentType !== 'multiple_choice' || !currentQuestion?.options) return;

        const questionId = currentQuestion.id;
        const optionCount = currentQuestion.options.length;

        function handleKeyDown(e: KeyboardEvent) {
            const num = parseInt(e.key, 10);
            if (num >= 1 && num <= optionCount) {
                setUserAnswers((prev) => ({ ...prev, [questionId]: num - 1 }));
            }
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [stage, isReviewed, currentType, currentQuestion]);

    // Validation logic for active question
    const handleCheck = () => {
        if (!currentQuestion) return;

        let correct = false;
        const key = currentQuestion.answer_key;

        if (currentType === 'multiple_choice') {
            correct = currentAnswer === key?.index;
        } else if (currentType === 'arrange_code') {
            const expected = key?.position || [];
            correct = Array.isArray(currentAnswer) &&
                currentAnswer.length === expected.length &&
                currentAnswer.every((line, idx) => line === expected[idx]);
        } else if (currentType === 'fill_blank') {
            const expectedAnswers = key?.answer || [];
            // expectedAnswers is array of arrays: [["range"], ["print"]]
            correct = Array.isArray(currentAnswer) &&
                currentAnswer.length === expectedAnswers.length &&
                currentAnswer.every((ans, idx) => {
                    const acceptable = expectedAnswers[idx] || [];
                    return acceptable.some((v: string) => v.toLowerCase().trim() === String(ans || '').toLowerCase().trim());
                });
        } else if (currentType === 'find_bug') {
            correct = currentAnswer === key?.line;
        }

        setIsCurrentCorrect(correct);
        setIsReviewed(true);

        if (correct && !isRepeatQuestion) {
            setFirstAttemptCorrect((prev) => prev + 1);
        } else if (!correct) {
            // Re-queue the wrong question to be repeated at the end of the session
            setQuestionQueue((prev) => [...prev, currentQuestion]);
        }
    };

    // Next Question logic
    const handleNext = () => {
        setIsReviewed(false);
        if (currentIndex + 1 < questionQueue.length) {
            setCurrentIndex((prev) => prev + 1);
        } else {
            // Quiz completed!
            setStage('result');
        }
    };

    // Complete lesson and save to backend
    const handleFinish = () => {
        router.post(`/lessons/${lesson.id}/complete`, {
            total_questions: totalOriginalQuestions,
            correct_count: firstAttemptCorrect,
            started_at: startTime,
        });
    };

    return (
        <div className="min-h-screen bg-[#F8F7FD]">
            <Head title={`${lesson.title} - ChillCode`} />

            {/* Exit Confirmation Modal */}
            <Modal
                open={exitModalOpen}
                onClose={() => setExitModalOpen(false)}
                title="Keluar dari Pelajaran?"
                description="Kemajuan dalam sesi kuis ini belum disimpan."
                footer={
                    <div className="flex w-full gap-3">
                        <ChillButton
                            variant="secondary"
                            className="flex-1"
                            onClick={() => setExitModalOpen(false)}
                        >
                            Lanjut Belajar
                        </ChillButton>
                        <Link href="/learn" className="flex-1">
                            <ChillButton variant="danger" className="w-full">
                                Keluar
                            </ChillButton>
                        </Link>
                    </div>
                }
            >
                <div className="py-2 text-center">
                    <Mascot expression="think" size={60} className="mx-auto mb-2" />
                    <p className="text-sm font-semibold text-[#5B6180]">
                        Sedikit lagi selesai! Yakin ingin berhenti sekarang?
                    </p>
                </div>
            </Modal>

            {/* Key Term Sheet Modal */}
            <Modal
                open={!!selectedTerm}
                onClose={() => setSelectedTerm(null)}
                title={selectedTerm?.term || 'Istilah Teknis'}
                footer={
                    <ChillButton
                        variant="primary"
                        className="w-full"
                        onClick={() => setSelectedTerm(null)}
                    >
                        Mengerti
                    </ChillButton>
                }
            >
                {selectedTerm && (
                    <div className="space-y-3 py-2 text-left">
                        <div className="rounded-xl bg-[#F3EAFF] p-3 text-sm">
                            <span className="font-bold text-[#891BFA]">Arti: </span>
                            <span className="font-black text-[#111A3A]">{selectedTerm.meaning}</span>
                        </div>
                        <p className="text-sm leading-relaxed text-[#3F4562]">
                            {selectedTerm.definition}
                        </p>
                        {selectedTerm.example && (
                            <div className="rounded-xl bg-[#111A3A] p-3 text-xs font-mono text-[#E6E9F5]">
                                <code>{selectedTerm.example}</code>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Main Mobile Shell (max-w-[430px]) */}
            <div className="mx-auto flex min-h-screen max-w-[430px] flex-col bg-white shadow-xs">
                {/* ============================================================== */}
                {/* 1. TAHAP MATERI (MaterialStage)                                */}
                {/* ============================================================== */}
                {stage === 'material' && (
                    <div className="flex flex-1 flex-col">
                        {/* Header */}
                        <header className="flex h-14 items-center justify-between border-b border-[#ECEBF5] px-4">
                            <button
                                onClick={() => setExitModalOpen(true)}
                                className="flex h-10 w-10 items-center justify-center rounded-full text-[#5B6180] hover:bg-[#F3EAFF] hover:text-[#891BFA]"
                                aria-label="Tutup"
                            >
                                <X className="h-6 w-6 stroke-[2.5]" />
                            </button>

                            <div className="text-center">
                                <span className="text-[11px] font-black uppercase tracking-wider text-[#891BFA]">
                                    Unit {lesson.unit.position} · Pelajaran {lesson.position}
                                </span>
                            </div>

                            <div className="flex items-center gap-1 text-xs font-bold text-[#5B6180]">
                                <Clock className="h-3.5 w-3.5" />
                                <span>±2 mnt</span>
                            </div>
                        </header>

                        {/* Content */}
                        <main className="flex-1 space-y-5 px-5 py-6">
                            {/* Mascot Tip */}
                            <div className="flex items-start gap-3 rounded-2xl border-[1.5px] border-[#ECEBF5] bg-[#F8F7FD] p-4">
                                <Mascot expression="think" size={54} className="shrink-0" />
                                <div className="text-xs font-bold leading-relaxed text-[#3F4562]">
                                    <span className="font-black text-[#111A3A]">Kucing Ninja: </span>
                                    Fokus pada sintaks bahasa Inggris teknis. Ketuk kata berwarna ungu untuk melihat maknanya di kamus!
                                </div>
                            </div>

                            {/* Title & Translation Toggle */}
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h1 className="text-2xl font-black text-[#111A3A] leading-tight">
                                        {lesson.title}
                                    </h1>
                                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#891BFA]">
                                        <Sparkles className="h-3.5 w-3.5" />
                                        Materi Dasar Python
                                    </span>
                                </div>

                                <button
                                    onClick={() => setShowTranslation(!showTranslation)}
                                    className="flex shrink-0 items-center gap-1 rounded-full border border-[#D8B4FE] bg-[#F5EDFF] px-2.5 py-1 text-xs font-black text-[#891BFA]"
                                >
                                    <Languages className="h-3.5 w-3.5" />
                                    <span>{showTranslation ? 'Sembunyikan' : 'Terjemahan'}</span>
                                </button>
                            </div>

                            {/* English Content */}
                            <div className="rounded-2xl border border-[#ECEBF5] bg-white p-4 text-[15px] leading-relaxed text-[#111A3A]">
                                <p className="whitespace-pre-line font-medium">
                                    {lesson.content.replace(/# .*\n\n/, '')}
                                </p>
                            </div>

                            {/* Indonesian Translation with Purple Accent Line */}
                            {showTranslation && lesson.content_translation && (
                                <div className="border-l-4 border-[#891BFA] bg-[#FAF5FF] p-4 rounded-r-2xl text-[14px] leading-relaxed text-[#3F4562]">
                                    <span className="mb-1 block text-xs font-black text-[#891BFA] uppercase">
                                        Terjemahan Bahasa Indonesia:
                                    </span>
                                    <p className="whitespace-pre-line font-medium">
                                        {lesson.content_translation.replace(/# .*\n\n/, '')}
                                    </p>
                                </div>
                            )}

                            {/* Code Example Block */}
                            {lesson.code_example && (
                                <div>
                                    <span className="mb-2 block text-xs font-black uppercase tracking-wider text-[#5B6180]">
                                        Contoh Sintaks Python:
                                    </span>
                                    <CodeBlock>{lesson.code_example}</CodeBlock>
                                </div>
                            )}

                            {/* Key Terms Chips */}
                            {lesson.terms?.length > 0 && (
                                <div>
                                    <span className="mb-2 flex items-center gap-1 text-xs font-black uppercase tracking-wider text-[#5B6180]">
                                        <BookOpen className="h-3.5 w-3.5 text-[#891BFA]" />
                                        Istilah Kunci:
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {lesson.terms.map((t) => (
                                            <button
                                                key={t.id}
                                                onClick={() => setSelectedTerm(t)}
                                                className="rounded-full border border-[#D8B4FE] bg-[#F3EAFF] px-3 py-1 text-xs font-black text-[#891BFA] hover:bg-[#891BFA] hover:text-white transition-colors"
                                            >
                                                {t.term} 📖
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </main>

                        {/* Bottom CTA to start Quiz */}
                        <div className="sticky bottom-0 border-t border-[#ECEBF5] bg-white p-4">
                            <ChillButton
                                variant="primary"
                                className="w-full text-base font-black shadow-[0_4px_0_#6A0FD0]"
                                onClick={() => setStage('quiz')}
                            >
                                <span>Mulai Latihan</span>
                                <ArrowRight className="h-5 w-5" />
                            </ChillButton>
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* 2. TAHAP SOAL KUIS (QuizStage)                                 */}
                {/* ============================================================== */}
                {stage === 'quiz' && currentQuestion && (
                    <div className="flex flex-1 flex-col">
                        {/* Header */}
                        <header className="flex h-14 items-center gap-3 border-b border-[#ECEBF5] px-4">
                            <button
                                onClick={() => setExitModalOpen(true)}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#5B6180] hover:bg-[#F3EAFF]"
                                aria-label="Tutup kuis"
                            >
                                <X className="h-6 w-6 stroke-[2.5]" />
                            </button>

                            {/* Progress bar across question count */}
                            <div className="flex-1">
                                <ProgressBar
                                    value={currentIndex + 1}
                                    max={questionQueue.length}
                                    className="h-3"
                                    barClassName="bg-[#891BFA]"
                                />
                            </div>

                            <span className="shrink-0 text-xs font-black tabular-nums text-[#5B6180]">
                                {currentIndex + 1}/{questionQueue.length}
                            </span>
                        </header>

                        {/* Question Canvas */}
                        <main className="flex-1 space-y-5 px-5 py-6">
                            {/* Badges */}
                            <div className="flex items-center gap-2">
                                <span className="rounded-full bg-[#F3EAFF] px-3 py-0.5 text-xs font-black uppercase text-[#891BFA]">
                                    {currentType === 'multiple_choice' && 'Pilihan Ganda'}
                                    {currentType === 'arrange_code' && 'Susun Baris Kode'}
                                    {currentType === 'fill_blank' && 'Isi Bagian Rumpang'}
                                    {currentType === 'find_bug' && 'Temukan Bug'}
                                </span>

                                {isRepeatQuestion && (
                                    <span className="flex items-center gap-1 rounded-full bg-[#FFF0F0] px-2.5 py-0.5 text-xs font-black text-[#C62828]">
                                        <RotateCcw className="h-3 w-3" />
                                        Soal Ulangan
                                    </span>
                                )}
                            </div>

                            {/* Question Title & Translation */}
                            <div>
                                <h2 className="text-lg font-black text-[#111A3A] leading-snug">
                                    {currentQuestion.question}
                                </h2>
                                {currentQuestion.question_translation && (
                                    <p className="mt-1 text-xs font-bold text-[#5B6180]">
                                        Artinya: {currentQuestion.question_translation}
                                    </p>
                                )}
                            </div>

                            {/* Exercise Type 1: Multiple Choice */}
                            {currentType === 'multiple_choice' && currentQuestion.options && (
                                <div className="space-y-3 pt-2">
                                    {currentQuestion.options.map((opt, idx) => {
                                        const isSelected = currentAnswer === idx;

                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => setAnswer(idx)}
                                                disabled={isReviewed}
                                                className={cn(
                                                    'relative flex w-full items-center justify-between rounded-2xl border-2 p-4 text-left transition-all active:translate-y-0.5 min-h-[56px]',
                                                    isSelected
                                                        ? 'border-[#891BFA] bg-[#F5EDFF] shadow-[0_3px_0_#6A0FD0]'
                                                        : 'border-[#ECEBF5] bg-white hover:border-[#D8B4FE] shadow-xs',
                                                )}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#ECEBF5] text-xs font-black text-[#111A3A]">
                                                        {idx + 1}
                                                    </span>
                                                    <span className="text-[15px] font-bold text-[#111A3A]">
                                                        {opt}
                                                    </span>
                                                </div>

                                                <div
                                                    className={cn(
                                                        'h-5 w-5 rounded-full border-2 flex items-center justify-center',
                                                        isSelected ? 'border-[#891BFA] bg-[#891BFA]' : 'border-[#D1D5DB]',
                                                    )}
                                                >
                                                    {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Exercise Type 2: Arrange Code */}
                            {currentType === 'arrange_code' && currentQuestion.options && (
                                <div className="space-y-4 pt-2">
                                    {/* Code Editor Slots */}
                                    <div className="rounded-2xl border-2 border-[#2C3666] bg-[#111A3A] p-4">
                                        <div className="mb-2 text-xs font-mono text-[#9AA3C7] italic">
                                            # Susun baris kode di sini (ketuk untuk mengembalikan)
                                        </div>
                                        <div className="min-h-[90px] space-y-2">
                                            {answerLines(currentAnswer).map((line: string, idx: number) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        if (isReviewed) return;
                                                        setAnswer(answerLines(currentAnswer).filter((_, index) => index !== idx));
                                                    }}
                                                    className="w-full text-left rounded-xl bg-[#1B2550] border border-[#2C3666] px-3 py-2 text-sm font-mono text-[#E6E9F5] shadow-xs active:scale-[0.98]"
                                                >
                                                    {line}
                                                </button>
                                            ))}
                                            {answerLines(currentAnswer).length === 0 && (
                                                <div className="flex h-16 items-center justify-center rounded-xl border border-dashed border-[#2C3666] text-xs font-mono text-[#9AA3C7]">
                                                    Ketuk balok di bawah untuk menambahkan
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Bank of Code Blocks */}
                                    <div>
                                        <span className="mb-2 block text-xs font-black uppercase text-[#5B6180]">
                                            Balok Kode Tersedia:
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            {currentQuestion.options.map((line, idx) => {
                                                const isUsed = answerLines(currentAnswer).includes(line);

                                                return (
                                                    <button
                                                        key={idx}
                                                        disabled={isUsed || isReviewed}
                                                        onClick={() => {
                                                            const arr = answerLines(currentAnswer);
                                                            setAnswer([...arr, line]);
                                                        }}
                                                        className={cn(
                                                            'rounded-xl border-2 px-3 py-2 text-sm font-mono transition-all',
                                                            isUsed
                                                                ? 'border-[#E2E8F0] bg-[#F1F5F9] text-[#94A3B8] opacity-50 cursor-not-allowed'
                                                                : 'border-[#ECEBF5] bg-white text-[#111A3A] shadow-[0_3px_0_#ECEBF5] active:translate-y-1',
                                                        )}
                                                    >
                                                        {line}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Exercise Type 3: Fill in the Blank */}
                            {currentType === 'fill_blank' && (
                                <div className="space-y-4 pt-2">
                                    <div className="rounded-2xl border-2 border-[#2C3666] bg-[#111A3A] p-4 font-mono text-[#E6E9F5]">
                                        <div className="mb-3 text-xs text-[#9AA3C7] italic"># Lengkapi bagian rumpang:</div>
                                        <div className="flex flex-col gap-2">
                                            {(currentQuestion.answer_key?.answer || []).map((_, idx) => (
                                                <div key={idx} className="flex items-center gap-2">
                                                    <span className="text-xs text-[#9AA3C7]">Kosong {idx + 1}:</span>
                                                    <input
                                                        type="text"
                                                        value={answerLines(currentAnswer)[idx] || ''}
                                                        disabled={isReviewed}
                                                        onChange={(e) => {
                                                            const arr = [...answerLines(currentAnswer)];
                                                            arr[idx] = e.target.value;
                                                            setAnswer(arr);
                                                        }}
                                                        placeholder="Ketik kode di sini..."
                                                        className="rounded-lg border border-[#2C3666] bg-[#1B2550] px-3 py-1.5 font-mono text-sm text-[#7CC4FF] focus:border-[#891BFA] focus:outline-none"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Exercise Type 4: Find Bug */}
                            {currentType === 'find_bug' && currentQuestion.options && (
                                <div className="space-y-3 pt-2">
                                    <div className="rounded-2xl border-2 border-[#2C3666] bg-[#111A3A] p-4">
                                        <div className="mb-3 text-xs font-mono text-[#9AA3C7] italic">
                                            # Ketuk baris yang memiliki kesalahan sintaks (bug):
                                        </div>
                                        <div className="space-y-2">
                                            {currentQuestion.options.map((line, idx) => {
                                                const lineNum = idx + 1;
                                                const isSelected = currentAnswer === lineNum;

                                                return (
                                                    <button
                                                        key={idx}
                                                        onClick={() => setAnswer(lineNum)}
                                                        disabled={isReviewed}
                                                        className={cn(
                                                            'flex w-full items-center justify-between rounded-xl px-3 py-2.5 font-mono text-sm transition-all text-left',
                                                            isSelected
                                                                ? 'border-2 border-[#C62828] bg-[#C62828]/20 text-[#FFF0F0] shadow-xs'
                                                                : 'border border-[#2C3666] bg-[#1B2550] text-[#E6E9F5] hover:border-[#891BFA]',
                                                        )}
                                                    >
                                                        <span className="flex items-center gap-2">
                                                            <span className="text-[#9AA3C7] select-none text-xs">{lineNum}</span>
                                                            <code>{line}</code>
                                                        </span>
                                                        {isSelected && <Bug className="h-4 w-4 text-[#FF4D4D]" />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </main>

                        {/* Bottom Feedback Panel (Duolingo-style) */}
                        <div
                            className={cn(
                                'sticky bottom-0 border-t p-4 transition-colors',
                                !isReviewed && 'border-[#ECEBF5] bg-white',
                                isReviewed && isCurrentCorrect && 'border-[#1F7A0A]/30 bg-[#E9FBD8]',
                                isReviewed && !isCurrentCorrect && 'border-[#C62828]/30 bg-[#FFF0F0]',
                            )}
                        >
                            {/* Feedback Message */}
                            {isReviewed && (
                                <div className="mb-3 flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                                    {isCurrentCorrect ? (
                                        <CheckCircle2 className="h-7 w-7 shrink-0 text-[#1F7A0A]" />
                                    ) : (
                                        <XCircle className="h-7 w-7 shrink-0 text-[#C62828]" />
                                    )}
                                    <div className="text-left">
                                        <h3
                                            className={cn(
                                                'text-lg font-black',
                                                isCurrentCorrect ? 'text-[#1F7A0A]' : 'text-[#C62828]',
                                            )}
                                        >
                                            {isCurrentCorrect ? 'Benar!' : 'Belum tepat'}
                                        </h3>
                                        <p className="mt-0.5 text-xs font-semibold text-[#111A3A]">
                                            {currentQuestion.explanation_translation || currentQuestion.explanation}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Action Button */}
                            {!isReviewed ? (
                                <button
                                    onClick={handleCheck}
                                    disabled={currentAnswer === undefined || currentAnswer === null}
                                    className="relative w-full rounded-[18px] bg-[#891BFA] text-white font-black text-[16px] h-[52px] shadow-[0_4px_0_#6A0FD0] disabled:bg-[#E7E5F0] disabled:text-[#5B6180] disabled:shadow-none disabled:cursor-not-allowed hover:bg-[#7C12F0] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 transition-all"
                                >
                                    Periksa Jawaban
                                </button>
                            ) : (
                                <button
                                    onClick={handleNext}
                                    className={cn(
                                        'relative w-full rounded-[18px] text-white font-black text-[16px] h-[52px] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 transition-all',
                                        isCurrentCorrect
                                            ? 'bg-[#1F7A0A] shadow-[0_4px_0_#17600A] hover:bg-[#1F7A0A]/90'
                                            : 'bg-[#C62828] shadow-[0_4px_0_#8F1C1C] hover:bg-[#C62828]/90',
                                    )}
                                >
                                    {isCurrentCorrect ? 'Lanjut' : 'Mengerti'}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* ============================================================== */}
                {/* 3. LAYAR HASIL (ResultStage)                                   */}
                {/* ============================================================== */}
                {stage === 'result' && (
                    <div className="flex flex-1 flex-col justify-between p-6 text-center">
                        <div className="space-y-6 pt-8">
                            <Mascot expression="happy" size={88} className="mx-auto animate-bounce" />

                            <div>
                                <h1 className="text-3xl font-black text-[#111A3A]">
                                    Pelajaran Selesai!
                                </h1>
                                <p className="mt-1 text-sm font-bold text-[#5B6180]">
                                    Kerja bagus! Kamu telah menyelesaikan pelajaran ini.
                                </p>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-3 pt-4">
                                <div className="rounded-2xl border-2 border-[#ECEBF5] bg-white p-4 shadow-xs">
                                    <div className="flex items-center justify-center text-[#FFC800]">
                                        <Sparkles className="h-6 w-6" />
                                    </div>
                                    <span className="mt-2 block text-2xl font-black text-[#891BFA]">
                                        +{firstAttemptCorrect * 10} XP
                                    </span>
                                    <span className="text-xs font-bold text-[#5B6180]">XP Diperoleh</span>
                                </div>

                                <div className="rounded-2xl border-2 border-[#ECEBF5] bg-white p-4 shadow-xs">
                                    <div className="flex items-center justify-center text-[#1F7A0A]">
                                        <Trophy className="h-6 w-6" />
                                    </div>
                                    <span className="mt-2 block text-2xl font-black text-[#111A3A]">
                                        {Math.round((firstAttemptCorrect / totalOriginalQuestions) * 100)}%
                                    </span>
                                    <span className="text-xs font-bold text-[#5B6180]">Akurasi</span>
                                </div>
                            </div>

                            {/* Streak Celebrations */}
                            <div className="flex items-center justify-center gap-2 rounded-2xl bg-[#FFF6E9] p-4 text-sm font-black text-[#C2410C]">
                                <span className="text-xl">🔥</span>
                                <span>Streak Berlanjut! Pertahankan ritme belajar santaimu.</span>
                            </div>
                        </div>

                        {/* Finish Action */}
                        <div className="pt-8">
                            <ChillButton
                                variant="primary"
                                className="w-full text-base font-black shadow-[0_4px_0_#6A0FD0]"
                                onClick={handleFinish}
                            >
                                Kembali ke Peta Belajar
                            </ChillButton>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

