import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { type ButtonHTMLAttributes, forwardRef } from 'react';

interface ChillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
    size?: 'default' | 'sm' | 'lg';
    loading?: boolean;
    shimmer?: boolean;
}

const ChillButton = forwardRef<HTMLButtonElement, ChillButtonProps>(
    ({ variant = 'primary', size = 'default', loading = false, shimmer = false, disabled, className, children, ...props }, ref) => {
        const isDisabled = disabled || loading;

        const sizes: Record<string, string> = {
            sm: 'min-h-11 rounded-xl px-4 text-sm',
            default: 'min-h-12 rounded-2xl px-6 text-[15px]',
            lg: 'min-h-[54px] rounded-2xl px-6 text-base',
        };

        const base =
            'relative inline-flex items-center justify-center gap-2 leading-none font-extrabold select-none transition-[transform,background-color,border-color,box-shadow,color] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

        const press = 'motion-safe:enabled:active:translate-y-[3px] motion-safe:enabled:active:scale-[0.985] enabled:active:shadow-none';

        const variants: Record<string, string> = {
            primary: `border border-transparent bg-brand text-white shadow-[0_4px_0_var(--color-brand-dark)] hover:bg-brand-hover enabled:active:bg-brand-dark ${press}`,
            secondary: `border-[1.5px] border-line-strong bg-white text-brand-ink shadow-[0_3px_0_var(--color-line)] hover:bg-snow hover:border-brand-light enabled:active:bg-brand-soft/60 ${press}`,
            danger: `border border-transparent bg-cherry text-white shadow-[0_4px_0_var(--color-cherry-dark)] hover:bg-cherry-hover enabled:active:bg-cherry-dark ${press}`,
            success: `border border-transparent bg-forest text-white shadow-[0_4px_0_var(--color-forest-dark)] hover:bg-forest-hover enabled:active:bg-forest-dark ${press}`,
            ghost: 'border border-transparent bg-transparent text-brand-ink hover:bg-brand-soft enabled:active:bg-brand-soft/80 motion-safe:enabled:active:scale-[0.98]',
        };

        const disabledStyle = 'border border-transparent bg-line text-muted shadow-none cursor-not-allowed translate-y-0';

        return (
            <button
                ref={ref}
                disabled={isDisabled}
                aria-disabled={isDisabled || undefined}
                className={cn(
                    base,
                    sizes[size],
                    isDisabled ? disabledStyle : variants[variant],
                    !isDisabled && shimmer && variant === 'primary' && 'cc-shimmer-track',
                    className,
                )}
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
