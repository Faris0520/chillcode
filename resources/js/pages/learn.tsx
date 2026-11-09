import { Mascot } from '@/components/Mascot';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Check, Languages, Lock, Star, Trophy } from 'lucide-react';
import { useState } from 'react';

interface LessonItem {
    id: number;
    unit_id: number;
    title: string;
    position: number;
    status: 'locked' | 'open' | 'passed';
    best_score?: number | null;
    accuracy?: number | null;
}

interface UnitItem {
    id: number;
    title: string;
    description: string;
    position: number;
    translation_level: 'full' | 'partial' | 'minimal';
    lessons: LessonItem[];
}

interface LearnPageProps {
    units: UnitItem[];
    activeLesson: {
        id: number;
        title: string;
    } | null;
    dailyProgress: {
        completed: number;
        goal: number;
    };
    levelProgress: {
        level: number;
        currentXp: number;
        targetXp: number;
    };
}

export default function Learn({ units, activeLesson, dailyProgress, levelProgress }: LearnPageProps) {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;
    const [selectedLesson, setSelectedLesson] = useState<LessonItem | null>(null);

    // Progress values matching Figma
    const dailyCompleted = dailyProgress?.completed ?? 1;
    const dailyGoal = dailyProgress?.goal ?? 2;
    const dailyPct = dailyGoal > 0 ? Math.min(100, Math.round((dailyCompleted / dailyGoal) * 100)) : 50;

    const currentLevel = levelProgress?.level ?? user?.level ?? 3;
    const currentXp = levelProgress?.currentXp ?? 45;
    const targetXp = levelProgress?.targetXp ?? 100;
    const levelPct = targetXp > 0 ? Math.min(100, Math.round((currentXp / targetXp) * 100)) : 45;

    // Display Name
    const displayName = user?.name ? user.name.split(' ')[0] : 'Rani';

    return (
        <>
            <Head title="Belajar Python - ChillCode" />

            <div className="space-y-4">
                {/* 1. Summary Card - 100% Identical to Figma */}
                <section className="rounded-[26px] border-[1.5px] border-[#ECEBF5] bg-white p-5 shadow-[0_2px_8px_rgba(17,26,58,0.03)]">
                    {/* Greeting & Mascot */}
                    <div className="flex items-center gap-4">
                        <div className="shrink-0">
                            <Mascot size={78} className="h-auto" />
                        </div>
                        <div className="flex-1">
                            <p className="text-[14px] font-bold text-[#5B6180]">Hai, {displayName}!</p>
                            <h2 className="text-[22px] font-black text-[#111A3A] leading-tight tracking-tight mt-0.5">
                                Santai 5 menit, yuk lanjut.
                            </h2>
                        </div>
                    </div>

                    {/* Progress Metrics Grid - 2 columns, non-wrapping labels */}
                    <div className="mt-5 grid grid-cols-2 gap-3.5">
                        {/* Target Harian */}
                        <div>
                            <div className="mb-1.5 flex items-center justify-between text-[13px] font-black text-[#111A3A]">
                                <span className="flex items-center gap-1.5 whitespace-nowrap">
                                    <svg viewBox="0 0 20 20" className="h-4 w-4 fill-none stroke-[#C2410C] stroke-2 shrink-0">
                                        <circle cx="10" cy="10" r="7" />
                                        <circle cx="10" cy="10" r="4" />
                                        <circle cx="10" cy="10" r="1.5" fill="#C2410C" />
                                    </svg>
                                    <span className="text-[13px] font-black text-[#111A3A]">Target harian</span>
                                </span>
                                <span className="text-[12px] font-bold text-[#64748B] whitespace-nowrap ml-1">
                                    {dailyCompleted}/{dailyGoal} pelajaran
                                </span>
                            </div>
                            <div className="h-[13px] w-full overflow-hidden rounded-full bg-[#E8EDF5]">
                                <div
                                    className="h-full rounded-full bg-[#FF9600] transition-all duration-500"
                                    style={{ width: `${dailyPct}%` }}
                                />
                            </div>
                        </div>

                        {/* Level Progress */}
                        <div>
                            <div className="mb-1.5 flex items-center justify-between text-[13px] font-black text-[#111A3A]">
                                <span className="flex items-center gap-1.5 whitespace-nowrap">
                                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] bg-[#0F172A] text-[10px] font-black text-white">
                                        {currentLevel}
                                    </span>
                                    <span className="text-[13px] font-black text-[#111A3A]">Level {currentLevel}</span>
                                </span>
                                <span className="text-[12px] font-bold text-[#64748B] whitespace-nowrap ml-1">
                                    {currentXp}/{targetXp} XP
                                </span>
                            </div>
                            <div className="h-[13px] w-full overflow-hidden rounded-full bg-[#E8EDF5]">
                                <div
                                    className="h-full rounded-full bg-[#FFC800] transition-all duration-500"
                                    style={{ width: `${levelPct}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Action Button 3D */}
                    <div className="mt-5">
                        <Link href={activeLesson ? `/lessons/${activeLesson.id}` : '#'}>
                            <button className="relative w-full rounded-[20px] bg-[#891BFA] text-white font-black text-[16px] h-[54px] shadow-[0_4px_0_#6A0FD0] hover:bg-[#7C12F0] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 transition-all">
                                <span>Lanjutkan: {activeLesson?.title ?? 'if and else'}</span>
                                <ArrowRight className="h-5 w-5 stroke-[2.5]" />
                            </button>
                        </Link>
                    </div>
                </section>

                {/* 2. Unit 1 Banner - Pixel Perfect to Figma */}
                {units.map((unit) => {
                    const lessonCount = unit.lessons.length > 0 ? unit.lessons.length : 3;

                    return (
                        <div key={unit.id} className="space-y-4">
                            <section className="rounded-[26px] bg-[#891BFA] p-6 text-white shadow-sm mt-5">
                                <span className="text-[11px] font-black uppercase tracking-wider text-white/85">
                                    UNIT {unit.position} · {lessonCount} PELAJARAN
                                </span>
                                <h3 className="mt-1 text-[25px] font-black text-white leading-tight">
                                    {unit.title}
                                </h3>
                                <p className="mt-1 text-[14px] font-semibold text-white/90 leading-snug">
                                    {unit.description}
                                </p>

                                {/* Translation Badge */}
                                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#6A0FD0]/80 px-3.5 py-1.5 text-[11px] font-black text-white backdrop-blur-xs">
                                    <Languages className="h-3.5 w-3.5" />
                                    <span>
                                        {unit.translation_level === 'full' && 'Terjemahan penuh'}
                                        {unit.translation_level === 'partial' && 'Terjemahan sebagian'}
                                        {unit.translation_level === 'minimal' && 'Terjemahan minimal'}
                                    </span>
                                </div>
                            </section>

                            {/* 3. Zig-Zag Lesson Path */}
                            <div className="relative flex flex-col items-center py-6">
                                {unit.lessons.map((lesson, idx) => {
                                    // Zig-zag offset pattern: center (0), left (-44px), right (+44px)
                                    const offsets = [0, -44, 44, 0, -44, 44];
                                    const offsetX = offsets[idx % offsets.length];
                                    const isSelected = selectedLesson?.id === lesson.id;
                                    const isActiveOpen = lesson.status === 'open';

                                    return (
                                        <div
                                            key={lesson.id}
                                            className="relative my-4 flex flex-col items-center"
                                            style={{ transform: `translateX(${offsetX}px)` }}
                                        >
                                            {/* Floating 'MULAI' Bubble */}
                                            {isActiveOpen && (
                                                <div className="animate-bounce absolute -top-9 z-10 rounded-full bg-[#891BFA] px-3.5 py-1 text-[11px] font-black text-white shadow-md">
                                                    MULAI
                                                    <div className="absolute left-1/2 -bottom-1 -translate-x-1/2 border-4 border-transparent border-t-[#891BFA]" />
                                                </div>
                                            )}

                                            {/* 3D Lesson Stop Node */}
                                            <button
                                                onClick={() => {
                                                    if (lesson.status !== 'locked') {
                                                        setSelectedLesson(isSelected ? null : lesson);
                                                    }
                                                }}
                                                disabled={lesson.status === 'locked'}
                                                className={cn(
                                                    'relative flex h-[64px] w-[64px] items-center justify-center rounded-full transition-transform active:translate-y-1',
                                                    lesson.status === 'passed' && 'bg-[#891BFA] text-white shadow-[0_5px_0_#6A0FD0] hover:bg-[#7C12F0]',
                                                    lesson.status === 'open' && 'bg-[#891BFA] text-white shadow-[0_5px_0_#6A0FD0] ring-4 ring-[#891BFA]/20',
                                                    lesson.status === 'locked' && 'bg-[#E7E5F0] text-[#5B6180] shadow-[0_5px_0_#D3D0E0] cursor-not-allowed',
                                                )}
                                                aria-label={`Pelajaran: ${lesson.title} (${lesson.status})`}
                                            >
                                                {lesson.status === 'passed' && (
                                                    <Check className="h-7 w-7 stroke-[3.5]" />
                                                )}
                                                {lesson.status === 'open' && (
                                                    <Star className="h-7 w-7 fill-white stroke-none" />
                                                )}
                                                {lesson.status === 'locked' && (
                                                    <Lock className="h-6 w-6 stroke-[2.5]" />
                                                )}
                                            </button>

                                            {/* Popover Card */}
                                            {isSelected && (
                                                <div className="absolute top-20 z-20 w-64 rounded-2xl border-2 border-line bg-white p-4 text-center shadow-lg animate-in fade-in zoom-in-95">
                                                    <span className="text-xs font-extrabold text-[#5B6180]">
                                                        Pelajaran {lesson.position}
                                                    </span>
                                                    <h4 className="mt-1 text-base font-black text-[#111A3A]">
                                                        {lesson.title}
                                                    </h4>
                                                    {lesson.accuracy != null && (
                                                        <p className="mt-1 text-xs font-bold text-[#1F7A0A]">
                                                            Akurasi: {lesson.accuracy}%
                                                        </p>
                                                    )}
                                                    <div className="mt-3">
                                                        <Link href={`/lessons/${lesson.id}`} className="w-full">
                                                            <button className="w-full rounded-xl bg-[#891BFA] py-2.5 text-sm font-black text-white shadow-[0_3px_0_#6A0FD0] hover:bg-[#7C12F0] active:translate-y-1 active:shadow-none">
                                                                {lesson.status === 'passed' ? 'Ulangi' : 'Mulai'}
                                                            </button>
                                                        </Link>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                {/* Trophy at Unit End */}
                                <div className="mt-5 flex flex-col items-center">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-line bg-white text-[#5B6180] shadow-xs">
                                        <Trophy className="h-7 w-7 stroke-[2]" />
                                    </div>
                                    <span className="mt-1.5 text-xs font-extrabold text-[#5B6180]">Akhir Unit</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
}

Learn.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
