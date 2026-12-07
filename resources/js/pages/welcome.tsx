import { Mascot } from '@/components/Mascot';
import { WelcomePractice } from '@/components/WelcomePractice';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';

const buttonBase =
    'inline-flex min-h-12 items-center justify-center rounded-2xl px-5 text-base leading-tight font-extrabold transition-[transform,background-color,box-shadow] duration-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus motion-safe:active:translate-y-1 active:shadow-none';

const primaryButton = `${buttonBase} bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark)] hover:bg-brand-hover`;

const textLink =
    'inline-flex min-h-11 items-center rounded-sm font-extrabold text-brand underline decoration-brand-light decoration-2 underline-offset-4 hover:decoration-brand focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

const units = [
    {
        title: 'Pengenalan Python',
        topics: 'Program pertama, print, dan variabel.',
        help: 'Terjemahan penuh',
        node: 'bg-brand shadow-[0_4px_0_#6A0FD0]',
    },
    {
        title: 'Tipe Data dan Operator',
        topics: 'Angka, teks, dan operator dasar.',
        help: 'Terjemahan sebagian',
        node: 'bg-[#2B6FEA] shadow-[0_4px_0_#1D4FB8]',
    },
    {
        title: 'Percabangan dan Perulangan',
        topics: 'if, for, dan while.',
        help: 'Terjemahan sebagian',
        node: 'bg-[#DB2777] shadow-[0_4px_0_#A8175A]',
    },
    {
        title: 'Fungsi dan List',
        topics: 'def, parameter, dan list.',
        help: 'Terjemahan minimal',
        node: 'bg-[#C2410C] shadow-[0_4px_0_#9A330A]',
    },
];

const questionTypes = ['Pilih jawaban', 'Susun kode', 'Isi yang kosong', 'Cari bug'];

const syntaxBuiltin = 'text-[#7CC4FF]';
const syntaxString = 'text-[#B8F27C]';
const syntaxNumber = 'text-[#FFB27A]';

const exampleCode: ReactNode[] = [
    <>
        <span className={syntaxBuiltin}>print</span>(<span className={syntaxString}>"Hello, ChillCode"</span>)
    </>,
    <>
        <span className={syntaxBuiltin}>print</span>(<span className={syntaxString}>"Python is fun"</span>)
    </>,
    <>
        <span className={syntaxBuiltin}>print</span>(<span className={syntaxNumber}>2026</span>)
    </>,
];

