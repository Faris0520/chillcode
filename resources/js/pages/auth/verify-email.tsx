import { ChillButton } from '@/components/ChillButton';
import TextLink from '@/components/text-link';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <AuthLayout title="Verifikasi email" description="Buka tautan yang baru kami kirim ke emailmu untuk mengaktifkan akun.">
            <Head title="Verifikasi email" />

            <form className="flex flex-col gap-6" onSubmit={submit}>
                {status === 'verification-link-sent' && (
                    <p
                        className="border-forest/30 bg-forest-soft text-forest rounded-xl border px-4 py-3 text-center text-sm font-bold"
                        role="status"
                    >
                        Tautan verifikasi baru sudah dikirim ke emailmu.
                    </p>
                )}

                <ChillButton type="submit" variant="secondary" className="w-full" disabled={processing} aria-busy={processing || undefined}>
                    {processing && (
                        <Loader2
                            className="absolute start-4 size-4 motion-safe:animate-spin"
                            strokeWidth={2.5}
                            absoluteStrokeWidth
                            aria-hidden="true"
                        />
                    )}
                    Kirim ulang email
                </ChillButton>

                <TextLink
                    href={route('logout')}
                    method="post"
                    className="text-brand decoration-brand/40 focus-visible:outline-focus inline-flex min-h-11 items-center justify-center rounded-sm text-sm font-black focus-visible:outline-3 focus-visible:outline-offset-2"
                >
                    Keluar
                </TextLink>
            </form>
        </AuthLayout>
    );
}
