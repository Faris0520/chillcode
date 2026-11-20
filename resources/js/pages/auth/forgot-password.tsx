import { authFieldClass } from '@/components/auth-password-field';
import { ChillButton } from '@/components/ChillButton';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <AuthLayout title="Lupa kata sandi" description="Masukkan email akunmu. Kami kirim tautan untuk mengatur ulang kata sandi.">
            <Head title="Lupa kata sandi" />

            <form className="flex flex-col gap-6" onSubmit={submit}>
                {status && (
                    <p
                        className="border-forest/30 bg-forest-soft text-forest rounded-xl border px-4 py-3 text-center text-sm font-bold"
                        role="status"
                    >
                        {status}
                    </p>
                )}

                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <label htmlFor="email" className="text-ink text-sm font-bold">
                            Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            inputMode="email"
                            required
                            autoFocus
                            autoComplete="email"
                            autoCapitalize="none"
                            spellCheck={false}
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            disabled={processing}
                            placeholder="nama@email.com"
                            aria-invalid={errors.email ? true : undefined}
                            aria-describedby={errors.email ? 'email-error' : undefined}
                            className={authFieldClass}
                        />
                        <InputError id="email-error" message={errors.email} className="text-cherry font-bold" role="alert" />
                    </div>

                    <ChillButton type="submit" className="w-full" disabled={processing} aria-busy={processing || undefined}>
                        {processing && (
                            <Loader2
                                className="absolute start-4 size-4 motion-safe:animate-spin"
                                strokeWidth={2.5}
                                absoluteStrokeWidth
                                aria-hidden="true"
                            />
                        )}
                        Kirim tautan
                    </ChillButton>
                </div>

                <div className="text-body flex flex-col items-center gap-1 text-center text-sm font-semibold">
                    <p>Ingat kata sandimu?</p>
                    <TextLink
                        href={route('login')}
                        className="text-brand decoration-brand/40 focus-visible:outline-focus inline-flex min-h-11 items-center rounded-sm font-black focus-visible:outline-3 focus-visible:outline-offset-2"
                        prefetch
                    >
                        Masuk
                    </TextLink>
                </div>
            </form>
        </AuthLayout>
    );
}
