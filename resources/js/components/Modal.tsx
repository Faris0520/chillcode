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
            <DialogContent className="max-w-sm rounded-2xl" onPointerDownOutside={() => onClose()}>
                <DialogHeader>
                    <DialogTitle className="text-lg font-black text-ink">{title}</DialogTitle>
                    {description && <DialogDescription className="text-sm text-body">{description}</DialogDescription>}
                </DialogHeader>
                <div>{children}</div>
                {footer && <DialogFooter>{footer}</DialogFooter>}
            </DialogContent>
        </Dialog>
    );
}

