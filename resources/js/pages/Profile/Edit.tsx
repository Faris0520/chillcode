import { BadgeGrid } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { CountUp } from '@/components/CountUp';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { ProgressBar } from '@/components/ProgressBar';
import InputError from '@/components/input-error';
import AppLayout from '@/layouts/AppLayout';
import { cn } from '@/lib/utils';
import { type ProfileEditProps } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { BookCheck, BookOpen, Calendar, ChevronRight, Flame, LogOut, Zap } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';

const goalOptions = [
    { value: 1, label: 'Santai' },
    { value: 2, label: 'Biasa' },
    { value: 3, label: 'Serius' },
    { value: 4, label: 'Rajin' },
    { value: 5, label: 'Ngebut' },
] as const;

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

    function handleSelectDailyGoal(goal: number) {
        if (goal === profile.daily_goal || savingGoal !== null) {
            return;
        }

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
                {/* Flagship Duolingo-Style Profile Hero Cover & Avatar Medallion */}
                <section className="cc-duo-card cc-fade-up overflow-hidden rounded-[28px]">
                    <div className="cc-unit-dots relative h-20 bg-gradient-to-r from-[#7C3AED] to-[#5B21B6]">
                        <svg
                            viewBox="0 0 180 80"
                            fill="none"
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-0 h-20 w-44 opacity-20"
                        >
                            <circle cx="145" cy="18" r="56" stroke="white" strokeWidth="12" />
                            <circle cx="145" cy="18" r="28" stroke="white" strokeWidth="6" />
                        </svg>
                    </div>
                    <div className="px-5 pb-5">
                        <div className="flex items-end justify-between gap-3">
                            <div className="relative -mt-11 shrink-0">
                                <div className="rounded-[24px] bg-white p-1 shadow-[0_4px_0_#E4E7F2]">
                                    <div className="bg-brand-soft flex h-22 w-22 items-center justify-center rounded-[20px] border-2 border-[#DDD6FE]">
                                        <Mascot size={68} interactive showBubble />
                                    </div>
                                </div>
                                <span
                                    className="cc-pop-in bg-ink absolute -right-1.5 -bottom-1.5 flex h-7 min-w-7 items-center justify-center rounded-xl border-2 border-white px-1.5 text-xs font-black text-white tabular-nums shadow-sm"
                                    aria-label={`Level ${stats.level}`}
                                >
                                    {stats.level}
                                </span>
                            </div>

                            <span className="bg-brand-soft text-brand-ink border-brand-light/70 mb-1 inline-flex items-center gap-1 rounded-xl border-2 px-3 py-1 text-xs font-black tabular-nums">
                                Level {stats.level}
                            </span>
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
                </section>

                {/* Statistics Section with Pastel Icon Wells & Animated Count-Up */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '60ms' }} aria-labelledby="heading-stats">
                    <h2 id="heading-stats" className="text-ink text-lg font-black">
                        Statistik
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                        <ChillCard interactive className="flex items-start gap-3 p-4">
                            <span className="bg-flame-soft text-flame-ink flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                <Flame className="fill-flame text-flame h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.streak} durationMs={650} />
                                </p>
                                <p className="text-body mt-1 text-xs font-bold">hari streak</p>
                                <p className="text-muted mt-0.5 text-[11px] font-semibold tabular-nums">Rekor {stats.longest_streak} hari</p>
                            </div>
                        </ChillCard>

                        <ChillCard interactive className="flex items-start gap-3 p-4">
                            <span className="bg-sun-soft text-sun-ink flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                <Zap className="fill-sun text-sun h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.xp} durationMs={720} delayMs={60} />
                                </p>
                                <p className="text-body mt-1 text-xs font-bold">total XP</p>
                                <p className="text-muted mt-0.5 text-[11px] font-semibold tabular-nums">Level {stats.level}</p>
                            </div>
                        </ChillCard>

                        <ChillCard interactive className="flex items-start gap-3 p-4">
                            <span className="bg-brand-soft text-brand-ink flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                                <BookCheck className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.lessons_passed} durationMs={650} delayMs={110} />
                                    <span className="text-muted text-sm font-bold">/{stats.lessons_total}</span>
                                </p>
                                <p className="text-body mt-1 text-xs font-bold">pelajaran lulus</p>
                            </div>
                        </ChillCard>

                        <ChillCard interactive className="flex items-start gap-3 p-4">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                                <BookOpen className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">
                                    <CountUp to={stats.terms_in_dictionary} durationMs={650} delayMs={160} />
                                </p>
                                <p className="text-body mt-1 text-xs font-bold">istilah di kamus</p>
                            </div>
                        </ChillCard>
                    </div>

                    {/* Level Progress Card */}
                    <ChillCard className="space-y-3 p-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs tabular-nums">
                            <span className="text-ink font-black">Level {stats.level}</span>
                            <span className="bg-sun-soft text-sun-ink rounded-lg px-2 py-0.5 font-extrabold">
                                {xpRemaining} XP lagi ke Level {stats.level + 1}
                            </span>
                        </div>
                        <ProgressBar
                            value={stats.level_progress}
                            max={100}
                            animateOnMount
                            shimmer
                            barClassName="bg-sun"
                            label={`Progres Level ${stats.level}: ${stats.level_progress} dari 100 XP`}
                        />
                    </ChillCard>
                </section>

                {/* Interactive Badge Gallery */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '120ms' }} aria-labelledby="heading-profile-badges">
                    <div className="flex items-baseline justify-between gap-2">
                        <h2 id="heading-profile-badges" className="text-ink text-lg font-black">
                            Lencana
                        </h2>
                        <span className="text-muted text-xs font-bold tabular-nums">
                            {earnedBadgeCount}/{badges.length} terkumpul
                        </span>
                    </div>

                    <BadgeGrid badges={badges} />
                </section>

                {/* Daily Goal Selector */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '160ms' }} aria-labelledby="heading-daily-goal">
                    <h2 id="heading-daily-goal" className="text-ink text-lg font-black">
                        Target harian
                    </h2>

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
                                            : 'border-line text-ink hover:border-brand-light/70 hover:bg-snow bg-white shadow-[0_3px_0_var(--color-line)]',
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

                    <p className="text-body text-xs font-semibold tabular-nums">
                        <span className="text-ink font-black">{profile.daily_goal} pelajaran</span> sehari, kira-kira{' '}
                        {profile.daily_goal * 5} menit.
                    </p>
                </section>

                {/* Account Settings */}
                <section className="cc-fade-up space-y-3" style={{ animationDelay: '200ms' }} aria-labelledby="heading-account">
                    <h2 id="heading-account" className="text-ink text-lg font-black">
                        Akun
                    </h2>

                    <ChillCard className="divide-line divide-y overflow-hidden p-0">
                        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="min-w-0 flex-1">
                                <p className="text-muted text-xs font-semibold">Nama panggilan</p>
                                <p className="text-ink mt-0.5 truncate text-sm font-black">{profile.name}</p>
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

                        <div className="px-4 py-3.5">
                            <p className="text-muted text-xs font-semibold">Email</p>
                            <p className="text-ink mt-0.5 truncate text-sm font-black">{profile.email}</p>
                        </div>

                        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="min-w-0 flex-1">
                                <p className="text-muted text-xs font-semibold">Password</p>
                                <p className="text-ink mt-0.5 text-sm font-black tracking-widest" aria-label="Password tersembunyi">
                                    ••••••••
                                </p>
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
                        className="border-line-strong text-cherry focus-visible:outline-focus flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-[1.5px] bg-white px-4 py-3 text-sm font-black shadow-[0_3px_0_var(--color-line)] transition-[background-color,transform,box-shadow] duration-150 hover:bg-cherry-soft/70 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <LogOut className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                        <span>Keluar</span>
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
                            className="border-line-strong text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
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
                            className="border-line-strong text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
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
                            className="border-line-strong text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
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
                            className="border-line-strong text-ink focus:border-brand focus:ring-brand/20 min-h-12 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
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
