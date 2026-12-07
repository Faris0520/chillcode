import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { CodeBlock } from '@/components/CodeBlock';
import AppLayout from '@/layouts/AppLayout';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import { Bookmark, BookmarkCheck, BookOpen, Search, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface PersonalStatus {
    box: number;
    mastered: boolean;
    source: 'manual' | 'lesson';
}

interface DictionaryTerm {
    id: number;
    term: string;
    meaning: string;
    definition: string;
    example: string | null;
    lessons: string[];
    personal_status: PersonalStatus | null;
}

interface DictionaryPaginator {
    data: DictionaryTerm[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

type DictionaryTab = 'all' | 'mine';

interface DictionaryPageProps {
    terms: DictionaryPaginator;
    filters: {
        search: string;
        tab: DictionaryTab;
    };
}

function containsCode(example: string): boolean {
    return /[=()#]|["']/.test(example);
}

function statusLabel(status: PersonalStatus): string {
    if (status.mastered) {
        return 'Dikuasai';
    }

    return `Kotak ${status.box}`;
}

export default function Index({ terms, filters }: DictionaryPageProps) {
    const [query, setQuery] = useState(filters.search);
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const [pendingId, setPendingId] = useState<number | null>(null);
    const pendingSearch = useRef(filters.search);

    const visit = useCallback((search: string, tab: DictionaryTab) => {
        pendingSearch.current = search;
        setFailed(false);
        setLoading(true);
        router.get(
            route('dictionary'),
            { search, tab },
            {
                preserveState: true,
                replace: true,
                preserveScroll: true,
                onFinish: () => setLoading(false),
                onError: () => setFailed(true),
            },
        );
    }, []);

    useEffect(() => {
        if (filters.search === pendingSearch.current) {
            setQuery(filters.search);
        }
    }, [filters.search]);

    useEffect(() => {
        if (query === filters.search) {
            return;
        }

        const timer = window.setTimeout(() => {
            visit(query, filters.tab);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [query, filters.search, filters.tab, visit]);

    function saveTerm(id: number) {
        setActionError(null);
        setPendingId(id);
        router.post(
            route('dictionary.store', id),
            {},
            {
                preserveScroll: true,
                onSuccess: () => soundManager.play('utility_pop'),
                onError: () => setActionError('Tidak bisa menyimpan istilah ini. Coba lagi.'),
                onFinish: () => setPendingId(null),
            },
        );
    }

    function removeTerm(id: number) {
        setActionError(null);
        setPendingId(id);
        router.delete(route('dictionary.destroy', id), {
            preserveScroll: true,
            onSuccess: () => soundManager.play('utility_pop'),
            onError: () => setActionError('Tidak bisa menghapus istilah ini. Coba lagi.'),
            onFinish: () => setPendingId(null),
        });
    }

    const emptyMessage = filters.search
        ? `Tidak ada istilah yang cocok dengan "${filters.search}".`
        : filters.tab === 'mine'
          ? 'Kamus pribadimu masih kosong. Simpan istilah dari tab Semua atau selesaikan satu pelajaran.'
          : 'Belum ada istilah yang tersedia di kamus.';

    return (
        <>
            <Head title="Kamus istilah - ChillCode" />

            <div className="space-y-5">
                <header className="cc-fade-up">
                    <h1 className="text-ink text-2xl leading-tight font-black tracking-tight">Kamus istilah</h1>
                    <p className="text-body mt-1 max-w-[60ch] text-sm leading-relaxed font-medium">
                        Istilah pemrograman bahasa Inggris dari materi Python beserta kamus yang kamu simpan sendiri.
                    </p>
                </header>

                {/* Search + Segmented Tab Filter */}
                <div className="cc-fade-up space-y-3" style={{ animationDelay: '50ms' }}>
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            visit(query, filters.tab);
                        }}
                    >
                        <label htmlFor="dictionary-search" className="sr-only">
                            Cari istilah
                        </label>
                        <div className="relative">
                            <Search
                                className="text-muted pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2"
                                aria-hidden="true"
                            />
                            <input
                                id="dictionary-search"
                                name="search"
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Cari istilah atau arti"
                                autoComplete="off"
                                className="border-line-strong text-ink placeholder:text-muted focus-visible:border-brand focus-visible:outline-focus min-h-12 w-full rounded-2xl border-[1.5px] bg-white pr-11 pl-10 text-base font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2"
                            />
                            {query && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQuery('');
                                        visit('', filters.tab);
                                    }}
                                    aria-label="Hapus pencarian"
                                    className="text-muted hover:text-ink hover:bg-snow focus-visible:outline-focus absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl focus-visible:outline-2"
                                >
                                    <X className="h-4 w-4" aria-hidden="true" />
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="bg-snow border-line grid grid-cols-2 gap-1.5 rounded-2xl border p-1.5" role="group" aria-label="Jenis kamus">
                        <button
                            type="button"
                            aria-pressed={filters.tab === 'all'}
                            className={cn(
                                'focus-visible:outline-focus flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-extrabold transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                                filters.tab === 'all'
                                    ? 'bg-white text-brand-ink shadow-[0_2px_6px_rgba(17,26,58,0.08)]'
                                    : 'text-muted hover:text-ink',
                            )}
                            onClick={() => {
                                if (filters.tab !== 'all') {
                                    soundManager.play('select');
                                    visit(query, 'all');
                                }
                            }}
                        >
                            <BookOpen className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                            <span>Semua</span>
                        </button>
                        <button
                            type="button"
                            aria-pressed={filters.tab === 'mine'}
                            className={cn(
                                'focus-visible:outline-focus flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-extrabold transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                                filters.tab === 'mine'
                                    ? 'bg-white text-brand-ink shadow-[0_2px_6px_rgba(17,26,58,0.08)]'
                                    : 'text-muted hover:text-ink',
                            )}
                            onClick={() => {
                                if (filters.tab !== 'mine') {
                                    soundManager.play('select');
                                    visit(query, 'mine');
                                }
                            }}
                        >
                            <BookmarkCheck className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                            <span>Kamus Saya</span>
                        </button>
                    </div>
                </div>

                <p className="text-muted min-h-5 text-xs font-bold tabular-nums" role="status">
                    {loading ? 'Mencari istilah…' : `Halaman ${terms.current_page} dari ${Math.max(terms.last_page, 1)}`}
                </p>

                {failed && (
                    <div className="border-cherry/30 bg-cherry-soft rounded-2xl border p-4" role="alert">
                        <p className="text-cherry text-sm font-extrabold">Kamus gagal dimuat. Periksa koneksi lalu coba lagi.</p>
                        <ChillButton type="button" variant="danger" size="sm" className="mt-3" onClick={() => visit(query, filters.tab)}>
                            Muat ulang
                        </ChillButton>
                    </div>
                )}

                {actionError && (
                    <p className="bg-cherry-soft text-cherry rounded-xl px-3.5 py-2.5 text-sm font-bold" role="alert">
                        {actionError}
                    </p>
                )}

                {loading && terms.data.length === 0 ? (
                    <div className="space-y-3" role="status" aria-label="Memuat daftar istilah">
                        <div className="bg-line/70 h-36 animate-pulse rounded-2xl motion-reduce:animate-none" />
                        <div className="bg-line/70 h-36 animate-pulse rounded-2xl motion-reduce:animate-none" />
                    </div>
                ) : terms.data.length === 0 ? (
                    <ChillCard className="py-6 text-center">
                        <p className="text-ink text-base font-extrabold">{emptyMessage}</p>
                        {filters.tab === 'mine' && !filters.search && (
                            <ChillButton type="button" variant="secondary" size="sm" className="mt-4" onClick={() => visit('', 'all')}>
                                Lihat semua istilah
                            </ChillButton>
                        )}
                        {filters.search && (
                            <ChillButton
                                type="button"
                                variant="secondary"
                                size="sm"
                                className="mt-4"
                                onClick={() => {
                                    setQuery('');
                                    visit('', filters.tab);
                                }}
                            >
                                Reset pencarian
                            </ChillButton>
                        )}
                    </ChillCard>
                ) : (
                    <ul className="flex flex-col gap-3.5">
                        {terms.data.map((item) => {
                            const pending = pendingId === item.id;
                            const status = item.personal_status;

                            return (
                                <li key={item.id}>
                                    <ChillCard className="space-y-3 p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h2 className="text-ink font-mono text-lg font-bold break-words">{item.term}</h2>
                                                <p className="text-brand-ink mt-0.5 text-sm font-extrabold">{item.meaning}</p>
                                            </div>
                                            {status && (
                                                <span
                                                    className={cn(
                                                        'shrink-0 rounded-xl px-2.5 py-1 text-xs font-extrabold',
                                                        status.mastered
                                                            ? 'bg-forest-soft text-forest'
                                                            : 'bg-brand-soft text-brand-ink',
                                                    )}
                                                >
                                                    {statusLabel(status)}
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-body max-w-[65ch] text-sm leading-relaxed font-medium">{item.definition}</p>

                                        {item.example && (
                                            <div className="space-y-1.5">
                                                <p className="text-muted text-xs font-extrabold">Contoh</p>
                                                {containsCode(item.example) ? (
                                                    <CodeBlock compact>{item.example}</CodeBlock>
                                                ) : (
                                                    <p className="bg-snow border-line text-body rounded-xl border px-3.5 py-2.5 text-sm font-medium">
                                                        {item.example}
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        {item.lessons.length > 0 && (
                                            <p className="text-muted text-xs font-bold">Dari materi: {item.lessons.join(', ')}</p>
                                        )}

                                        <div className="pt-1">
                                            {status === null ? (
                                                <ChillButton
                                                    type="button"
                                                    size="sm"
                                                    className="w-full"
                                                    loading={pending}
                                                    onClick={() => saveTerm(item.id)}
                                                >
                                                    <Bookmark className="h-4 w-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                                                    <span>Simpan ke kamus</span>
                                                </ChillButton>
                                            ) : status.source === 'manual' ? (
                                                <ChillButton
                                                    type="button"
                                                    variant="secondary"
                                                    size="sm"
                                                    className="w-full"
                                                    loading={pending}
                                                    onClick={() => removeTerm(item.id)}
                                                >
                                                    Hapus dari kamus
                                                </ChillButton>
                                            ) : (
                                                <p className="bg-snow text-muted rounded-xl px-3 py-2 text-center text-xs font-bold">
                                                    Masuk otomatis dari materi yang sudah lulus
                                                </p>
                                            )}
                                        </div>
                                    </ChillCard>
                                </li>
                            );
                        })}
                    </ul>
                )}

                {terms.last_page > 1 && (
                    <nav className="flex items-center justify-between gap-3 pt-1" aria-label="Halaman kamus">
                        {terms.prev_page_url ? (
                            <Link href={terms.prev_page_url} preserveScroll className={pageLinkClass}>
                                Sebelumnya
                            </Link>
                        ) : (
                            <span className="min-h-11" />
                        )}
                        {terms.next_page_url ? (
                            <Link href={terms.next_page_url} preserveScroll className={pageLinkClass}>
                                Berikutnya
                            </Link>
                        ) : (
                            <span className="min-h-11" />
                        )}
                    </nav>
                )}
            </div>
        </>
    );
}

const pageLinkClass =
    'inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-line-strong bg-white px-4 text-sm font-extrabold text-brand-ink shadow-[0_3px_0_var(--color-line)] transition-[transform,background-color] duration-150 hover:bg-snow active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

Index.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
