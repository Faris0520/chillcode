import { AuthPasswordField, authFieldClass } from '@/components/auth-password-field';
import { ChillButton } from '@/components/ChillButton';
import InputError from '@/components/input-error';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { FormEventHandler } from 'react';

interface ResetPasswordProps {
    token: string;
    email: string;
}

interface ResetPasswordForm {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    const { data, setData, post, processing, errors, reset } = useForm<ResetPasswordForm>({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout title="Atur ulang kata sandi" description="Buat kata sandi baru untuk akunmu.">
            <Head title="Atur ulang kata sandi" />

            <form className="flex flex-col gap-6" onSubmit={submit}>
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
                            autoComplete="email"
                            value={data.email}
                            readOnly
                            onChange={(e) => setData('email', e.target.value)}
                            aria-invalid={errors.email ? true : undefined}
                            aria-describedby={errors.email ? 'email-error' : undefined}
                            className={authFieldClass}
                        />
                        <InputError id="email-error" message={errors.email} className="text-cherry font-bold" role="alert" />
                    </div>

                    <div className="grid gap-2">
                        <label htmlFor="password" className="text-ink text-sm font-bold">
                            Kata sandi baru
                        </label>
                        <AuthPasswordField
                            id="password"
                            value={data.password}
                            onChange={(value) => setData('password', value)}
                            autoComplete="new-password"
                            error={errors.password}
                            disabled={processing}
                            placeholder="Minimal 8 karakter"
                            minLength={8}
                            autoFocus
                        />
                    </div>

                    <div className="grid gap-2">
                        <label htmlFor="password_confirmation" className="text-ink text-sm font-bold">
                            Ulangi kata sandi
                        </label>
                        <AuthPasswordField
                            id="password_confirmation"
                            value={data.password_confirmation}
                            onChange={(value) => setData('password_confirmation', value)}
                            autoComplete="new-password"
                            error={errors.password_confirmation}
                            disabled={processing}
                            placeholder="Ulangi kata sandi"
                            minLength={8}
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
                        Simpan kata sandi
                    </ChillButton>
                </div>
            </form>
        </AuthLayout>
    );
}
