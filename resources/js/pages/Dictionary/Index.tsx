import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { CodeBlock } from '@/components/CodeBlock';
import AppLayout from '@/layouts/AppLayout';
import { Head, Link, router } from '@inertiajs/react';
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

// shortcut: = ( ) # or quotes count as code, upgrade when examples mix a sentence with a snippet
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
            onError: () => setActionError('Tidak bisa menghapus istilah ini. Coba lagi.'),
            onFinish: () => setPendingId(null),
        });
    }

    const emptyMessage = filters.search
        ? `Tidak ada istilah untuk "${filters.search}".`
        : filters.tab === 'mine'
          ? 'Kamus kamu masih kosong. Simpan istilah dari tab Semua.'
          : 'Belum ada istilah di kamus.';

    return (
        <>
            <Head title="Kamus istilah" />
            <h1 className="text-ink text-2xl font-black">Kamus istilah</h1>
            <p className="text-body mt-1 max-w-[65ch] text-base">
                Istilah IT bahasa Inggris dari materi Python, plus kamus yang kamu simpan sendiri.
            </p>

            <form
                className="mt-5"
                onSubmit={(event) => {
                    event.preventDefault();
                    visit(query, filters.tab);
                }}
            >
                <label htmlFor="dictionary-search" className="text-ink text-sm font-bold">
                    Cari istilah
                </label>
                <input
                    id="dictionary-search"
                    name="search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Kata atau arti"
                    autoComplete="off"
                    className="border-line text-ink placeholder:text-muted focus-visible:outline-focus mt-2 min-h-12 w-full rounded-xl border-2 bg-white px-4 text-base focus-visible:outline-3 focus-visible:outline-offset-2"
                />
            </form>

            <div className="mt-4 grid grid-cols-2 gap-3" role="group" aria-label="Jenis kamus">
                <button
                    type="button"
                    aria-pressed={filters.tab === 'all'}
                    className={tabClass(filters.tab === 'all')}
                    onClick={() => {
                        if (filters.tab !== 'all') {
                            visit(query, 'all');
                        }
                    }}
                >
                    Semua
                </button>
                <button
                    type="button"
                    aria-pressed={filters.tab === 'mine'}
                    className={tabClass(filters.tab === 'mine')}
                    onClick={() => {
                        if (filters.tab !== 'mine') {
                            visit(query, 'mine');
                        }
                    }}
                >
                    Kamus Saya
                </button>
            </div>

            <p className="text-muted mt-3 min-h-5 text-sm font-bold" role="status">
                {loading ? 'Mencari istilah' : `Halaman ${terms.current_page} dari ${terms.last_page}`}
            </p>

            {failed && (
                <div className="border-cherry mt-3 rounded-xl border-2 bg-[#FFF0F0] p-4" role="alert">
                    <p className="text-cherry font-bold">Kamus gagal dimuat.</p>
                    <ChillButton type="button" variant="danger" className="mt-3" onClick={() => visit(query, filters.tab)}>
                        Muat ulang
                    </ChillButton>
                </div>
            )}

            {actionError && (
                <p className="text-cherry mt-3 font-bold" role="alert">
                    {actionError}
                </p>
            )}

            {loading && terms.data.length === 0 ? (
                <div className="mt-4 space-y-3" aria-hidden="true">
                    <div className="bg-line h-28 animate-pulse rounded-2xl motion-reduce:animate-none" />
                    <div className="bg-line h-28 animate-pulse rounded-2xl motion-reduce:animate-none" />
                </div>
            ) : terms.data.length === 0 ? (
                <ChillCard className="mt-4">
                    <p className="text-ink text-base font-bold">{emptyMessage}</p>
                    {filters.tab === 'mine' && !filters.search && (
                        <ChillButton type="button" variant="secondary" className="mt-4" onClick={() => visit('', 'all')}>
                            Lihat semua istilah
                        </ChillButton>
                    )}
                </ChillCard>
            ) : (
                <ul className="mt-4 flex flex-col gap-3">
                    {terms.data.map((item) => {
                        const pending = pendingId === item.id;
                        const status = item.personal_status;

                        return (
                            <li key={item.id}>
                                <ChillCard>
                                    <div className="flex items-start justify-between gap-3">
                                        <h2 className="text-ink text-xl font-black">{item.term}</h2>
                                        {status && (
                                            <span
                                                className={
                                                    status.mastered
                                                        ? 'shrink-0 rounded-lg bg-[#E9FBD8] px-2 py-1 text-sm font-extrabold text-[#1F7A0A]'
                                                        : 'bg-brand-soft text-brand shrink-0 rounded-lg px-2 py-1 text-sm font-extrabold'
                                                }
                                            >
                                                {statusLabel(status)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-body mt-1 text-base font-bold">{item.meaning}</p>
                                    <p className="text-body mt-3 max-w-[65ch] text-base leading-relaxed">{item.definition}</p>
                                    {item.example && (
                                        <div className="mt-3">
                                            <p className="text-muted text-sm font-bold">Contoh</p>
                                            {containsCode(item.example) ? (
                                                <CodeBlock className="mt-2">{item.example}</CodeBlock>
                                            ) : (
                                                <p className="text-body mt-1 text-base">{item.example}</p>
                                            )}
                                        </div>
                                    )}
                                    {item.lessons.length > 0 && (
                                        <p className="text-muted mt-3 text-sm font-bold">Dari materi: {item.lessons.join(', ')}</p>
                                    )}
                                    <div className="mt-4">
                                        {status === null ? (
                                            <ChillButton type="button" className="w-full" loading={pending} onClick={() => saveTerm(item.id)}>
                                                Simpan ke kamus
                                            </ChillButton>
                                        ) : status.source === 'manual' ? (
                                            <ChillButton
                                                type="button"
                                                variant="secondary"
                                                className="w-full"
                                                loading={pending}
                                                onClick={() => removeTerm(item.id)}
                                            >
                                                Hapus dari kamus
                                            </ChillButton>
                                        ) : (
                                            <p className="text-muted text-sm font-bold">Masuk dari materi yang sudah lulus.</p>
                                        )}
                                    </div>
                                </ChillCard>
                            </li>
                        );
                    })}
                </ul>
            )}

            {terms.last_page > 1 && (
                <nav className="mt-4 flex items-center justify-between gap-3" aria-label="Halaman kamus">
                    {terms.prev_page_url ? (
                        <Link href={terms.prev_page_url} preserveScroll className={pageLinkClass}>
                            Sebelumnya
                        </Link>
                    ) : (
                        <span className="min-h-12" />
                    )}
                    {terms.next_page_url ? (
                        <Link href={terms.next_page_url} preserveScroll className={pageLinkClass}>
                            Berikutnya
                        </Link>
                    ) : (
                        <span className="min-h-12" />
                    )}
                </nav>
            )}
        </>
    );
}

function tabClass(active: boolean): string {
    const shared =
        'min-h-12 rounded-xl border-2 px-3 text-base font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

    if (active) {
        return `${shared} border-brand bg-brand-soft text-brand shadow-[0_4px_0_var(--color-brand-dark)]`;
    }

    return `${shared} border-line bg-white text-ink shadow-[0_4px_0_var(--color-line)]`;
}

const pageLinkClass =
    'inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-line bg-white px-4 text-base font-bold text-brand shadow-[0_4px_0_var(--color-line)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

Index.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
