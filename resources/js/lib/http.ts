import axios from 'axios';

export const http = axios.create({
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    },
});

export function errorMessage(error: unknown): string {
    if (!axios.isAxiosError(error)) {
        return 'Terjadi kesalahan. Coba lagi.';
    }

    if (error.response?.status === 403) {
        return 'Kamu tidak bisa melanjutkan percobaan ini.';
    }

    if (error.response?.status === 419) {
        return 'Sesi habis. Muat ulang halaman, lalu coba lagi.';
    }

    const data = error.response?.data as { message?: string; errors?: Record<string, string[]> } | undefined;
    const firstError = data?.errors ? Object.values(data.errors).flat()[0] : undefined;

    return firstError || data?.message || 'Terjadi kesalahan. Coba lagi.';
}
