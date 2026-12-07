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
            sm: 'min-h-11 rounded-2xl px-4 text-sm',
            default: 'min-h-[50px] rounded-2xl px-6 text-[15px]',
            lg: 'min-h-[56px] rounded-[18px] px-6 text-base',
        };

        const base =
            'relative inline-flex items-center justify-center gap-2 leading-none font-black tracking-[0.01em] select-none transition-[transform,background-color,border-color,box-shadow,color] duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus';

        const press =
            'motion-safe:enabled:active:translate-y-[4px] motion-safe:enabled:active:scale-[0.99] enabled:active:shadow-[0_1px_0_rgba(0,0,0,0.18)]';

        const variants: Record<string, string> = {
            primary: `border border-brand-dark/20 bg-brand text-white shadow-[0_5px_0_var(--color-brand-dark),inset_0_2px_0_rgba(255,255,255,0.22)] hover:bg-brand-hover enabled:active:bg-brand-dark ${press}`,
            secondary: `border-2 border-[#DCE0EE] bg-white text-brand-ink shadow-[0_4px_0_#DCE0EE] hover:bg-snow hover:border-brand-light enabled:active:bg-brand-soft/60 motion-safe:enabled:active:translate-y-[3px] enabled:active:shadow-none`,
            danger: `border border-cherry-dark/20 bg-cherry text-white shadow-[0_5px_0_var(--color-cherry-dark),inset_0_2px_0_rgba(255,255,255,0.2)] hover:bg-cherry-hover enabled:active:bg-cherry-dark ${press}`,
            success: `border border-forest-dark/20 bg-forest text-white shadow-[0_5px_0_var(--color-forest-dark),inset_0_2px_0_rgba(255,255,255,0.22)] hover:bg-forest-hover enabled:active:bg-forest-dark ${press}`,
            ghost: 'border border-transparent bg-transparent text-brand-ink hover:bg-brand-soft enabled:active:bg-brand-soft/80 motion-safe:enabled:active:scale-[0.98]',
        };

        const disabledStyle = 'border-2 border-line bg-line text-muted shadow-none cursor-not-allowed translate-y-0';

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
