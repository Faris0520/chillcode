import { ChillCard } from '@/components/ChillCard';
import { Pill } from '@/components/Pill';
import { ProgressBar } from '@/components/ProgressBar';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type LearnLesson, type LearnUnit } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, ChevronRight, Languages, Lock, PlayCircle } from 'lucide-react';

interface LearnMapProps {
    units: LearnUnit[];
}

const statusLabels: Record<LearnLesson['status'], string> = {
    locked: 'Terkunci',
    unlocked: 'Terbuka',
    passed: 'Lulus',
};

const translationLabels: Record<NonNullable<LearnUnit['translation_level']>, string> = {
    full: 'Terjemahan penuh',
    partial: 'Terjemahan sebagian',
    minimal: 'Terjemahan minimal',
};

export default function Map({ units }: LearnMapProps) {
    return (
        <>
            <Head title="Peta Belajar" />

            <div className="space-y-4">
                {units.map((unit) => (
                    <ChillCard key={unit.id} className="space-y-4 p-4 sm:p-5">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-brand text-xs font-extrabold tracking-wider uppercase">Unit {unit.position}</span>
                                {unit.translation_level && (
                                    <span className="bg-brand-soft text-brand inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                                        <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                        <span>{translationLabels[unit.translation_level]}</span>
                                    </span>
                                )}
                            </div>

                            <h2 className="text-ink text-xl leading-snug font-black">{unit.title}</h2>

                            {unit.description && <p className="text-body text-sm leading-relaxed">{unit.description}</p>}
                        </div>

                        {unit.lesson_count > 0 && (
                            <div className="space-y-1.5">
                                <div className="text-muted flex items-center justify-between text-xs font-extrabold">
                                    <span>Progres Unit</span>
                                    <span>
                                        {unit.passed_count}/{unit.lesson_count} lulus
                                    </span>
                                </div>
                                <ProgressBar value={unit.passed_count} max={unit.lesson_count} />
                            </div>
                        )}

                        {unit.lessons.length === 0 ? (
                            <p className="bg-snow text-muted rounded-xl px-3 py-3 text-center text-xs font-bold">Belum ada materi pada unit ini.</p>
                        ) : (
                            <ul className="space-y-2.5">
                                {unit.lessons.map((lesson) => {
                                    const isLocked = lesson.status === 'locked';
                                    const isPassed = lesson.status === 'passed';

                                    const itemContent = (
                                        <>
                                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                                <span
                                                    className={cn(
                                                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-black',
                                                        isPassed && 'border-forest/30 bg-forest-soft text-forest',
                                                        lesson.status === 'unlocked' && 'border-brand-light bg-brand-soft text-brand',
                                                        isLocked && 'border-line-strong bg-line text-muted',
                                                    )}
                                                    aria-hidden="true"
                                                >
                                                    {isLocked ? (
                                                        <Lock className="h-4 w-4" />
                                                    ) : isPassed ? (
                                                        <CheckCircle2 className="h-4 w-4" />
                                                    ) : (
                                                        <PlayCircle className="h-4 w-4" />
                                                    )}
                                                </span>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-muted text-[11px] font-extrabold tracking-wider uppercase">
                                                        Pelajaran {lesson.position}
                                                    </p>
                                                    <p className={cn('text-sm font-extrabold break-words', isLocked ? 'text-muted' : 'text-ink')}>
                                                        {lesson.title}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <Pill status={lesson.status}>{statusLabels[lesson.status]}</Pill>
                                                {!isLocked && <ChevronRight className="text-muted h-4 w-4" aria-hidden="true" />}
                                            </div>
                                        </>
                                    );

                                    if (isLocked) {
                                        return (
                                            <li key={lesson.id}>
                                                <div
                                                    aria-disabled="true"
                                                    className="border-line bg-snow/70 flex items-center justify-between gap-2 rounded-xl border px-3 py-3 opacity-75"
                                                >
                                                    {itemContent}
                                                </div>
                                            </li>
                                        );
                                    }

                                    return (
                                        <li key={lesson.id}>
                                            <Link
                                                href={route('lessons.show', lesson.id)}
                                                className={cn(
                                                    'flex items-center justify-between gap-2 rounded-xl border px-3 py-3 transition-colors',
                                                    isPassed
                                                        ? 'border-forest/30 hover:bg-forest-soft/30 bg-white'
                                                        : 'border-brand-light bg-brand-soft/25 hover:bg-brand-soft/50',
                                                )}
                                            >
                                                {itemContent}
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </ChillCard>
                ))}
            </div>
        </>
    );
}

Map.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
