import { cn } from '@/lib/utils';

interface CodeBlockProps {
    children: string;
    className?: string;
}

export function CodeBlock({ children, className }: CodeBlockProps) {
    return (
        <pre
            className={cn(
                'overflow-x-auto rounded-xl bg-editor p-4 text-[15px] leading-relaxed text-[#E6E9F5] font-mono',
                className,
            )}
        >
            <code>{children}</code>
        </pre>
    );
}

