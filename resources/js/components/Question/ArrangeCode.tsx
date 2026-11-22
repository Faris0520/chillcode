import { CheckBar, QuestionFrame, QuestionPrompt } from '@/components/Question/QuestionFrame';
import { type QuestionComponentProps } from '@/components/Question/types';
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
import { X } from 'lucide-react';
import { useState, type PointerEvent as ReactPointerEvent } from 'react';

interface CodeLine {
    id: string;
    text: string;
}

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
    const tokens = code.split(/("[^"]*"|'[^']*')/g);

    return tokens.map((token, idx) => {
        if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
            return (
                <span key={idx} className="text-[#86EFAC]">
                    {token}
                </span>
            );
        }

        return <span key={idx}>{token}</span>;
    });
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
                'border-editor-line bg-editor-raised flex min-h-12 items-center gap-3 rounded-xl border px-3.5 py-2.5 shadow-xs',
                isDragging && 'relative z-10 ring-2 ring-[#7CC4FF]',
            )}
        >
            <span className="w-4 shrink-0 font-mono text-xs text-[#64748B] select-none">{slotNumber}</span>
            <button
                type="button"
                disabled={locked}
                onClick={() => onRemove(line.id)}
                className="min-w-0 flex-1 touch-none overflow-x-auto text-left font-mono text-sm whitespace-pre text-[#7CC4FF]"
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
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#9AA3C7] hover:bg-white/10 hover:text-white"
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

        setPlaced((current) => current.filter((item) => item.id !== id));
        setPool((current) => [...current, target]);
    }

    function onDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (!over || active.id === over.id) {
            return;
        }

        setPlaced((current) => {
            const from = current.findIndex((line) => line.id === active.id);
            const to = current.findIndex((line) => line.id === over.id);

            if (from < 0 || to < 0) {
                return current;
            }

            return arrayMove(current, from, to);
        });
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

            <div className="border-editor-line bg-editor overflow-hidden rounded-2xl border shadow-sm">
                <div className="border-editor-line flex items-center justify-between border-b px-4 py-2.5">
                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" aria-hidden="true" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" aria-hidden="true" />
                        <span className="ml-2 font-mono text-xs font-semibold text-[#9AA3C7]">main.py</span>
                    </div>
                    <span className="font-mono text-[11px] font-bold tracking-wider text-[#9AA3C7] uppercase">PYTHON</span>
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
                            className="flex min-h-12 items-center gap-3 rounded-xl border-2 border-dashed border-[#2A3555] px-3.5 py-2.5"
                        >
                            <span className="w-4 shrink-0 font-mono text-xs text-[#64748B] select-none">{placed.length + idx + 1}</span>
                            <span className="text-xs text-[#475569]"></span>
                        </div>
                    ))}
                </div>
            </div>

            {pool.length > 0 && (
                <div className="space-y-2.5">
                    <p className="text-muted text-xs font-black tracking-wider uppercase">Ketuk atau seret baris ke editor</p>
                    <div className="space-y-2.5">
                        {pool.map((line) => (
                            <button
                                key={line.id}
                                type="button"
                                disabled={locked}
                                onClick={() => addToEditor(line)}
                                className="border-line text-ink focus-visible:outline-focus flex min-h-12 w-full items-center overflow-x-auto rounded-2xl border-2 bg-white px-4 py-3 text-left font-mono text-sm font-semibold whitespace-pre shadow-[0_3px_0_#E2E6F2] transition-all hover:bg-[#FAFBFD] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-50"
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