const exampleOutput = ['Hello, ChillCode', 'Python is fun', '2026'];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const isSignedIn = Boolean(auth.user);
    const startHref = isSignedIn ? route('learn') : route('register');

    return (
        <>
            <Head title="Belajar Python santai">
                <meta
                    head-key="description"
                    name="description"
                    content="Belajar Python dari nol dalam bahasa Indonesia, 5–10 menit sehari, sambil menguasai istilah teknis bahasa Inggris."
                />
            </Head>

            <div className="min-h-svh bg-white">
                <header className="border-line sticky top-0 z-20 border-b-2 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-[640px] items-center justify-between gap-3 px-4">
                        <Link
                            href={route('home')}
                            className="focus-visible:outline-focus flex min-h-11 items-center rounded-sm focus-visible:outline-3 focus-visible:outline-offset-2"
                        >
                            <img src="/images/chillcode-logo.png" alt="ChillCode" width={817} height={205} className="h-8 w-auto" />
                        </Link>

                        <nav aria-label="Akun" className="flex items-center gap-1">
                            {isSignedIn ? (
                                <Link href={route('learn')} className={cn(primaryButton, 'min-h-11 px-4 text-sm')}>
                                    Buka peta belajar
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="text-ink hover:bg-snow focus-visible:outline-focus inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2"
                                    >
                                        Masuk
                                    </Link>
                                    <Link href={route('register')} className={cn(primaryButton, 'min-h-11 px-4 text-sm')}>
                                        Daftar
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-[640px] px-4 pt-8 pb-12">
                    <section aria-labelledby="hero-title">
                        <div className="flex items-start gap-4">
                            <h1 id="hero-title" className="text-ink flex-1 text-3xl leading-tight font-black text-balance sm:text-4xl">
                                Belajar Python santai, <span className="text-brand whitespace-nowrap">5–10 menit</span> sehari.
                            </h1>
                            <Mascot width={154} height={162} size={80} alt="" />
                        </div>

                        <p className="text-body mt-4 max-w-[52ch] text-lg leading-relaxed text-pretty">
                            Kursus Python untuk pemula, berbahasa Indonesia. Kamu juga terbiasa membaca istilah teknis bahasa Inggris yang nanti kamu
                            temui di dokumentasi.
                        </p>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                            <Link href={startHref} className={cn(primaryButton, 'w-full sm:w-auto')}>
                                {isSignedIn ? 'Lanjut belajar' : 'Mulai pelajaran pertama'}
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

                    <section aria-labelledby="example-title" className="mt-12">
                        <h2 id="example-title" className="text-ink text-xl font-black">
                            Begini isi pelajaran pertamamu
                        </h2>
                        <p className="text-body mt-1 text-base">
                            Contoh kode dari <span lang="en">Printing a Message</span>, lengkap dengan output-nya.
                        </p>

                        <figure className="mt-4">
                            <div className="bg-editor overflow-hidden rounded-2xl shadow-[0_4px_0_#070C22]">
                                <div className="border-editor-line flex h-10 items-center gap-3 border-b px-4">
                                    <span className="flex gap-1.5" aria-hidden="true">
                                        <span className="size-2.5 rounded-full bg-[#FF5F57]" />
                                        <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
                                        <span className="size-2.5 rounded-full bg-[#28C840]" />
                                    </span>
                                    <span className="font-mono text-sm text-[#E6E9F5]">main.py</span>
                                    <span className="ms-auto text-xs font-extrabold tracking-wider text-[#9AA3C7] uppercase">Python</span>
                                </div>

                                <pre className="overflow-x-auto p-4 font-mono text-[15px] leading-relaxed text-[#E6E9F5]">
                                    <code>
                                        {exampleCode.map((line, index) => (
                                            <span key={index} className="flex gap-4">
                                                <span aria-hidden="true" className="w-4 shrink-0 text-right text-[#9AA3C7] tabular-nums select-none">
                                                    {index + 1}
                                                </span>
                                                <span>{line}</span>
                                            </span>
                                        ))}
                                    </code>
                                </pre>

                                <div className="border-editor-line bg-editor-raised border-t px-4 py-3">
                                    <p className="text-xs font-extrabold text-[#9AA3C7]">Output</p>
                                    <pre className="mt-1 font-mono text-[15px] leading-relaxed text-[#E6E9F5]">{exampleOutput.join('\n')}</pre>
                                </div>
                            </div>

                            <figcaption className="border-line bg-snow mt-4 rounded-2xl border-2 p-4">
                                <p className="text-muted text-sm font-extrabold">Istilah kunci</p>
                                <p className="text-ink mt-1">
                                    <span lang="en" className="font-mono text-lg font-bold">
                                        print
                                    </span>
                                    <span className="text-lg font-bold"> · cetak</span>
                                </p>
                                <p lang="en" className="text-body mt-1 text-base">
                                    A function that shows output on the screen.
                                </p>
                            </figcaption>
                        </figure>
                    </section>

                    <section aria-labelledby="path-title" className="mt-12">
                        <h2 id="path-title" className="text-ink text-xl font-black">
                            Bantuan terjemahan makin tipis tiap unit
                        </h2>
                        <p className="text-body mt-1 max-w-[52ch] text-base leading-relaxed">
                            Di unit pertama, teks Inggris dan terjemahannya tampil berdampingan. Di unit terakhir kamu sudah membaca bahasa Inggris
                            sendiri, dibantu kamus istilah.
                        </p>

                        <ol className="mt-6">
                            {units.map((unit, index) => (
                                <li key={unit.title} className="flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <span
                                            aria-hidden="true"
                                            className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-black text-white tabular-nums ${unit.node}`}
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
                                        <p className="text-body text-base">{unit.topics}</p>
                                        <p className="bg-snow text-muted mt-1.5 inline-flex rounded-lg px-2 py-1 text-xs font-extrabold">
                                            {unit.help}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <section aria-labelledby="practice-title" className="mt-12">
                        <h2 id="practice-title" className="text-ink text-xl font-black">
                            Baca sebentar, lalu langsung latihan
                        </h2>
                        <p className="text-body mt-1 max-w-[52ch] text-base leading-relaxed">
                            Tiap pelajaran dibuka dengan materi singkat, lalu soal yang langsung diperiksa. Coba dua soal dari{' '}
                            <span lang="en">Printing a Message</span>.
                        </p>
                        <WelcomePractice startHref={startHref} startLabel={isSignedIn ? 'Lanjut belajar' : 'Mulai pelajaran pertama'} />
                        <p className="text-body mt-6 text-base">Di pelajaran lengkap ada empat bentuk soal:</p>
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {questionTypes.map((type) => (
                                <li
                                    key={type}
                                    className="border-brand-light bg-brand-soft text-brand rounded-xl border-2 px-3 py-2 text-sm font-extrabold"
                                >
                                    {type}
                                </li>
                            ))}
                        </ul>

                        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                            <div>
                                <dt className="text-ink font-black">Salah itu wajar</dt>
                                <dd className="text-body mt-1 text-base leading-relaxed">
                                    Soal yang salah diulang sekali di akhir sesi. Kamu lulus kalau akurasi percobaan pertamamu minimal 70%.
                                </dd>
                            </div>
                            <div>
                                <dt className="text-ink font-black">Istilah tidak menguap</dt>
                                <dd className="text-body mt-1 text-base leading-relaxed">
                                    Istilah dari pelajaran yang lulus masuk kamus pribadimu, lalu muncul lagi di sesi Review sampai kamu hafal.
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <section
                        aria-labelledby="cta-title"
                        className="bg-brand-soft mt-12 flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center"
                    >
                        <Mascot width={154} height={162} size={64} alt="" />
                        <div className="flex-1">
                            <h2 id="cta-title" className="text-ink text-xl font-black">
                                {isSignedIn ? 'Peta belajarmu sudah menunggu' : 'Pelajaran pertama butuh sekitar 5 menit'}
                            </h2>
                            <p className="text-body mt-1 text-base">
                                {isSignedIn
                                    ? 'Lanjutkan dari pelajaran terakhirmu.'
                                    : 'Bikin akun supaya progres, streak, dan kamus istilahmu tersimpan.'}
                            </p>
                        </div>
                        <Link href={startHref} className={cn(primaryButton, 'w-full sm:w-auto')}>
                            {isSignedIn ? 'Lanjut belajar' : 'Bikin akun'}
                        </Link>
                    </section>
                </main>

                <footer className="border-line border-t-2">
                    <p className="text-muted mx-auto max-w-[640px] px-4 py-6 text-sm font-semibold">© {new Date().getFullYear()} ChillCode</p>
                </footer>
            </div>
        </>
    );
}
