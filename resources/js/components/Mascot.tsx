import { HTMLAttributes } from 'react';

export type MascotExpression = 'happy' | 'cool' | 'think' | 'wave';

interface MascotProps extends HTMLAttributes<HTMLImageElement> {
    expression?: MascotExpression;
    size?: number | string;
    className?: string;
}

export function Mascot({
    size = 76,
    className = '',
    ...props
}: MascotProps) {
    const sizePx = typeof size === 'number' ? `${size}px` : size;

    return (
        <img
            src="/images/chillcode-mascot.png"
            alt="Maskot Kucing Ninja ChillCode"
            style={{ width: sizePx, height: 'auto' }}
            className={`object-contain select-none shrink-0 ${className}`}
            {...props}
        />
    );
}
