import { useSound } from '@/hooks/use-sound';
import { cn } from '@/lib/utils';
import { Volume2, VolumeX } from 'lucide-react';

interface SoundToggleProps {
    className?: string;
}

export function SoundToggle({ className }: SoundToggleProps) {
    const { enabled, toggle } = useSound();

    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={enabled}
            aria-label={enabled ? 'Matikan efek suara' : 'Nyalakan efek suara'}
            title={enabled ? 'Efek suara aktif' : 'Efek suara nonaktif'}
            className={cn(
                'focus-visible:outline-focus flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:active:scale-95',
                enabled
                    ? 'border-[#DCD7F9] bg-brand-soft text-brand-ink hover:border-brand-light'
                    : 'border-line bg-snow text-muted hover:border-line-strong hover:text-ink',
                className,
            )}
        >
            {enabled ? (
                <Volume2 className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            ) : (
                <VolumeX className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
            )}
        </button>
    );
}
