import { BadgeGrid } from '@/components/BadgeGrid';
import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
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
    const xpRemaining = 100 - stats.level_progress;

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
                <section className="flex items-center gap-4">
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-[22px] border-2 border-brand-light/70 bg-brand-soft">
                        <Mascot size={62} />
                        <span
                            className="bg-ink absolute -right-1.5 -bottom-1.5 flex h-7 min-w-7 items-center justify-center rounded-lg border-2 border-white px-1.5 text-xs font-black text-white tabular-nums"
                            aria-label={`Level ${stats.level}`}
                        >
                            {stats.level}
                        </span>
                    </div>

                    <div className="min-w-0 flex-1">
                        <h1 className="text-ink truncate text-2xl leading-tight font-black tracking-tight">{profile.name}</h1>
                        <p className="text-body mt-0.5 truncate text-sm font-medium">{profile.email}</p>
                        <p className="text-muted mt-1 inline-flex items-center gap-1.5 text-xs font-semibold">
                            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{formatJoinedDate(profile.joined_at)}</span>
                        </p>
                    </div>
                </section>

                <section className="space-y-3" aria-labelledby="heading-stats">
                    <h2 id="heading-stats" className="text-ink text-lg font-black">
                        Statistik
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                        <ChillCard className="flex items-center gap-3 rounded-[20px] p-4">
                            <Flame className="h-6 w-6 shrink-0 fill-[#FF9600] text-[#FF9600]" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">{stats.streak}</p>
                                <p className="text-muted mt-1 text-xs font-semibold">hari streak</p>
                                <p className="text-muted text-[11px] font-bold tabular-nums">Rekor {stats.longest_streak} hari</p>
                            </div>
                        </ChillCard>

                        <ChillCard className="flex items-center gap-3 rounded-[20px] p-4">
                            <Zap className="h-6 w-6 shrink-0 fill-[#FFC800] text-[#FFC800]" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">{stats.xp}</p>
                                <p className="text-muted mt-1 text-xs font-semibold">total XP</p>
                            </div>
                        </ChillCard>

                        <ChillCard className="flex items-center gap-3 rounded-[20px] p-4">
                            <BookCheck className="text-brand h-6 w-6 shrink-0 stroke-[2.2]" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">
                                    {stats.lessons_passed}
                                    <span className="text-muted text-sm font-bold">/{stats.lessons_total}</span>
                                </p>
                                <p className="text-muted mt-1 text-xs font-semibold">pelajaran lulus</p>
                            </div>
                        </ChillCard>

                        <ChillCard className="flex items-center gap-3 rounded-[20px] p-4">
                            <BookOpen className="h-6 w-6 shrink-0 stroke-[2.2] text-[#2B6FEA]" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-ink text-xl leading-none font-black tabular-nums">{stats.terms_in_dictionary}</p>
                                <p className="text-muted mt-1 text-xs font-semibold">istilah di kamus</p>
                            </div>
                        </ChillCard>
                    </div>

                    <ChillCard className="space-y-2.5 rounded-[20px] p-4">
                        <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                            <span className="text-ink font-black">Level {stats.level}</span>
                            <span className="text-muted font-bold">
                                {xpRemaining} XP lagi ke Level {stats.level + 1}
                            </span>
                        </div>
                        <ProgressBar value={stats.level_progress} max={100} className="bg-[#E8EDF5]" barClassName="bg-sun" />
                    </ChillCard>
                </section>

                <section className="space-y-3" aria-labelledby="heading-profile-badges">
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

                <section className="space-y-3" aria-labelledby="heading-daily-goal">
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
                                        'focus-visible:outline-focus flex min-h-[68px] flex-col items-center justify-center rounded-2xl border-2 px-1 py-2 text-center transition-[color,background-color,border-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60',
                                        isActive
                                            ? 'border-brand bg-brand-soft/70 text-brand shadow-[0_3px_0_var(--color-brand)]'
                                            : 'border-line text-ink bg-white shadow-[0_3px_0_var(--color-line)] hover:bg-snow',
                                    )}
                                >
                                    <span className="text-lg leading-none font-black tabular-nums">
                                        {isLoading ? '…' : option.value}
                                    </span>
                                    <span
                                        className={cn(
                                            'mt-1 text-[10px] leading-tight font-extrabold',
                                            isActive ? 'text-brand' : 'text-muted',
                                        )}
                                    >
                                        {option.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <p className="text-body text-xs font-medium tabular-nums">
                        <span className="text-ink font-black">{profile.daily_goal} pelajaran</span> sehari, kira-kira{' '}
                        {profile.daily_goal * 5} menit.
                    </p>
                </section>

                <section className="space-y-3" aria-labelledby="heading-account">
                    <h2 id="heading-account" className="text-ink text-lg font-black">
                        Akun
                    </h2>

                    <ChillCard className="divide-line divide-y overflow-hidden rounded-[20px] p-0">
                        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="min-w-0 flex-1">
                                <p className="text-muted text-xs font-semibold">Nama panggilan</p>
                                <p className="text-ink mt-0.5 truncate text-sm font-black">{profile.name}</p>
                            </div>
                            <button
                                type="button"
                                onClick={openNameModal}
                                className="text-brand focus-visible:outline-focus inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-xl px-2.5 text-sm font-extrabold hover:bg-brand-soft/60 focus-visible:outline-2"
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
                                className="text-brand focus-visible:outline-focus inline-flex min-h-11 shrink-0 items-center gap-0.5 rounded-xl px-2.5 text-sm font-extrabold hover:bg-brand-soft/60 focus-visible:outline-2"
                            >
                                <span>Ubah</span>
                                <ChevronRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                            </button>
                        </div>
                    </ChillCard>

                    <button
                        type="button"
                        onClick={() => router.post(route('logout'))}
                        className="border-line text-cherry focus-visible:outline-focus flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 bg-white px-4 py-3 text-sm font-black shadow-[0_3px_0_var(--color-line)] transition-[background-color,transform] duration-150 hover:bg-cherry-soft/60 active:translate-y-0.5 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2"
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
                            className="border-line text-ink focus:border-brand focus:ring-brand/20 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
                        />
                        <InputError message={profileForm.errors.name} />
                    </div>

                    <div className="flex gap-2.5 pt-1">
                        <ChillButton
                            type="button"
                            variant="secondary"
                            className="flex-1"
                            onClick={() => setNameModalOpen(false)}
                        >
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
                            className="border-line text-ink focus:border-brand focus:ring-brand/20 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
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
                            className="border-line text-ink focus:border-brand focus:ring-brand/20 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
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
                            className="border-line text-ink focus:border-brand focus:ring-brand/20 w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-base font-semibold outline-none focus:ring-3"
                        />
                        <InputError message={passwordForm.errors.password_confirmation} />
                    </div>

                    <div className="flex gap-2.5 pt-1">
                        <ChillButton
                            type="button"
                            variant="secondary"
                            className="flex-1"
                            onClick={() => setPasswordModalOpen(false)}
                        >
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
