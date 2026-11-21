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
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react';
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

function SortableLine({
    line,
    index,
    total,
    locked,
    onMove,
}: {
    line: CodeLine;
    index: number;
    total: number;
    locked: boolean;
    onMove: (index: number, direction: -1 | 1) => void;
}) {
    const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
        id: line.id,
        disabled: locked,
    });

    return (
        <li
            ref={setNodeRef}
            style={{
                transform: CSS.Transform.toString(transform),
                transition,
            }}
            className={cn('flex items-stretch gap-2', isDragging && 'relative z-10')}
        >
            <button
                type="button"
                ref={setActivatorNodeRef}
                disabled={locked}
                aria-label={`Seret baris ${index + 1}`}
                className="border-line text-muted flex w-11 shrink-0 touch-none items-center justify-center rounded-xl border bg-white disabled:opacity-40"
                {...attributes}
                {...listeners}
            >
                <GripVertical className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="border-editor-line bg-editor min-w-0 flex-1 overflow-x-auto rounded-xl border px-3 py-2">
                <code className="block font-mono text-sm whitespace-pre text-[#E6E9F5]">{line.text}</code>
            </div>
            <div className="flex shrink-0 flex-col gap-1">
                <button
                    type="button"
                    aria-label={`Naikkan baris ${index + 1}`}
                    disabled={locked || index === 0}
                    onClick={() => onMove(index, -1)}
                    className="border-line text-ink focus-visible:outline-focus flex h-11 w-11 items-center justify-center rounded-xl border bg-white focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-40"
                >
                    <ChevronUp className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    aria-label={`Turunkan baris ${index + 1}`}
                    disabled={locked || index === total - 1}
                    onClick={() => onMove(index, 1)}
                    className="border-line text-ink focus-visible:outline-focus flex h-11 w-11 items-center justify-center rounded-xl border bg-white focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-40"
                >
                    <ChevronDown className="h-5 w-5" aria-hidden="true" />
                </button>
            </div>
        </li>
    );
}

export function ArrangeCode({ question, locked, result, onSubmit, level, terms, onOpenTranslation }: QuestionComponentProps) {
    const [lines, setLines] = useState(() => shuffleLines(question.options ?? []));
    const sensors = useSensors(
        useSensor(MousePointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(TouchSensor, { activationConstraint: { distance: 10 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    function move(index: number, direction: -1 | 1) {
        if (locked) {
            return;
        }

        const target = index + direction;

        if (target < 0 || target >= lines.length) {
            return;
        }

        setLines((current) => {
            const next = [...current];
            const moving = next[index];
            const destination = next[target];

            if (moving === undefined || destination === undefined) {
                return current;
            }

            next[index] = destination;
            next[target] = moving;

            return next;
        });
    }

    function onDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (!over || active.id === over.id) {
            return;
        }

        setLines((current) => {
            const from = current.findIndex((line) => line.id === active.id);
            const to = current.findIndex((line) => line.id === over.id);

            if (from < 0 || to < 0) {
                return current;
            }

            return arrayMove(current, from, to);
        });
    }

    return (
        <QuestionFrame
            footer={
                result === null ? (
                    <CheckBar disabled={locked || lines.length === 0} onClick={() => onSubmit({ position: lines.map((line) => line.text) })} />
                ) : undefined
            }
        >
            <QuestionPrompt question={question} level={level} terms={terms} onOpenTranslation={onOpenTranslation} />
            <p className="text-muted text-sm font-semibold">
                Susun baris dari atas ke bawah. Seret gagang di kiri, atau pakai tombol naik dan turun.
            </p>
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                accessibility={{
                    screenReaderInstructions: {
                        draggable:
                            'Untuk mengangkat baris, tekan spasi. Pindahkan dengan tombol panah atas dan bawah. Tekan spasi lagi untuk meletakkan. Tombol naik dan turun juga bisa dipakai.',
                    },
                }}
                onDragEnd={onDragEnd}
            >
                <SortableContext items={lines.map((line) => line.id)} strategy={verticalListSortingStrategy}>
                    <ol className="space-y-2">
                        {lines.map((line, index) => (
                            <SortableLine key={line.id} line={line} index={index} total={lines.length} locked={locked} onMove={move} />
                        ))}
                    </ol>
                </SortableContext>
            </DndContext>
        </QuestionFrame>
    );
}
