import { BadgeGrid } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { ProgressBar } from '@/components/ProgressBar';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type DashboardProps, type UnitProgressItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ChevronRight, Flame, Lock, Zap } from 'lucide-react';
import { type ReactNode } from 'react';

const translationLabels: Record<UnitProgressItem['translation_level'], string> = {
    full: 'Terjemahan penuh',
    partial: 'Sebagian',
    minimal: 'Minimal',
};

const unitPalettes = [
    {
        badge: 'bg-brand text-white shadow-[0_3px_0_var(--color-brand-dark)]',
        passedBar: 'bg-brand',
        unlockedBar: 'bg-brand-soft border border-brand-light',
    },
    {
        badge: 'bg-[#2B6FEA] text-white shadow-[0_3px_0_#1D4FB8]',
        passedBar: 'bg-[#2B6FEA]',
        unlockedBar: 'bg-[#E5EEFF] border border-[#93B8FF]',
    },
    {
        badge: 'bg-[#DB2777] text-white shadow-[0_3px_0_#A8175A]',
        passedBar: 'bg-[#DB2777]',
        unlockedBar: 'bg-[#FCE7F3] border border-[#F9A8D4]',
    },
    {
        badge: 'bg-[#C2410C] text-white shadow-[0_3px_0_#9A330A]',
        passedBar: 'bg-[#C2410C]',
        unlockedBar: 'bg-[#FFEDD5] border border-[#FDBA74]',
    },
] as const;

const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

function dayLabel(isoDate: string, isToday: boolean): string {
    if (isToday) {
        return 'Kini';
    }

    const parts = isoDate.split('-').map(Number);

    if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
        return isoDate.slice(5);
    }

    const utcDate = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));

    return dayNames[utcDate.getUTCDay()] ?? isoDate.slice(5);
}

function DailyGoalRing({ completed, goal }: { completed: number; goal: number }) {
    const safeGoal = Math.max(goal, 1);
    const ratio = Math.min(1, completed / safeGoal);
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - ratio);

    return (
        <div
            className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center"
            role="img"
            aria-label={`Target hari ini ${completed} dari ${safeGoal} pelajaran`}
        >
            <svg viewBox="0 0 72 72" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="36" cy="36" r={radius} fill="none" stroke="#E8EDF5" strokeWidth="7" />
                <circle
                    cx="36"
                    cy="36"
                    r={radius}
                    fill="none"
                    stroke="#FF9600"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                />
            </svg>
            <div className="absolute inset-0 flex items-baseline justify-center tabular-nums">
                <span className="text-ink mt-[22px] text-xl leading-none font-black">{completed}</span>
                <span className="text-muted text-xs leading-none font-bold">/{safeGoal}</span>
            </div>
        </div>
    );
}

