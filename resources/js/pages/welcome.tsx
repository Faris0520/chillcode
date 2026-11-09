import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { Mascot } from '@/components/Mascot';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, BookOpen, Code2, Sparkles, Trophy } from 'lucide-react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Belajar Python Santai" />

            <div className="min-h-screen bg-white">
                {/* Header */}
                <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur-sm">
                    <div className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
                        <Link href="/" className="flex min-h-[44px] items-center gap-1">
                            <span className="text-xl font-black text-ink">Chill</span>
                            <span className="text-xl font-black text-brand">Code</span>
                        </Link>

                        <div className="flex items-center gap-2">
                            {auth.user ? (
                                <Link href={route('learn')}>
                                    <ChillButton variant="primary" className="min-h-[40px] px-4 text-sm">
                                        Belajar
                                    </ChillButton>
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="flex min-h-[44px] items-center px-3 text-sm font-bold text-ink hover:text-brand"
                                    >
                                        Masuk
                                    </Link>
                                    <Link href={route('register')}>
                                        <ChillButton variant="primary" className="min-h-[40px] px-4 text-sm">
                                            Daftar
                                        </ChillButton>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <main className="mx-auto max-w-md px-4 py-8">
                    {/* Mascot & Headline */}
                    <div className="flex flex-col items-center text-center">
                        <div className="mb-4 animate-bounce">
                            <Mascot expression="wave" size={88} />
                        </div>

                        <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1 text-xs font-black text-brand">
                            <Sparkles className="h-3.5 w-3.5" /> Python untuk Pemula
                        </span>

                        <h1 className="text-3xl font-black leading-tight text-ink">
                            Belajar Python santai, <span className="text-brand">5–10 menit</span> sehari.
                        </h1>

                        <p className="mt-3 text-base leading-relaxed text-body">
                            Kuasai sintaks Python bertahap dengan bantuan kosakata teknis bahasa Inggris, interaktif langsung di smartphone Anda.
                        </p>

                        {/* CTA Buttons */}
                        <div className="mt-6 flex w-full flex-col gap-3">
                            <Link href={auth.user ? route('learn') : route('register')} className="w-full">
                                <ChillButton variant="primary" className="w-full">
                                    <span>Mulai Belajar Sekarang</span>
                                    <ArrowRight className="h-4 w-4" />
                                </ChillButton>
                            </Link>

                            <Link href={route('ui-preview')} className="w-full">
                                <ChillButton variant="secondary" className="w-full">
                                    <span>Pratinjau Komponen UI</span>
                                </ChillButton>
                            </Link>
                        </div>
                    </div>

                    {/* Features List */}
                    <div className="mt-10 space-y-3">
                        <ChillCard className="flex items-start gap-3 bg-snow">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
                                <Code2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-sm font-black text-ink">Editor Kode Gelap Mimo</h2>
                                <p className="mt-0.5 text-xs text-body">
                                    Latihan susun kode, isi bagian rumpang, dan cari bug interaktif tanpa ribet.
                                </p>
                            </div>
                        </ChillCard>

                        <ChillCard className="flex items-start gap-3 bg-snow">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest text-white">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-sm font-black text-ink">Kamus Istilah Dwibahasa</h2>
                                <p className="mt-0.5 text-xs text-body">
                                    Pahami dokumentasi & istilah teknis Python berbahasa Inggris dengan terjemahan kontekstual.
                                </p>
                            </div>
                        </ChillCard>

                        <ChillCard className="flex items-start gap-3 bg-snow">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-flame text-white">
                                <Trophy className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="text-sm font-black text-ink">Gamifikasi & Streak</h2>
                                <p className="mt-0.5 text-xs text-body">
                                    Kumpulkan XP harian, pertahankan streak api, dan raih badge pencapaian.
                                </p>
                            </div>
                        </ChillCard>
                    </div>

                    {/* Quick Demo Info */}
                    <div className="mt-8 rounded-2xl border border-line p-4 text-center">
                        <p className="text-xs font-bold text-muted">Akun Uji Coba Tersedia:</p>
                        <p className="mt-1 text-xs text-body">
                            Email: <code className="font-mono font-bold text-ink">admin@chillcode.test</code>
                        </p>
                        <p className="text-xs text-body">
                            Password: <code className="font-mono font-bold text-ink">password</code>
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}
