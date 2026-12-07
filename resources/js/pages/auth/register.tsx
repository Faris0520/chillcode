import { AuthPasswordField, authFieldClass } from '@/components/auth-password-field';
import { ChillButton } from '@/components/ChillButton';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import AuthLayout from '@/layouts/auth-layout';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect } from 'react';

type RegisterForm = {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
};

export default function Register() {
    const { data, setData, post, processing, errors } = useForm<RegisterForm>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const passwordIsLongEnough = data.password.length >= 8;

    useEffect(() => {
        const fieldId = Object.keys(errors)[0];

        if (fieldId) {
            document.getElementById(fieldId)?.focus();
        }
    }, [errors]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'));
    };

    return (
        <AuthLayout
            title="Buat akun"
            description="Progres, streak, dan kamus istilahmu tersimpan di sini."
            headerLink={{ href: route('login'), label: 'Masuk' }}
        >
            <Head title="Buat akun" />

            <form className="flex flex-col gap-6" onSubmit={submit}>
                <div className="grid gap-5">
                    <div className="grid gap-2">
                        <label htmlFor="name" className="text-ink text-sm font-bold">
                            Nama
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            autoFocus
                            autoComplete="name"
                            maxLength={100}
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            disabled={processing}
                            placeholder="Sari"
                            aria-invalid={errors.name ? true : undefined}
                            aria-describedby={errors.name ? 'name-error' : undefined}
                            className={authFieldClass}
                        />
                        <InputError id="name-error" message={errors.name} className="text-cherry font-bold" role="alert" />
                    </div>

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
                        <label htmlFor="password" className="text-ink text-sm font-bold">
                            Kata sandi
                        </label>
                        <AuthPasswordField
                            id="password"
                            value={data.password}
                            onChange={(value) => setData('password', value)}
                            autoComplete="new-password"
                            error={errors.password}
                            disabled={processing}
                            hint={passwordIsLongEnough ? 'Minimal 8 karakter. Panjangnya cukup.' : 'Minimal 8 karakter.'}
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
                            showLabel="Tampilkan pengulangan kata sandi"
                            hideLabel="Sembunyikan pengulangan kata sandi"
                        />
                    </div>

                    <ChillButton type="submit" className="w-full" loading={processing} disabled={processing} aria-busy={processing || undefined}>
                        {processing ? 'Menyiapkan akun…' : 'Buat akun'}
                    </ChillButton>
                </div>

                <div className="text-body flex flex-col items-center gap-1 text-center text-sm font-semibold">
                    <p>Sudah punya akun?</p>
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
