import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { type ButtonHTMLAttributes, forwardRef } from 'react';

interface ChillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
    loading?: boolean;
}

const ChillButton = forwardRef<HTMLButtonElement, ChillButtonProps>(
    ({ variant = 'primary', loading = false, disabled, className, children, ...props }, ref) => {
        const isDisabled = disabled || loading;

        const base =
            'relative inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 text-base leading-none font-bold select-none transition-[color,background-color,border-color] duration-150 ease-out [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

        const press = 'enabled:active:shadow-none motion-safe:enabled:active:translate-y-1';

        const variants: Record<string, string> = {
            primary: `border border-transparent bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark)] hover:bg-brand-hover enabled:active:bg-brand-dark ${press}`,
            secondary: `border-2 border-line bg-white text-brand shadow-[0_4px_0_var(--color-line)] hover:bg-snow enabled:active:bg-line ${press}`,
            danger: `border border-transparent bg-cherry text-white shadow-[0_4px_0_var(--color-cherry-dark)] hover:bg-cherry/90 enabled:active:bg-cherry-dark ${press}`,
            success: `border border-transparent bg-forest text-white shadow-[0_4px_0_var(--color-forest-dark)] hover:bg-forest/90 enabled:active:bg-forest-dark ${press}`,
            ghost: 'border border-transparent bg-transparent text-brand hover:bg-brand-soft enabled:active:bg-brand-soft/70',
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
                {loading && <Loader2 className="size-4 motion-safe:animate-spin" strokeWidth={2.5} absoluteStrokeWidth aria-hidden="true" />}
                {children}
            </button>
        );
    },
);
ChillButton.displayName = 'ChillButton';

export { ChillButton };
