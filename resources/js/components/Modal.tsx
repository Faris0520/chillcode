import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
}

export function Modal({ open, onClose, title, description, children, footer }: ModalProps) {
    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent
                className="border-line max-w-[calc(100vw-2rem)] rounded-3xl border bg-white p-6 shadow-[0_16px_48px_rgba(17,26,58,0.16)] sm:max-w-sm"
                onPointerDownOutside={() => onClose()}
            >
                <DialogHeader className="text-left">
                    <DialogTitle className="text-ink text-lg leading-snug font-extrabold">{title}</DialogTitle>
                    {description && <DialogDescription className="text-body mt-1 text-sm leading-relaxed">{description}</DialogDescription>}
                </DialogHeader>
                <div className="mt-1">{children}</div>
                {footer && <DialogFooter className="mt-2">{footer}</DialogFooter>}
            </DialogContent>
        </Dialog>
    );
}
