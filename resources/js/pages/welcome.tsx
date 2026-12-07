import { ChillLogo } from '@/components/ChillLogo';
import { CodeBlock } from '@/components/CodeBlock';
import { Mascot } from '@/components/Mascot';
import { WelcomePractice } from '@/components/WelcomePractice';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

const buttonBase =
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] leading-tight font-extrabold transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:translate-y-[3px] motion-safe:active:scale-[0.985] active:shadow-none';

const primaryButton = `${buttonBase} border border-brand-dark/20 bg-brand text-white shadow-[0_5px_0_var(--color-brand-dark),inset_0_2px_0_rgba(255,255,255,0.22)] hover:bg-brand-hover`;

const textLink =
    'inline-flex min-h-11 items-center rounded-sm font-extrabold text-brand-ink underline decoration-brand-light decoration-2 underline-offset-4 hover:decoration-brand focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

const units = [
    {
        title: 'Pengenalan Python',
        topics: 'Program pertama, print, dan variabel.',
        help: 'Terjemahan penuh',
        node: 'bg-brand shadow-[0_4px_0_var(--color-brand-dark)]',
    },
    {
        title: 'Tipe Data dan Operator',
        topics: 'Angka, teks, dan operator dasar.',
        help: 'Terjemahan sebagian',
        node: 'bg-[#256D85] shadow-[0_4px_0_#134050]',
    },
    {
        title: 'Percabangan dan Perulangan',
        topics: 'if, for, dan while.',
        help: 'Terjemahan sebagian',
        node: 'bg-[#7E4479] shadow-[0_4px_0_#4D244A]',
    },
    {
        title: 'Fungsi dan List',
        topics: 'def, parameter, dan list.',
        help: 'Terjemahan minimal',
        node: 'bg-[#AD5535] shadow-[0_4px_0_#74351E]',
    },
];

const questionTypes = ['Pilih jawaban', 'Susun kode', 'Isi yang kosong', 'Temukan bug'];

