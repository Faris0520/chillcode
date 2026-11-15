import { cn } from '@/lib/utils';

export type PillStatus = 'locked' | 'open' | 'unlocked' | 'passed';

interface PillProps {
    status: PillStatus;
    className?: string;
    children?: React.ReactNode;
}

const statusStyles: Record<PillStatus, string> = {
    locked: 'bg-line text-muted border-line-strong',
    open: 'bg-brand-soft text-brand border-brand-light',
    unlocked: 'bg-brand-soft text-brand border-brand-light',
    passed: 'bg-forest-soft text-forest border-forest/30',
};

export function Pill({ status, className, children }: PillProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-extrabold uppercase tracking-wider',
                statusStyles[status],
                className,
            )}
        >
            {children ?? status}
        </span>
    );
}
