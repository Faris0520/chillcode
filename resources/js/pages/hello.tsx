import { Head } from '@inertiajs/react';

export default function Hello() {
    return (
        <>
            <Head title="Hello React" />

            <main className="p-8">
                <h1 className="text-3xl font-bold">
                    Laravel + React + Inertia
                </h1>

                <p className="mt-2">
                    Halaman React pertama saya.
                </p>
            </main>
        </>
    );
}