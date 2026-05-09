'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { ReactNode } from 'react';

interface Props {
    id: string;
    children: ReactNode;
    className?: string;
}

export default function SortableCard({ id, children, className }: Props) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        position: 'relative' as const,
        height: '100%',        // stretch to fill grid cell
        display: 'flex',
        flexDirection: 'column' as const,
    };

    return (
        <div ref={setNodeRef} style={style} className={className}>
            {/* Drag handle — only this triggers drag */}
            <div
                {...attributes}
                {...listeners}
                style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    zIndex: 10,
                    cursor: isDragging ? 'grabbing' : 'grab',
                    color: '#4A5C6A',
                    opacity: 0,
                    transition: 'opacity 0.15s',
                    padding: '2px',
                    borderRadius: 4,
                    display: 'flex',
                    alignItems: 'center',
                }}
                className="drag-handle"
            >
                <GripVertical size={14} />
            </div>
            {/* Make child card fill full height */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {children}
            </div>
        </div>
    );
}
