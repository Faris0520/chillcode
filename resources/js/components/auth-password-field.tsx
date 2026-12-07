import InputError from '@/components/input-error';
import { cn } from '@/lib/utils';
import { Eye, EyeOff } from 'lucide-react';
import { type ReactNode, useState } from 'react';

export const authFieldClass =
    'h-12 w-full rounded-xl border-[1.5px] border-[#7C8599] bg-white px-4 text-base font-semibold text-ink transition-[border-color,box-shadow] duration-150 ease-out placeholder:text-muted focus-visible:border-brand focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:bg-snow disabled:text-muted aria-invalid:border-cherry';

const iconLayer =
    'col-start-1 row-start-1 size-5 transition-[opacity,filter,scale] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 motion-reduce:blur-none motion-reduce:transition-opacity motion-reduce:duration-150';

const iconShown = 'scale-100 opacity-100 blur-none';
const iconHidden = 'scale-[0.25] opacity-0 blur-[4px]';

interface AuthPasswordFieldProps {
    id: string;
    value: string;
    onChange: (value: string) => void;
    autoComplete: 'current-password' | 'new-password';
    error?: string;
    disabled?: boolean;
    placeholder?: string;
    minLength?: number;
    autoFocus?: boolean;
    hint?: ReactNode;
    showLabel?: string;
    hideLabel?: string;
}

export function AuthPasswordField({
    id,
    value,
    onChange,
    autoComplete,
    error,
    disabled = false,
    placeholder,
    minLength,
    autoFocus = false,
    hint,
    showLabel = 'Tampilkan kata sandi',
    hideLabel = 'Sembunyikan kata sandi',
}: AuthPasswordFieldProps) {
    const [visible, setVisible] = useState(false);
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const describedBy = [hint ? hintId : undefined, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;

    return (
        <div className="grid gap-2">
            <div className="relative">
                <input
                    id={id}
                    name={id}
                    type={visible ? 'text' : 'password'}
                    required
                    autoFocus={autoFocus}
                    autoComplete={autoComplete}
                    autoCapitalize="none"
                    spellCheck={false}
                    minLength={minLength}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    disabled={disabled}
                    placeholder={placeholder}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy}
                    className={cn(authFieldClass, 'pe-14')}
                />
                <button
                    type="button"
                    className="text-muted hover:bg-snow hover:text-ink focus-visible:outline-focus aria-pressed:text-brand absolute end-0.5 top-0.5 bottom-0.5 flex w-11 cursor-pointer items-center justify-center rounded-[10px] transition-[color,background-color,scale] duration-150 ease-out [-webkit-tap-highlight-color:transparent] focus-visible:outline-3 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 motion-safe:enabled:active:scale-[0.96] motion-reduce:transition-[color,background-color]"
                    aria-pressed={visible}
                    aria-label={visible ? hideLabel : showLabel}
                    aria-controls={id}
                    disabled={disabled}
                    onClick={() => setVisible((current) => !current)}
                >
                    <span className="grid size-5 place-items-center" aria-hidden="true">
                        <Eye className={cn(iconLayer, visible ? iconHidden : iconShown)} strokeWidth={1.5} absoluteStrokeWidth />
                        <EyeOff className={cn(iconLayer, visible ? iconShown : iconHidden)} strokeWidth={1.5} absoluteStrokeWidth />
                    </span>
                </button>
            </div>
            {hint ? (
                <p id={hintId} className="text-body text-sm font-semibold">
                    {hint}
                </p>
            ) : null}
            <InputError id={errorId} message={error} className="text-cherry font-bold" role="alert" />
        </div>
    );
}
