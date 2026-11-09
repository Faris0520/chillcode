import AppLayout from '@/layouts/AppLayout';

export default function Dictionary() {
    return (
        <div>
            <h1 className="text-2xl font-black text-ink">Kamus Istilah</h1>
            <p className="mt-2 text-body">Halaman kamus istilah akan ditampilkan di sini.</p>
        </div>
    );
}

Dictionary.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

