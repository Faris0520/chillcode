import { BadgeGrid } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { CountUp } from '@/components/CountUp';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import InputError from '@/components/input-error';
import { useSound } from '@/hooks/use-sound';
import AppLayout from '@/layouts/AppLayout';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { type ProfileEditProps } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Award,
    BookCheck,
    BookOpen,
    Calendar,
    ChevronRight,
    Flame,
    KeyRound,
    LogOut,
    Mail,
    Pencil,
    ShieldCheck,
    Target,
    User,
    Volume2,
    VolumeX,
    Zap,
} from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';

const goalOptions = [
    { value: 1, label: 'Santai' },
    { value: 2, label: 'Biasa' },
    { value: 3, label: 'Serius' },
    { value: 4, label: 'Rajin' },
    { value: 5, label: 'Ngebut' },
] as const;

function learnerRankForLevel(level: number): string {
    if (level >= 8) return 'Master Python';
    if (level >= 5) return 'Arsitek Python';
    if (level >= 3) return 'Perakit Logika';
    if (level >= 2) return 'Penjelajah Kode';
    return 'Pemula Python';
}

function formatJoinedDate(iso: string | null): string {
    if (!iso) {
        return 'Baru bergabung';
    }

    const parsed = new Date(iso);

    if (Number.isNaN(parsed.getTime())) {
        return 'Baru bergabung';
    }

    const formatted = new Intl.DateTimeFormat('id-ID', {
        month: 'long',
        year: 'numeric',
    }).format(parsed);

    return `Bergabung ${formatted}`;
}

