import AuthLayoutTemplate from '@/layouts/auth/auth-simple-layout';

export default function AuthLayout({
    children,
    title,
    description,
    headerLink,
}: {
    children: React.ReactNode;
    title: string;
    description: string;
    headerLink?: { href: string; label: string };
}) {
    return (
        <AuthLayoutTemplate title={title} description={description} headerLink={headerLink}>
            {children}
        </AuthLayoutTemplate>
    );
}