export default function Dashboard({ progress, xp, streak, terms, badges, history }: DashboardProps) {
    const todayEntry = history[history.length - 1];
    const todayLessons = todayEntry?.lessons_passed ?? 0;
    const remainingToday = Math.max(0, streak.daily_goal - todayLessons);

    const weeklyXp = history.reduce((sum, item) => sum + item.xp, 0);
    const activeDays = history.filter((item) => item.activity > 0 || item.xp > 0).length;
    const avgXp = history.length > 0 ? Math.round(weeklyXp / history.length) : 0;

    const useXpScale = history.some((item) => item.xp > 0);
    const maxBarValue = Math.max(
        1,
        ...history.map((item) => (useXpScale ? item.xp : item.activity)),
    );

    const remainingLessons = Math.max(0, progress.total - progress.passed);
    const masteredPct = terms.total > 0 ? Math.round((terms.mastered / terms.total) * 100) : 0;
    const leitnerBoxes = [1, 2, 3, 4, 5] as const;

    return (
        <>
            <Head title="Dashboard - ChillCode" />

            <div className="space-y-6">
                <header>
                    <h1 className="text-ink text-2xl leading-tight font-black tracking-tight">Dashboard</h1>
                    <p className="text-body mt-1 text-sm font-medium tabular-nums">
                        Minggu ini <span className="text-ink font-black">{weeklyXp} XP</span> dari{' '}
                        <span className="text-ink font-black">{activeDays}</span> hari aktif.
                    </p>
                </header>

                <ChillCard className="space-y-5 rounded-[24px] border-[1.5px] p-5 shadow-[0_2px_8px_rgba(17,26,58,0.03)]">
                    <div className="flex items-center gap-4">
                        <DailyGoalRing completed={todayLessons} goal={streak.daily_goal} />
                        <div className="min-w-0 flex-1">
                            <p className="text-muted text-xs font-extrabold">Target hari ini</p>
                            <p className="text-ink mt-0.5 text-lg leading-snug font-black tabular-nums">
                                {streak.goal_reached_today || remainingToday === 0
                                    ? 'Target tercapai'
                                    : `${remainingToday} pelajaran lagi`}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-extrabold tabular-nums">
                                <span className="inline-flex items-center gap-1 text-[#C2410C]">
                                    <Flame className="h-4 w-4 shrink-0 fill-[#FF9600] text-[#FF9600]" aria-hidden="true" />
                                    {streak.effective} hari
                                </span>
                                <span className="text-brand inline-flex items-center gap-1">
                                    <Zap className="h-4 w-4 shrink-0 fill-[#FFC800] text-[#FFC800]" aria-hidden="true" />
                                    {xp.total} XP
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                            <span className="text-ink font-black">Level {xp.level}</span>
                            <span className="text-muted font-bold">
                                {xp.level_progress}/100 XP ke Level {xp.level + 1}
                            </span>
                        </div>
                        <ProgressBar value={xp.level_progress} max={100} className="bg-[#E8EDF5]" barClassName="bg-sun" />
                    </div>

                    {progress.next_lesson ? (
                        <Link href={route('lessons.show', progress.next_lesson.id)} className="block">
                            <ChillButton type="button" className="w-full rounded-2xl">
                                <span className="truncate">Lanjutkan: {progress.next_lesson.title}</span>
                            </ChillButton>
                        </Link>
                    ) : (
                        <Link href={route('learn')} className="block">
                            <ChillButton type="button" className="w-full rounded-2xl">
                                Lihat peta belajar
                            </ChillButton>
                        </Link>
                    )}
                </ChillCard>

                <section className="space-y-3" aria-labelledby="heading-activity">
                    <div className="flex items-baseline justify-between gap-2">
                        <h2 id="heading-activity" className="text-ink text-lg font-black">
                            Aktivitas 7 hari
                        </h2>
                        <span className="text-muted text-xs font-bold tabular-nums">
                            {useXpScale ? `rata-rata ${avgXp} XP/hari` : `${activeDays} hari aktif`}
                        </span>
                    </div>

                    <ChillCard className="rounded-[24px] p-4">
                        <div className="grid h-44 grid-cols-7 items-end gap-2">
                            {history.map((day, idx) => {
                                const isToday = idx === history.length - 1;
                                const metricValue = useXpScale ? day.xp : day.activity;
                                const barHeightPct = metricValue > 0 ? Math.max(14, Math.round((metricValue / maxBarValue) * 100)) : 0;

                                return (
                                    <div key={day.date} className="flex h-full min-w-0 flex-col items-center justify-end">
                                        <div className="mb-1 flex flex-col items-center gap-0.5">
                                            {day.goal_reached && (
                                                <Flame className="h-3.5 w-3.5 fill-[#FF9600] text-[#FF9600]" aria-hidden="true" />
                                            )}
                                            {metricValue > 0 && (
                                                <span
                                                    className={cn(
                                                        'text-[11px] leading-none font-black tabular-nums',
                                                        isToday ? 'text-brand' : 'text-ink',
                                                    )}
                                                >
                                                    {metricValue}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex h-24 w-full items-end justify-center">
                                            {barHeightPct > 0 ? (
                                                <div
                                                    className={cn(
                                                        'w-7 max-w-full rounded-t-lg rounded-b-md transition-[height] duration-300',
                                                        isToday
                                                            ? 'bg-brand shadow-[0_3px_0_var(--color-brand-dark)]'
                                                            : 'bg-brand-light shadow-[0_3px_0_#B378FA]',
                                                    )}
                                                    style={{ height: `${barHeightPct}%` }}
                                                    title={`${day.date}: ${day.lessons_passed} pelajaran, ${day.reviews_completed} review, ${day.xp} XP`}
                                                />
                                            ) : (
                                                <div
                                                    className="bg-line h-1.5 w-7 max-w-full rounded-full"
                                                    title={`${day.date}: belum ada aktivitas`}
                                                />
                                            )}
                                        </div>

                                        <span
                                            className={cn(
                                                'border-line mt-2.5 w-full border-t pt-2 text-center text-[11px] font-extrabold',
                                                isToday ? 'text-brand' : 'text-muted',
                                            )}
                                        >
                                            {dayLabel(day.date, isToday)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </ChillCard>

                    <p className="text-muted flex items-center gap-1.5 text-xs font-semibold">
                        <Flame className="h-3.5 w-3.5 shrink-0 fill-[#FF9600] text-[#FF9600]" aria-hidden="true" />
                        <span>Target harian tercapai</span>
                    </p>
                </section>

                <section className="space-y-3" aria-labelledby="heading-summary">
                    <h2 id="heading-summary" className="text-ink text-lg font-black">
                        Ringkasan
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                        <ChillCard className="flex flex-col justify-between space-y-2.5 rounded-[20px] p-4">
                            <p className="text-muted text-xs font-extrabold">Pelajaran lulus</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                {progress.passed}
                                <span className="text-muted text-base font-bold">/{progress.total}</span>
                            </p>
                            <ProgressBar value={progress.passed} max={Math.max(progress.total, 1)} className="h-2.5 bg-[#E8EDF5]" />
                            <p className="text-muted text-[11px] font-semibold">
                                {remainingLessons === 0 ? 'Semua pelajaran selesai' : `${remainingLessons} pelajaran tersisa`}
                            </p>
                        </ChillCard>

                        <ChillCard className="flex flex-col justify-between space-y-2.5 rounded-[20px] p-4">
                            <p className="text-muted text-xs font-extrabold">Istilah dikuasai</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">{masteredPct}%</p>
                            <ProgressBar
                                value={terms.mastered}
                                max={Math.max(terms.total, 1)}
                                className="h-2.5 bg-[#E8EDF5]"
                                barClassName="bg-sun"
                            />
                            <p className="text-muted text-[11px] font-semibold tabular-nums">
                                {terms.mastered} dari {terms.total} istilah di kamus
                            </p>
                        </ChillCard>

                        <ChillCard className="flex flex-col justify-between space-y-2.5 rounded-[20px] p-4">
                            <p className="text-muted text-xs font-extrabold">Streak terpanjang</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                {streak.longest}
                                <span className="text-muted ml-1 text-sm font-bold">hari</span>
                            </p>
                            <ProgressBar
                                value={streak.effective}
                                max={Math.max(streak.longest, 1)}
                                className="h-2.5 bg-[#E8EDF5]"
                                barClassName="bg-[#2B6FEA]"
                            />
                            <p className="text-muted text-[11px] font-semibold tabular-nums">
                                Streak aktif: {streak.effective} hari
                            </p>
                        </ChillCard>

                        <ChillCard className="flex flex-col justify-between space-y-2.5 rounded-[20px] p-4">
                            <p className="text-muted text-xs font-extrabold">Akurasi terbaik</p>
                            <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                {progress.average_accuracy !== null ? `${Math.round(progress.average_accuracy)}%` : '–'}
                            </p>
                            <ProgressBar
                                value={progress.average_accuracy ?? 0}
                                max={100}
                                className="h-2.5 bg-[#E8EDF5]"
                                barClassName="bg-[#DB2777]"
                            />
                            <p className="text-muted text-[11px] font-semibold">
                                {progress.average_accuracy !== null ? 'Rata-rata pelajaran lulus' : 'Belum ada pelajaran lulus'}
                            </p>
                        </ChillCard>
                    </div>

                    <Link
                        href={route('review')}
                        className="border-line focus-visible:outline-focus flex min-h-[60px] items-center justify-between gap-3 rounded-[20px] border bg-white px-4 py-3 transition-colors hover:bg-[#FAF8FE] focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <span
                                className={cn(
                                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-base font-black tabular-nums',
                                    terms.due > 0 ? 'bg-brand text-white' : 'bg-forest-soft text-forest',
                                )}
                            >
                                {terms.due}
                            </span>
                            <span className="text-ink truncate text-sm font-extrabold">
                                {terms.due > 0 ? 'istilah menunggu review hari ini' : 'Semua review hari ini selesai'}
                            </span>
                        </div>
                        <ChevronRight className="text-brand h-5 w-5 shrink-0 stroke-[2.5]" aria-hidden="true" />
                    </Link>

                    <ChillCard className="rounded-[20px] p-4">
                        <div className="flex items-baseline justify-between gap-2">
                            <p className="text-ink text-xs font-black">Sebaran kotak Leitner</p>
                            <span className="text-muted text-[11px] font-bold tabular-nums">{terms.total} istilah</span>
                        </div>
                        <div className="mt-3 grid grid-cols-5 gap-2">
                            {leitnerBoxes.map((box) => {
                                const count = terms.per_box[String(box)] ?? 0;

                                return (
                                    <div key={box} className="bg-snow flex flex-col items-center rounded-xl py-2 text-center">
                                        <span className="text-ink text-base leading-none font-black tabular-nums">{count}</span>
                                        <span className="text-muted mt-1 text-[11px] font-bold">Kotak {box}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </ChillCard>
                </section>

                <section className="space-y-3" aria-labelledby="heading-units">
                    <h2 id="heading-units" className="text-ink text-lg font-black">
                        Progres per unit
                    </h2>

                    <div className="space-y-3">
                        {progress.per_unit.map((unit) => {
                            const palette = unitPalettes[(Math.max(unit.position, 1) - 1) % unitPalettes.length];
                            const isLocked =
                                unit.total > 0 && unit.lesson_statuses.every((status) => status === 'locked');

                            return (
                                <ChillCard key={unit.id} className="flex items-center gap-3.5 rounded-[20px] p-4">
                                    <div
                                        className={cn(
                                            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-black',
                                            isLocked ? 'bg-[#ECEBF5] text-muted' : palette.badge,
                                        )}
                                        aria-hidden="true"
                                    >
                                        {isLocked ? <Lock className="h-5 w-5 stroke-[2.2]" /> : unit.position}
                                    </div>

                                    <div className="min-w-0 flex-1 space-y-2">
                                        <div className="flex items-baseline justify-between gap-2">
                                            <p className="text-ink truncate text-sm font-black">{unit.title}</p>
                                            <span className="text-muted shrink-0 text-xs font-extrabold tabular-nums">
                                                {unit.passed}/{unit.total}
                                            </span>
                                        </div>

                                        {unit.total > 0 ? (
                                            <div className="flex gap-1.5" role="presentation">
                                                {unit.lesson_statuses.map((status, idx) => (
                                                    <span
                                                        key={`${unit.id}-${idx}`}
                                                        className={cn(
                                                            'h-2 flex-1 rounded-full',
                                                            status === 'passed' && palette.passedBar,
                                                            status === 'unlocked' && palette.unlockedBar,
                                                            status === 'locked' && 'bg-line',
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <ProgressBar value={0} max={1} className="h-2" />
                                        )}

                                        <p className="text-muted text-xs font-semibold">
                                            {translationLabels[unit.translation_level]}
                                        </p>
                                    </div>
                                </ChillCard>
                            );
                        })}
                    </div>
                </section>

                <section className="space-y-3" aria-labelledby="heading-badges">
                    <div className="flex items-baseline justify-between gap-2">
                        <h2 id="heading-badges" className="text-ink text-lg font-black">
                            Lencana
                        </h2>
                        <Link
                            href={route('profile')}
                            className="text-brand focus-visible:outline-focus inline-flex items-center gap-0.5 rounded-lg px-1 py-0.5 text-xs font-extrabold hover:underline focus-visible:outline-2"
                        >
                            <span className="tabular-nums">
                                {badges.count}/{badges.total}
                            </span>
                            <span>· Lihat semua</span>
                            <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                        </Link>
                    </div>

                    <BadgeGrid badges={badges.all} compact />
                </section>
            </div>
        </>
    );
}

Dashboard.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