export default function Edit({ profile, stats, badges }: ProfileEditProps) {
    const [nameModalOpen, setNameModalOpen] = useState(false);
    const [passwordModalOpen, setPasswordModalOpen] = useState(false);
    const [savingGoal, setSavingGoal] = useState<number | null>(null);
    const { enabled: soundEnabled, toggle: toggleSound } = useSound();

    const profileForm = useForm({
        name: profile.name,
        daily_goal: profile.daily_goal,
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const earnedBadgeCount = badges.filter((badge) => badge.earned).length;
    const xpRemaining = Math.max(0, 100 - stats.level_progress);
    const lessonPct = stats.lessons_total > 0 ? Math.round((stats.lessons_passed / stats.lessons_total) * 100) : 0;
    const learnerRank = learnerRankForLevel(stats.level);

    function handleSelectDailyGoal(goal: number) {
        if (goal === profile.daily_goal || savingGoal !== null) {
            return;
        }

        soundManager.play('select');
        setSavingGoal(goal);
        profileForm.setData('daily_goal', goal);
        profileForm.transform(() => ({
            name: profile.name,
            daily_goal: goal,
        }));
        profileForm.patch(route('profile.update'), {
            preserveScroll: true,
            onFinish: () => {
                profileForm.transform((data) => data);
                setSavingGoal(null);
            },
        });
    }

    function submitNameUpdate(event: FormEvent) {
        event.preventDefault();

        profileForm.patch(route('profile.update'), {
            preserveScroll: true,
            onSuccess: () => setNameModalOpen(false),
        });
    }

    function submitPasswordUpdate(event: FormEvent) {
        event.preventDefault();

        passwordForm.put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                passwordForm.reset();
                setPasswordModalOpen(false);
            },
            onError: (errors) => {
                if (errors.password) {
                    passwordForm.reset('password', 'password_confirmation');
                }
                if (errors.current_password) {
                    passwordForm.reset('current_password');
                }
            },
        });
    }

    function openNameModal() {
        profileForm.clearErrors();
        profileForm.setData({
            name: profile.name,
            daily_goal: profile.daily_goal,
        });
        setNameModalOpen(true);
    }

    function openPasswordModal() {
        passwordForm.clearErrors();
        passwordForm.reset();
        setPasswordModalOpen(true);
    }

    return (
        <>
            <Head title="Profil - ChillCode" />

            <div className="space-y-6">
                {/* Flagship Duolingo-Class Gamified Profile Hero Card (no outer overflow-hidden so speech bubble never clips) */}
                <section className="cc-duo-card cc-fade-up rounded-[28px]">
                    {/* Illustrated Twilight-Indigo Scenic Cover */}
                    <div className="cc-unit-dots relative h-32 overflow-hidden rounded-t-[26px] bg-[#5B4FCF] bg-gradient-to-br from-[#5B4FCF] via-[#4C41B9] to-[#393096] px-4 pt-3.5">
                        {/* Subtle scenic hills & night-code decorative vectors */}
                        <svg
                            viewBox="0 0 420 130"
                            fill="none"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                            <circle cx="350" cy="28" r="54" fill="white" fillOpacity="0.08" />
                            <circle cx="350" cy="28" r="30" fill="white" fillOpacity="0.08" />
                            <path
                                d="M0 110C78 78 156 124 246 92C312 68 372 86 420 72V130H0V110Z"
                                fill="#292175"
                                fillOpacity="0.32"
                            />
                            <path
                                d="M0 120C105 94 210 126 320 98C365 86 396 92 420 96V130H0V120Z"
                                fill="#1D1759"
                                fillOpacity="0.28"
                            />
                            <circle cx="230" cy="30" r="2.5" fill="white" fillOpacity="0.55" />
                            <circle cx="268" cy="48" r="2" fill="white" fillOpacity="0.4" />
                            <circle cx="192" cy="52" r="1.8" fill="white" fillOpacity="0.35" />
                        </svg>

                        {/* Cover Action Bar: Quick Edit Name + Live Streak Status */}
                        <div className="relative z-10 flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={openNameModal}
                                aria-label="Ubah nama profil"
                                className="focus-visible:outline-focus inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-black/22 text-white transition-colors hover:bg-black/32 focus-visible:outline-2 focus-visible:outline-offset-2"
                            >
                                <Pencil className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
                            </button>

                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-black/22 px-3 py-1 text-xs font-extrabold text-white tabular-nums">
                                <Flame className="h-3.5 w-3.5 fill-[#FDBA74] text-[#FDBA74]" aria-hidden="true" />
                                <span>{stats.streak > 0 ? `Streak ${stats.streak} hari` : 'Mulai streak hari ini'}</span>
                            </span>
                        </div>
                    </div>

                    {/* Unified Circular Portrait Avatar Overlap + Learner Identity */}
                    <div className="px-5 pb-5">
                        <div className="flex items-end justify-between gap-3">
                            <div className="relative z-20 -mt-12 shrink-0">
                                <div className="rounded-full bg-white p-1.5 shadow-[0_6px_18px_rgba(23,32,56,0.14)] ring-1 ring-[#E2E6F0]">
                                    <Mascot
                                        variant="avatar"
                                        size={84}
                                        interactive
                                        showBubble
                                        bubblePlacement="top-start"
                                        alt={`Foto profil ${profile.name}`}
                                    />
                                </div>
                            </div>

                            <div className="mb-1 flex flex-wrap items-center justify-end gap-1.5">
                                <span className="bg-ink inline-flex items-center rounded-xl px-2.5 py-1 text-xs font-black text-white tabular-nums">
                                    Level {stats.level}
                                </span>
                                <span className="bg-brand-soft text-brand-ink inline-flex items-center gap-1 rounded-xl border-2 border-[#DCD7F9] px-2.5 py-1 text-xs font-black">
                                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                                    <span>{learnerRank}</span>
                                </span>
                            </div>
                        </div>

                        <div className="mt-3.5 min-w-0">
                            <h1 className="text-ink truncate text-2xl leading-tight font-black tracking-tight">{profile.name}</h1>
                            <p className="text-body mt-0.5 truncate text-sm font-semibold">{profile.email}</p>
                            <p className="text-muted mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold">
                                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>{formatJoinedDate(profile.joined_at)}</span>
                            </p>
                        </div>
                    </div>

                    {/* Duolingo-Style 3-Column Quick Overview Strip */}
                    <div className="grid grid-cols-3 divide-x-2 divide-[#EAEDF6] rounded-b-[26px] border-t-2 border-[#EAEDF6] bg-[#F8F9FD] text-center">
                        <div className="px-2 py-3">
                            <p className="text-ink text-base leading-none font-black tabular-nums">{stats.xp}</p>
                            <p className="text-muted mt-1 text-[11px] font-bold">Total XP</p>
                        </div>
                        <div className="px-2 py-3">
                            <p className="text-ink text-base leading-none font-black tabular-nums">
                                {earnedBadgeCount}/{badges.length}
                            </p>
                            <p className="text-muted mt-1 text-[11px] font-bold">Lencana</p>
                        </div>
                        <div className="px-2 py-3">
                            <p className="text-ink text-base leading-none font-black tabular-nums">{profile.daily_goal}/hari</p>
                            <p className="text-muted mt-1 text-[11px] font-bold">Target</p>
                        </div>
                    </div>
                </section>

                {/* Hero Level Mastery & XP Progress Banner */}
                <section
                    className="cc-fade-up rounded-[24px] border-2 border-[#DCD7F9] bg-gradient-to-br from-[#F7F6FE] to-white p-5 shadow-[0_3px_0_#DCD7F9]"
                    style={{ animationDelay: '50ms' }}
                    aria-label="Progres Level"
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className="bg-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-black text-white tabular-nums shadow-[0_3px_0_var(--color-brand-dark)]">
                                {stats.level}
                            </span>
                            <div>
                                <p className="text-ink text-sm leading-tight font-black">Menuju Level {stats.level + 1}</p>
                                <p className="text-muted mt-0.5 text-xs font-bold tabular-nums">{stats.level_progress}/100 XP terkumpul</p>
                            </div>
                        </div>
                        <span className="bg-sun-soft text-sun-ink shrink-0 rounded-xl border border-[#F3DFA8] px-2.5 py-1 text-xs font-black tabular-nums">
                            {xpRemaining} XP lagi
                        </span>
                    </div>

                    <div className="mt-4">
                        <ProgressBar
                            value={stats.level_progress}
                            max={100}
                            animateOnMount
                            shimmer
                            className="h-4"
                            barClassName="bg-sun"
                            label={`Progres Level ${stats.level}: ${stats.level_progress} dari 100 XP`}
                        />
                        <div className="text-muted mt-2 flex items-center justify-between text-[11px] font-extrabold tabular-nums">
                            <span>Level {stats.level}</span>
                            <span>{stats.level_progress}%</span>
                            <span>Level {stats.level + 1}</span>
                        </div>
                    </div>
                </section>

                {/* Gamified 2x2 Statistics Grid with Sculpted 3D Icon Pedestals */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '90ms' }} aria-labelledby="heading-stats">
                    <div className="flex items-baseline justify-between gap-2">
                        <h2 id="heading-stats" className="text-ink text-lg font-black">
                            Statistik belajar
                        </h2>
                        <Link
                            href={route('dashboard')}
                            className="text-brand-ink focus-visible:outline-focus inline-flex min-h-9 items-center gap-0.5 rounded-lg px-2 text-xs font-extrabold hover:bg-brand-soft focus-visible:outline-2"
                        >
                            <span>Lihat grafik</span>
                            <ChevronRight className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <ChillCard interactive className="flex flex-col justify-between gap-3 p-4">
                            <div className="flex items-start justify-between gap-2">
                                <span className="bg-flame flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_3px_0_#A84A12]">
                                    <Flame className="h-5 w-5 fill-white" aria-hidden="true" />
                                </span>
                                <span className="bg-flame-soft text-flame-ink rounded-lg px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                                    Rekor {stats.longest_streak}h
                                </span>
                            </div>
                            <div>
                                <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.streak} durationMs={650} />
                                </p>
                                <p className="text-muted mt-1 text-xs font-bold">Hari streak aktif</p>
                            </div>
                        </ChillCard>

                        <ChillCard interactive className="flex flex-col justify-between gap-3 p-4">
                            <div className="flex items-start justify-between gap-2">
                                <span className="bg-sun flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_3px_0_#926306]">
                                    <Zap className="h-5 w-5 fill-white" aria-hidden="true" />
                                </span>
                                <span className="bg-sun-soft text-sun-ink rounded-lg px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                                    Lv {stats.level}
                                </span>
                            </div>
                            <div>
                                <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.xp} durationMs={720} delayMs={60} />
                                </p>
                                <p className="text-muted mt-1 text-xs font-bold">Total XP diraih</p>
                            </div>
                        </ChillCard>

                        <ChillCard interactive className="flex flex-col justify-between gap-3 p-4">
                            <div className="flex items-start justify-between gap-2">
                                <span className="bg-forest flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-[0_3px_0_var(--color-forest-dark)]">
                                    <BookCheck className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                                </span>
                                <span className="bg-forest-soft text-forest rounded-lg px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                                    {lessonPct}%
                                </span>
                            </div>
                            <div>
                                <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.lessons_passed} durationMs={650} delayMs={110} />
                                    <span className="text-muted text-sm font-bold">/{stats.lessons_total}</span>
                                </p>
                                <p className="text-muted mt-1 text-xs font-bold">Pelajaran lulus</p>
                            </div>
                        </ChillCard>

                        <Link
                            href={route('dictionary')}
                            className="cc-duo-card cc-duo-card-interactive focus-visible:outline-focus flex flex-col justify-between gap-3 rounded-[22px] p-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            <div className="flex items-start justify-between gap-2">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#256D85] text-white shadow-[0_3px_0_#134050]">
                                    <BookOpen className="h-5 w-5" strokeWidth={2.3} aria-hidden="true" />
                                </span>
                                <span className="rounded-lg bg-[#EEF7FA] px-2 py-0.5 text-[11px] font-extrabold text-[#1B5569]">
                                    Kamus
                                </span>
                            </div>
                            <div>
                                <p className="text-ink text-2xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.terms_in_dictionary} durationMs={650} delayMs={160} />
                                </p>
                                <p className="text-muted mt-1 text-xs font-bold">Istilah tersimpan</p>
                            </div>
                        </Link>
                    </div>
                </section>

                {/* Trophy Case Achievements Section */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '130ms' }} aria-labelledby="heading-profile-badges">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Award className="text-brand-ink h-5 w-5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                            <h2 id="heading-profile-badges" className="text-ink text-lg font-black">
                                Koleksi lencana
                            </h2>
                        </div>
                        <span className="bg-forest-soft text-forest rounded-lg px-2.5 py-0.5 text-xs font-extrabold tabular-nums">
                            {earnedBadgeCount}/{badges.length} diraih
                        </span>
                    </div>

                    <ProgressBar
                        value={earnedBadgeCount}
                        max={Math.max(badges.length, 1)}
                        animateOnMount
                        className="h-2.5"
                        barClassName="bg-forest"
                        label={`${earnedBadgeCount} dari ${badges.length} lencana terkumpul`}
                    />

                    <BadgeGrid badges={badges} />
                </section>

                {/* Interactive Daily Pace Selector Card */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '170ms' }} aria-labelledby="heading-daily-goal">
                    <ChillCard className="space-y-4 p-5">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <span className="bg-flame-soft text-flame-ink flex h-8 w-8 items-center justify-center rounded-xl">
                                    <Target className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
                                </span>
                                <h2 id="heading-daily-goal" className="text-ink text-base font-black">
                                    Target harian
                                </h2>
                            </div>
                            <span className="bg-snow text-body rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums">
                                ±{profile.daily_goal * 5} menit/hari
                            </span>
                        </div>

                        <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Pilih target pelajaran harian">
                            {goalOptions.map((option) => {
                                const isActive = profile.daily_goal === option.value;
                                const isLoading = savingGoal === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={isActive}
                                        disabled={savingGoal !== null}
                                        onClick={() => handleSelectDailyGoal(option.value)}
                                        className={cn(
                                            'focus-visible:outline-focus flex min-h-[68px] flex-col items-center justify-center rounded-2xl border-2 px-1 py-2 text-center transition-[transform,color,background-color,border-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-0.5 active:shadow-none disabled:opacity-60',
                                            isActive
                                                ? 'border-brand bg-brand-soft text-brand-ink shadow-[0_3px_0_var(--color-brand)]'
                                                : 'border-line text-ink hover:border-brand-light hover:bg-snow bg-white shadow-[0_3px_0_var(--color-line)]',
                                        )}
                                    >
                                        <span className="text-lg leading-none font-black tabular-nums">
                                            {isLoading ? '…' : option.value}
                                        </span>
                                        <span
                                            className={cn(
                                                'mt-1 text-[10px] leading-tight font-extrabold',
                                                isActive ? 'text-brand-ink' : 'text-muted',
                                            )}
                                        >
                                            {option.label}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <p className="text-muted text-xs font-semibold tabular-nums">
                            Saat ini: <span className="text-ink font-black">{profile.daily_goal} pelajaran</span> setiap hari untuk menjaga streak.
                        </p>
                    </ChillCard>
                </section>

                <section className="cc-fade-up space-y-3" style={{ animationDelay: '210ms' }} aria-labelledby="heading-account">
                    <h2 id="heading-account" className="text-ink text-lg font-black">
                        Preferensi dan akun
                    </h2>

                    <ChillCard className="divide-line divide-y overflow-hidden p-0">
                        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                <span
                                    className={cn(
                                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors',
                                        soundEnabled ? 'bg-brand-soft text-brand-ink' : 'bg-snow text-muted',
                                    )}
                                >
                                    {soundEnabled ? (
                                        <Volume2 className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
                                    ) : (
                                        <VolumeX className="h-4.5 w-4.5" strokeWidth={2.2} aria-hidden="true" />
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-ink text-sm font-black">Efek suara</p>
                                    <p className="text-muted mt-0.5 text-xs font-semibold">
                                        {soundEnabled ? 'Aktif saat latihan dan review' : 'Dimatikan di perangkat ini'}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={soundEnabled}
                                aria-label="Efek suara"
                                onClick={toggleSound}
                                className="focus-visible:outline-focus inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl px-1 focus-visible:outline-2 focus-visible:outline-offset-2"
                            >
                                <span
                                    className={cn(
                                        'relative inline-flex h-7 w-12 items-center rounded-full border-2 transition-colors duration-200',
                                        soundEnabled ? 'border-brand bg-brand' : 'border-[#7C8599] bg-[#7C8599]',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200',
                                            soundEnabled ? 'translate-x-5' : 'translate-x-0.5',
                                        )}
                                    />
                                </span>
                            </button>
                        </div>

                        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                <span className="bg-snow text-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                    <User className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-muted text-xs font-semibold">Nama panggilan</p>
                                    <p className="text-ink mt-0.5 truncate text-sm font-black">{profile.name}</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={openNameModal}
                                className="text-brand-ink focus-visible:outline-focus inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-xl px-3 text-sm font-extrabold transition-colors hover:bg-brand-soft focus-visible:outline-2"
                            >
                                <span>Ubah</span>
                                <ChevronRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="flex items-center gap-3 px-4 py-3.5">
                            <span className="bg-snow text-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                <Mail className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-muted text-xs font-semibold">Email</p>
                                <p className="text-ink mt-0.5 truncate text-sm font-black">{profile.email}</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                <span className="bg-snow text-muted flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                    <KeyRound className="h-4.5 w-4.5" strokeWidth={2.1} aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-muted text-xs font-semibold">Password</p>
                                    <p className="text-ink mt-0.5 text-sm font-black tracking-widest" aria-label="Password tersembunyi">
                                        ••••••••
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={openPasswordModal}
                                className="text-brand-ink focus-visible:outline-focus inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-xl px-3 text-sm font-extrabold transition-colors hover:bg-brand-soft focus-visible:outline-2"
                            >
                                <span>Ubah</span>
                                <ChevronRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                            </button>
                        </div>
                    </ChillCard>

                    <button
                        type="button"
                        onClick={() => router.post(route('logout'))}
                        className="border-[#E4D2D5] text-cherry focus-visible:outline-focus flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 bg-white px-4 py-3 text-sm font-black shadow-[0_3px_0_#E4D2D5] transition-[background-color,transform,box-shadow] duration-150 hover:bg-cherry-soft active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <LogOut className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                        <span>Keluar dari akun</span>
                    </button>
                </section>
            </div>

            <Modal
                open={nameModalOpen}
                onClose={() => setNameModalOpen(false)}
                title="Ubah nama panggilan"
                description="Nama ini ditampilkan di halaman belajar dan profil kamu."
            >
                <form onSubmit={submitNameUpdate} className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="profile-name" className="text-ink block text-xs font-extrabold">
                            Nama panggilan
                        </label>
                        <input
                            id="profile-name"
                            type="text"
                            value={profileForm.data.name}
                            onChange={(e) => profileForm.setData('name', e.target.value)}
                            placeholder="Nama kamu"
                            required
                            maxLength={100}
                            className="border-[#7C8599] text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
                        />
                        <InputError message={profileForm.errors.name} />
                    </div>

                    <div className="flex gap-2.5 pt-1">
                        <ChillButton type="button" variant="secondary" className="flex-1" onClick={() => setNameModalOpen(false)}>
                            Batal
                        </ChillButton>
                        <ChillButton type="submit" className="flex-1" loading={profileForm.processing}>
                            Simpan
                        </ChillButton>
                    </div>
                </form>
            </Modal>

            <Modal
                open={passwordModalOpen}
                onClose={() => setPasswordModalOpen(false)}
                title="Ubah password"
                description="Gunakan password minimal 8 karakter untuk menjaga keamanan akun."
            >
                <form onSubmit={submitPasswordUpdate} className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="current-password" className="text-ink block text-xs font-extrabold">
                            Password saat ini
                        </label>
                        <input
                            id="current-password"
                            type="password"
                            autoComplete="current-password"
                            value={passwordForm.data.current_password}
                            onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                            required
                            className="border-[#7C8599] text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
                        />
                        <InputError message={passwordForm.errors.current_password} />
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="new-password" className="text-ink block text-xs font-extrabold">
                            Password baru
                        </label>
                        <input
                            id="new-password"
                            type="password"
                            autoComplete="new-password"
                            value={passwordForm.data.password}
                            onChange={(e) => passwordForm.setData('password', e.target.value)}
                            required
                            minLength={8}
                            className="border-[#7C8599] text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
                        />
                        <InputError message={passwordForm.errors.password} />
                    </div>

                    <div className="space-y-1.5">
                        <label htmlFor="password-confirmation" className="text-ink block text-xs font-extrabold">
                            Konfirmasi password baru
                        </label>
                        <input
                            id="password-confirmation"
                            type="password"
                            autoComplete="new-password"
                            value={passwordForm.data.password_confirmation}
                            onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                            required
                            minLength={8}
                            className="border-[#7C8599] text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
                        />
                        <InputError message={passwordForm.errors.password_confirmation} />
                    </div>

                    <div className="flex gap-2.5 pt-1">
                        <ChillButton type="button" variant="secondary" className="flex-1" onClick={() => setPasswordModalOpen(false)}>
                            Batal
                        </ChillButton>
                        <ChillButton type="submit" className="flex-1" loading={passwordForm.processing}>
                            Simpan
                        </ChillButton>
                    </div>
                </form>
            </Modal>
        </>
    );
}

Edit.layout = (page: ReactNode) => <AppLayout>{page}</AppLayout>;
