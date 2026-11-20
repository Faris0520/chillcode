import { AuthPasswordField, authFieldClass } from '@/components/auth-password-field';
import { ChillButton } from '@/components/ChillButton';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Checkbox } from '@/components/ui/checkbox';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { FormEventHandler } from 'react';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout title="Masuk" description="Lanjutkan belajar Python dari tempat terakhir.">
            <Head title="Masuk" />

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

                    <div className="grid gap-2">
                        <div className="flex items-center justify-between gap-3">
                            <label htmlFor="password" className="text-ink text-sm font-bold">
                                Kata sandi
                            </label>
                            {canResetPassword && (
                                <TextLink
                                    href={route('password.request')}
                                    className="text-brand decoration-brand/40 focus-visible:outline-focus inline-flex min-h-11 items-center rounded-sm text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2"
                                    prefetch
                                >
                                    Lupa kata sandi?
                                </TextLink>
                            )}
                        </div>
                        <AuthPasswordField
                            id="password"
                            value={data.password}
                            onChange={(value) => setData('password', value)}
                            autoComplete="current-password"
                            error={errors.password}
                            disabled={processing}
                            placeholder="Kata sandi"
                        />
                    </div>

                    <div className="flex items-center">
                        <Checkbox
                            id="remember"
                            name="remember"
                            checked={data.remember}
                            disabled={processing}
                            onCheckedChange={(checked) => setData('remember', checked === true)}
                        />
                        <label htmlFor="remember" className="text-ink flex min-h-11 flex-1 cursor-pointer items-center ps-3 text-sm font-bold">
                            Ingat saya
                        </label>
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
                        Masuk
                    </ChillButton>
                </div>

                <div className="text-body flex flex-col items-center gap-1 text-center text-sm font-semibold">
                    <p>Belum punya akun?</p>
                    <TextLink
                        href={route('register')}
                        className="text-brand decoration-brand/40 focus-visible:outline-focus inline-flex min-h-11 items-center rounded-sm font-black focus-visible:outline-3 focus-visible:outline-offset-2"
                        prefetch
                    >
                        Daftar
                    </TextLink>
                </div>
            </form>
        </AuthLayout>
    );
}
