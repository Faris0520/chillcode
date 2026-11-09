import { usePage } from '@inertiajs/react';
import { Check, Info, X, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { type SharedData } from '@/types';

type ToastType = 'success' | 'error' | 'info';

interface ToastMessage {
    id: number;
    type: ToastType;
    text: string;
}

let toastId = 0;

export function fireToast(type: ToastType, text: string) {
    window.dispatchEvent(new CustomEvent('chillcode:toast', { detail: { type, text } }));
}

const icons: Record<ToastType, React.ComponentType<{ className?: string }>> = {
    success: Check,
    error: XCircle,
    info: Info,
};

const styles: Record<ToastType, string> = {
    success: 'bg-forest-soft border-forest/30 text-forest',
    error: 'bg-cherry-soft border-cherry/30 text-cherry',
    info: 'bg-brand-soft border-brand-light text-brand',
};

export function ToastContainer() {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);
    const { flash } = usePage<SharedData>().props;

    const addToast = useCallback((type: ToastType, text: string) => {
        const id = ++toastId;
        setToasts((prev) => [...prev, { id, type, text }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 3000);
    }, []);

    useEffect(() => {
        if (flash?.success) addToast('success', flash.success);
        if (flash?.error) addToast('error', flash.error);
        if (flash?.info) addToast('info', flash.info);
    }, [flash, addToast]);

    useEffect(() => {
        function handler(e: Event) {
            const { type, text } = (e as CustomEvent).detail as { type: ToastType; text: string };
            addToast(type, text);
        }
        window.addEventListener('chillcode:toast', handler);
        return () => window.removeEventListener('chillcode:toast', handler);
    }, [addToast]);

    const dismiss = (id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    if (toasts.length === 0) return null;

    return (
        <div
            className="fixed left-1/2 top-4 z-50 flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4"
            aria-live="polite"
        >
            {toasts.map((toast) => {
                const Icon = icons[toast.type];
                return (
                    <div
                        key={toast.id}
                        className={cn(
                            'flex items-center gap-3 rounded-xl border p-3 text-sm font-semibold shadow-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2',
                            styles[toast.type],
                        )}
                        role="alert"
                    >
                        <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span className="flex-1">{toast.text}</span>
                        <button
                            onClick={() => dismiss(toast.id)}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-black/5"
                            aria-label="Tutup notifikasi"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}

