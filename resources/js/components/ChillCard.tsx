import { cn } from '@/lib/utils';
import { type HTMLAttributes, forwardRef } from 'react';

interface ChillCardProps extends HTMLAttributes<HTMLDivElement> {
    interactive?: boolean;
}

const ChillCard = forwardRef<HTMLDivElement, ChillCardProps>(({ interactive = false, className, ...props }, ref) => (
    <div
        ref={ref}
        className={cn('cc-surface rounded-2xl p-5', interactive && 'cc-surface-interactive', className)}
        {...props}
    />
));
ChillCard.displayName = 'ChillCard';

export { ChillCard };
