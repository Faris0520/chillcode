import AppLayout from '@/layouts/AppLayout';

export default function Profile() {
    return (
        <div>
            <h1 className="text-2xl font-black text-ink">Profil</h1>
            <p className="mt-2 text-body">Halaman profil akan ditampilkan di sini.</p>
        </div>
    );
}

Profile.layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;

