import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { type ButtonHTMLAttributes, forwardRef } from 'react';

interface ChillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    loading?: boolean;
}

const ChillButton = forwardRef<HTMLButtonElement, ChillButtonProps>(
    ({ variant = 'primary', loading = false, disabled, className, children, ...props }, ref) => {
        const isDisabled = disabled || loading;

        const base = 'relative inline-flex items-center justify-center gap-2 rounded-xl text-base font-bold leading-none transition-colors select-none min-h-[48px] px-6 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

        const variants: Record<string, string> = {
            primary: 'bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark)] hover:bg-brand-hover active:translate-y-1 active:shadow-none',
            secondary: 'bg-white text-brand border-2 border-line shadow-[0_4px_0_var(--color-line)] hover:bg-snow active:translate-y-1 active:shadow-none',
            danger: 'bg-cherry text-white shadow-[0_4px_0_var(--color-cherry-dark)] hover:bg-cherry/90 active:translate-y-1 active:shadow-none',
            ghost: 'bg-transparent text-brand hover:bg-brand-soft active:bg-brand-soft/70',
        };

        const disabledStyle = 'bg-line text-muted shadow-none cursor-not-allowed translate-y-0';

        return (
            <button
                ref={ref}
                disabled={isDisabled}
                aria-disabled={isDisabled || undefined}
                className={cn(base, isDisabled ? disabledStyle : variants[variant], className)}
                {...props}
            >
                {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {children}
            </button>
        );
    },
);
ChillButton.displayName = 'ChillButton';

export { ChillButton };

