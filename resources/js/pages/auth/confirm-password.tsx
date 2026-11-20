import { AuthPasswordField } from '@/components/auth-password-field';
import { ChillButton } from '@/components/ChillButton';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Konfirmasi kata sandi" description="Area ini terkunci. Masukkan kata sandi untuk melanjutkan.">
            <Head title="Konfirmasi kata sandi" />

            <form className="flex flex-col gap-6" onSubmit={submit}>
                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <label htmlFor="password" className="text-ink text-sm font-bold">
                            Kata sandi
                        </label>
                        <AuthPasswordField
                            id="password"
                            value={data.password}
                            onChange={(value) => setData('password', value)}
                            autoComplete="current-password"
                            error={errors.password}
                            disabled={processing}
                            placeholder="Kata sandi"
                            autoFocus
                        />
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
                        Lanjutkan
                    </ChillButton>
                </div>
            </form>
        </AuthLayout>
    );
}
