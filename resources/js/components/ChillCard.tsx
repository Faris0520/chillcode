import { cn } from '@/lib/utils';
import { type HTMLAttributes, forwardRef } from 'react';

const ChillCard = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
        <div
            ref={ref}
            className={cn('rounded-2xl border border-line bg-white p-4', className)}
            {...props}
        />
    ),
);
ChillCard.displayName = 'ChillCard';

export { ChillCard };