const sampleLessonCode = `# Menampilkan salam di Python
print("Hello, ChillCode")
print("Python is fun")
print(2026)`;

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const isSignedIn = Boolean(auth.user);
    const startHref = isSignedIn ? route('learn') : route('register');

    return (
        <>
            <Head title="Belajar Python santai - ChillCode">
                <meta
                    head-key="description"
                    name="description"
                    content="Belajar Python dari nol dalam bahasa Indonesia, 5 sampai 10 menit sehari, sambil menguasai istilah teknis bahasa Inggris."
                />
            </Head>

            <div className="bg-canvas min-h-svh">
                <header className="border-line/80 sticky top-0 z-20 border-b bg-white/85 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-[720px] items-center justify-between gap-3 px-4 sm:px-6">
                        <Link
                            href={route('home')}
                            className="focus-visible:outline-focus flex min-h-11 items-center rounded-xl py-1 focus-visible:outline-3 focus-visible:outline-offset-2"
                            aria-label="ChillCode"
                        >
                            <ChillLogo size="md" />
                        </Link>

                        <nav aria-label="Akun" className="flex items-center gap-1.5">
                            {isSignedIn ? (
                                <Link href={route('learn')} className={cn(primaryButton, 'min-h-11 rounded-xl px-4 text-sm')}>
                                    Buka peta belajar
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="text-ink hover:bg-snow focus-visible:outline-focus inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-extrabold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2"
                                    >
                                        Masuk
                                    </Link>
                                    <Link href={route('register')} className={cn(primaryButton, 'min-h-11 rounded-xl px-4 text-sm')}>
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-[720px] space-y-12 px-4 pt-8 pb-16 sm:px-6 sm:pt-12">
                    {/* Hero Section */}
                    <section aria-labelledby="hero-title" className="cc-duo-card cc-fade-up rounded-[28px] p-6 sm:p-8">
                        <div className="flex flex-col-reverse items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 flex-1">
                                <h1 id="hero-title" className="text-ink text-3xl leading-[1.15] font-black tracking-tight text-balance sm:text-[38px]">
                                    Belajar Python santai, <span className="text-brand whitespace-nowrap">5–10 menit</span> sehari
                                </h1>
                                <p className="text-body mt-4 max-w-[52ch] text-base leading-relaxed font-medium text-pretty sm:text-lg">
                                    Kursus Python untuk pemula dalam bahasa Indonesia. Kamu juga terbiasa membaca istilah teknis bahasa Inggris yang
                                    dipakai di dokumentasi nyata.
                                </p>
                            </div>
                            <Mascot expression="cool" size={96} interactive showBubble className="shrink-0" />
                        </div>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                            <Link href={startHref} className={cn(primaryButton, 'cc-shimmer-track w-full sm:w-auto')}>
                                <span>{isSignedIn ? 'Lanjut belajar' : 'Mulai pelajaran pertama'}</span>
                                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                            </Link>
                            {!isSignedIn && (
                                <p className="text-body text-center text-sm font-semibold sm:text-left">
                                    Sudah punya akun?{' '}
                                    <Link href={route('login')} className={textLink}>
                                        Masuk
                                    </Link>
                                </p>
                            )}
                        </div>
                    </section>

                    {/* Real Lesson Code Preview */}
                    <section aria-labelledby="example-title" className="cc-fade-up space-y-4" style={{ animationDelay: '70ms' }}>
                        <div>
                            <h2 id="example-title" className="text-ink text-xl font-black tracking-tight sm:text-2xl">
                                Begini isi pelajaran pertamamu
                            </h2>
                            <p className="text-body mt-1 text-base font-medium">
                                Contoh kode dari <span lang="en">Print, Output &amp; Basic Syntax</span>. Ketuk tombol{' '}
                                <span className="text-ink font-extrabold">Lihat output</span> untuk menjalankan simulasinya.
                            </p>
                        </div>

                        <figure className="space-y-4">
                            <CodeBlock showOutput fileLabel="main.py">
                                {sampleLessonCode}
                            </CodeBlock>

                            <figcaption className="cc-duo-card rounded-[22px] p-4 sm:p-5">
                                <p className="text-muted text-xs font-extrabold">Istilah kunci</p>
                                <p className="text-ink mt-1">
                                    <span lang="en" className="text-brand-ink font-mono text-lg font-bold">
                                        print
                                    </span>
                                    <span className="text-lg font-bold"> · mencetak ke layar</span>
                                </p>
                                <p lang="en" className="text-body mt-1 text-sm font-medium">
                                    A built-in function that displays text or values as output on the screen.
                                </p>
                            </figcaption>
                        </figure>
                    </section>

                    {/* Progressive Translation Ladder */}
                    <section aria-labelledby="path-title" className="cc-fade-up space-y-5" style={{ animationDelay: '120ms' }}>
                        <div>
                            <h2 id="path-title" className="text-ink text-xl font-black tracking-tight sm:text-2xl">
                                Bantuan terjemahan makin tipis tiap unit
                            </h2>
                            <p className="text-body mt-1 max-w-[56ch] text-base leading-relaxed font-medium">
                                Di unit pertama, teks Inggris dan terjemahannya tampil berdampingan. Di unit terakhir kamu membaca bahasa Inggris
                                sendiri dengan bantuan kamus istilah.
                            </p>
                        </div>

                        <div className="cc-duo-card rounded-[26px] p-5 sm:p-6">
                            <ol>
                                {units.map((unit, index) => (
                                    <li key={unit.title} className="flex gap-4">
                                        <div className="flex flex-col items-center">
                                            <span
                                                aria-hidden="true"
                                                className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-base font-black text-white tabular-nums ${unit.node}`}
                                            >
                                                {index + 1}
                                            </span>
                                            {index < units.length - 1 && <span aria-hidden="true" className="bg-line my-2 w-0.5 flex-1 rounded-full" />}
                                        </div>
                                        <div className={index < units.length - 1 ? 'pb-6' : ''}>
                                            <h3 className="text-ink text-base font-black">
                                                <span className="sr-only">Unit {index + 1}: </span>
                                                {unit.title}
                                            </h3>
                                            <p className="text-body mt-0.5 text-sm font-medium">{unit.topics}</p>
                                            <p className="bg-snow border-line text-muted mt-2 inline-flex rounded-lg border px-2.5 py-0.5 text-xs font-extrabold">
                                                {unit.help}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </section>

                    {/* Interactive Practice Sample */}
                    <section aria-labelledby="practice-title" className="cc-fade-up space-y-5" style={{ animationDelay: '160ms' }}>
                        <div>
                            <h2 id="practice-title" className="text-ink text-xl font-black tracking-tight sm:text-2xl">
                                Baca sebentar, lalu langsung latihan
                            </h2>
                            <p className="text-body mt-1 max-w-[56ch] text-base leading-relaxed font-medium">
                                Tiap pelajaran dibuka dengan materi singkat, lalu soal yang langsung diperiksa. Coba dua soal dari pelajaran pertama.
                            </p>
                        </div>

                        <WelcomePractice startHref={startHref} startLabel={isSignedIn ? 'Lanjut belajar' : 'Mulai pelajaran pertama'} />

                        <div className="space-y-3 pt-1">
                            <p className="text-body text-sm font-bold">Empat bentuk soal di setiap pelajaran:</p>
                            <ul className="flex flex-wrap gap-2">
                                {questionTypes.map((type) => (
                                    <li
                                        key={type}
                                        className="border-brand-light/70 bg-brand-soft text-brand-ink rounded-xl border px-3 py-1.5 text-xs font-extrabold"
                                    >
                                        {type}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div className="cc-duo-card rounded-[22px] p-5">
                                <dt className="text-ink text-base font-black">Salah itu wajar</dt>
                                <dd className="text-body mt-1.5 text-sm leading-relaxed font-medium">
                                    Soal yang salah diulang sekali di akhir sesi. Kamu lulus kalau akurasi percobaan pertamamu minimal 70%.
                                </dd>
                            </div>
                            <div className="cc-duo-card rounded-[22px] p-5">
                                <dt className="text-ink text-base font-black">Istilah tidak menguap</dt>
                                <dd className="text-body mt-1.5 text-sm leading-relaxed font-medium">
                                    Istilah dari pelajaran yang lulus masuk kamus pribadimu, lalu muncul lagi di sesi Review sampai kamu hafal.
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {/* Closing Action Band */}
                    <section
                        aria-labelledby="cta-title"
                        className="border-brand-light/70 bg-brand-soft flex flex-col items-start gap-4 rounded-[28px] border p-6 sm:flex-row sm:items-center"
                    >
                        <Mascot expression="happy" size={72} alt="" className="shrink-0" />
                        <div className="min-w-0 flex-1">
                            <h2 id="cta-title" className="text-ink text-xl font-black tracking-tight">
                                {isSignedIn ? 'Peta belajarmu sudah menunggu' : 'Pelajaran pertama butuh sekitar 5 menit'}
                            </h2>
                            <p className="text-body mt-1 text-sm leading-relaxed font-medium">
                                {isSignedIn
                                    ? 'Lanjutkan dari pelajaran terakhirmu.'
                                    : 'Buat akun supaya progres, streak, dan kamus istilahmu tersimpan rapi.'}
                            </p>
                        </div>
                        <Link href={startHref} className={cn(primaryButton, 'cc-shimmer-track w-full shrink-0 sm:w-auto')}>
                            {isSignedIn ? 'Lanjut belajar' : 'Buat akun'}
                        </Link>
                    </section>
                </main>

                <footer className="border-line border-t bg-white">
                    <div className="mx-auto flex max-w-[720px] items-center justify-between gap-3 px-4 py-6 sm:px-6">
                        <ChillLogo size="sm" />
                        <p className="text-muted text-xs font-bold">© {new Date().getFullYear()} ChillCode</p>
                    </div>
                </footer>
            </div>
        </>
    );
}
