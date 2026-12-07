import { cn } from '@/lib/utils';

export type PillStatus = 'locked' | 'open' | 'unlocked' | 'passed';

interface PillProps {
    status: PillStatus;
    className?: string;
    children?: React.ReactNode;
}

const statusStyles: Record<PillStatus, string> = {
    locked: 'bg-snow text-muted border-line-strong',
    open: 'bg-brand-soft text-brand-ink border-brand-light/70',
    unlocked: 'bg-brand-soft text-brand-ink border-brand-light/70',
    passed: 'bg-forest-soft text-forest border-forest/25',
};

export function Pill({ status, className, children }: PillProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold',
                statusStyles[status],
                className,
            )}
        >
            {children ?? status}
        </span>
    );
}
