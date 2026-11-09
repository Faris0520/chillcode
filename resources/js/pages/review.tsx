import AppLayout from '@/layouts/AppLayout';

export default function Review() {
    return (
        <div>
            <h1 className="text-2xl font-black text-ink">Review</h1>
            <p className="mt-2 text-body">Halaman review berjarak akan ditampilkan di sini.</p>
        </div>
    );
}

Review.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

