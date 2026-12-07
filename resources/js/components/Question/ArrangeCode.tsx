import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
import { tokenizePythonLine, type PythonTokenType } from '@/lib/python';
import { soundManager } from '@/lib/sound-manager';
import { cn } from '@/lib/utils';
import {
    DndContext,
    KeyboardSensor,
    PointerSensor,
    TouchSensor,
    closestCenter,
    useSensor,
    useSensors,
    type DragEndEvent,
    type PointerSensorOptions,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';
import { useState, type PointerEvent as ReactPointerEvent } from 'react';

interface CodeLine {
    id: string;
    text: string;
}

const tokenStyles: Record<PythonTokenType, string> = {
    comment: 'text-[#94A3B8]',
    string: 'text-[#86EFAC]',
    keyword: 'text-[#C4B5FD] font-semibold',
    builtin: 'text-[#7DD3FC]',
    number: 'text-[#FDBA74]',
    operator: 'text-[#CBD5E1]',
    plain: 'text-[#E2E8F0]',
};

class MousePointerSensor extends PointerSensor {
    static activators = [
        {
            eventName: 'onPointerDown' as const,
            handler: ({ nativeEvent: event }: ReactPointerEvent, { onActivation }: PointerSensorOptions): boolean => {
                if (!event.isPrimary || event.button !== 0 || event.pointerType === 'touch') {
                    return false;
                }

                onActivation?.({ event });

                return true;
            },
        },
    ];
}

function shuffleLines(lines: string[]): CodeLine[] {
    const items = lines.map((text, index) => ({
        id: `line-${index}`,
        text,
    }));

    for (let index = items.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        const current = items[index];
        const swap = items[swapIndex];

        if (current === undefined || swap === undefined) {
            continue;
        }

        items[index] = swap;
        items[swapIndex] = current;
    }

    return items;
}

function renderSyntax(code: string) {
    return tokenizePythonLine(code).map((token, idx) => (
        <span key={idx} className={tokenStyles[token.type]}>
            {token.value}
        </span>
    ));
}

function PlacedSlot({
    line,
    slotNumber,
    locked,
    onRemove,
}: {
    line: CodeLine;
    slotNumber: number;
    locked: boolean;
    onRemove: (id: string) => void;
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: line.id,
        disabled: locked,
    });

    return (
        <div
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
            }}
            className={cn(
                'cc-pop-in border-editor-line bg-editor-raised flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2.5 shadow-xs',
                isDragging && 'relative z-10 ring-2 ring-[#7DD3FC]',
            )}
        >
            <span className="w-4 shrink-0 font-mono text-xs text-[#64748B] tabular-nums select-none">{slotNumber}</span>
            {!locked && <GripVertical className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />}
            <button
                type="button"
                disabled={locked}
                onClick={() => onRemove(line.id)}
                className="min-w-0 flex-1 touch-none overflow-x-auto text-left font-mono text-sm whitespace-pre"
                aria-label={`Keluarkan baris ${slotNumber}: ${line.text}`}
                {...attributes}
                {...listeners}
            >
                {renderSyntax(line.text)}
            </button>
            {!locked && (
                <button
                    type="button"
                    onClick={() => onRemove(line.id)}
                    aria-label={`Hapus baris ${slotNumber}`}
                    className="focus-visible:outline-focus flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2"
                >
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

export function ArrangeCode({ question, locked, result, onSubmit, level, terms, onOpenTranslation }: QuestionComponentProps) {
    const totalSlots = (question.options ?? []).length;
    const [pool, setPool] = useState<CodeLine[]>(() => shuffleLines(question.options ?? []));
    const [placed, setPlaced] = useState<CodeLine[]>([]);

    const sensors = useSensors(
        useSensor(MousePointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(TouchSensor, { activationConstraint: { distance: 10 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    function addToEditor(line: CodeLine) {
        if (locked) {
            return;
        }

        soundManager.play('select');
        setPool((current) => current.filter((item) => item.id !== line.id));
        setPlaced((current) => [...current, line]);
    }

    function removeFromEditor(id: string) {
        if (locked) {
            return;
        }

        const target = placed.find((item) => item.id === id);

        if (!target) {
            return;
        }

        soundManager.play('select');
        setPlaced((current) => current.filter((item) => item.id !== id));
        setPool((current) => [...current, target]);
    }

    function onDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (!over || active.id === over.id) {
            return;
        }

        const from = placed.findIndex((line) => line.id === active.id);
        const to = placed.findIndex((line) => line.id === over.id);

        if (from < 0 || to < 0) {
            return;
        }

        soundManager.play('select');
        setPlaced((current) => arrayMove(current, from, to));
    }

    const emptySlotCount = Math.max(totalSlots - placed.length, 0);
    const isComplete = totalSlots > 0 && placed.length === totalSlots;

    return (
        <QuestionFrame
            footer={
                result === null ? (
                    <CheckBar disabled={locked || !isComplete} onClick={() => onSubmit({ position: placed.map((line) => line.text) })} />
                ) : undefined
            }
        >
            <QuestionPrompt question={question} level={level} terms={terms} onOpenTranslation={onOpenTranslation} />

            <div
                className={cn(
                    'border-editor-line bg-editor overflow-hidden rounded-2xl border shadow-[0_8px_24px_rgba(15,23,42,0.14)]',
                    result && result.is_correct && 'cc-cheer ring-forest/60 ring-2',
                    result && !result.is_correct && 'cc-shake ring-cherry/60 ring-2',
                )}
            >
                <div className="border-editor-line flex items-center justify-between border-b bg-[#131D33] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                        </span>
                        <span className="ml-1 font-mono text-xs font-semibold text-[#CBD5E1]">main.py</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#94A3B8]">Python 3</span>
                </div>

                <div className="space-y-2.5 p-3.5">
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                        <SortableContext items={placed.map((line) => line.id)} strategy={verticalListSortingStrategy}>
                            {placed.map((line, index) => (
                                <PlacedSlot key={line.id} line={line} slotNumber={index + 1} locked={locked} onRemove={removeFromEditor} />
                            ))}
                        </SortableContext>
                    </DndContext>

                    {Array.from({ length: emptySlotCount }).map((_, idx) => (
                        <div
                            key={`empty-${idx}`}
                            className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-dashed border-[#2A3759] px-3.5 py-2.5"
                        >
                            <span className="w-4 shrink-0 font-mono text-xs text-[#64748B] tabular-nums select-none">
                                {placed.length + idx + 1}
                            </span>
                            <span className="font-mono text-xs text-[#64748B]">Slot baris {placed.length + idx + 1}</span>
                        </div>
                    ))}
                </div>
            </div>

            {pool.length > 0 && (
                <div className="space-y-2.5">
                    <p className="text-muted text-xs font-extrabold">Ketuk baris untuk memindahkan ke editor</p>
                    <div className="space-y-2.5">
                        {pool.map((line) => (
                            <button
                                key={line.id}
                                type="button"
                                disabled={locked}
                                onClick={() => addToEditor(line)}
                                className="cc-pop-in border-[#DCE0EE] hover:border-brand-light text-ink focus-visible:outline-focus flex min-h-12 w-full items-center overflow-x-auto rounded-2xl border-2 bg-white px-4 py-3 text-left font-mono text-sm font-bold whitespace-pre shadow-[0_4px_0_#DCE0EE] transition-[transform,background-color,border-color,box-shadow] duration-150 hover:bg-snow motion-safe:active:translate-y-[3px] active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-50"
                            >
                                {line.text}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </QuestionFrame>
    );
}
