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
            <Head title="Peta Belajar - ChillCode" />

            <div className="space-y-4">
                {units.map((unit) => (
                    <ChillCard key={unit.id} className="space-y-4 p-4 sm:p-5">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                                    Unit {unit.position}
                                </span>
                                {unit.translation_level && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-bold text-brand">
                                        <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                        <span>{translationLabels[unit.translation_level]}</span>
                                    </span>
                                )}
                            </div>

                            <h2 className="text-xl font-black leading-snug text-ink">{unit.title}</h2>

                            {unit.description && (
                                <p className="text-sm leading-relaxed text-body">{unit.description}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-xs font-extrabold text-muted">
                                <span>Progres Unit</span>
                                <span>
                                    {unit.passed_count}/{unit.lesson_count} lulus
                                </span>
                            </div>
                            <ProgressBar value={unit.passed_count} max={unit.lesson_count} />
                        </div>

                        {unit.lessons.length === 0 ? (
                            <p className="rounded-xl bg-snow px-3 py-3 text-center text-xs font-bold text-muted">
                                Belum ada materi pada unit ini.
                            </p>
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
                                                        isPassed &&
                                                            'border-forest/30 bg-forest-soft text-forest',
                                                        lesson.status === 'unlocked' &&
                                                            'border-brand-light bg-brand-soft text-brand',
                                                        isLocked &&
                                                            'border-line-strong bg-line text-muted',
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
                                                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-muted">
                                                        Pelajaran {lesson.position}
                                                    </p>
                                                    <p
                                                        className={cn(
                                                            'truncate text-sm font-extrabold',
                                                            isLocked ? 'text-muted' : 'text-ink',
                                                        )}
                                                    >
                                                        {lesson.title}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 items-center gap-1.5">
                                                <Pill status={lesson.status}>
                                                    {statusLabels[lesson.status]}
                                                </Pill>
                                                {!isLocked && (
                                                    <ChevronRight
                                                        className="h-4 w-4 text-muted"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                        </>
                                    );

                                    if (isLocked) {
                                        return (
                                            <li key={lesson.id}>
                                                <div
                                                    aria-disabled="true"
                                                    className="flex items-center justify-between gap-2 rounded-xl border border-line bg-snow/70 px-3 py-3 opacity-75"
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
                                                        ? 'border-forest/30 bg-white hover:bg-forest-soft/30'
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
