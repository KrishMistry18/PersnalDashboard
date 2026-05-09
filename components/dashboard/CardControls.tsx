'use client';

import { Pin, ChevronDown } from 'lucide-react';

interface Props {
    collapsed: boolean;
    pinned: boolean;
    onToggleCollapse: () => void;
    onTogglePin: () => void;
}

export default function CardControls({ collapsed, pinned, onToggleCollapse, onTogglePin }: Props) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <button
                onClick={e => { e.stopPropagation(); onTogglePin(); }}
                title={pinned ? 'Unpin card' : 'Pin card'}
                style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: '3px 4px', borderRadius: 5, display: 'flex', alignItems: 'center',
                    color: pinned ? '#06b6d4' : '#4A5C6A',
                    transition: 'color 0.15s',
                }}
            >
                <Pin size={13} fill={pinned ? '#06b6d4' : 'none'} />
            </button>
            <button
                onClick={e => { e.stopPropagation(); onToggleCollapse(); }}
                title={collapsed ? 'Expand card' : 'Collapse card'}
                style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: '3px 4px', borderRadius: 5, display: 'flex', alignItems: 'center',
                    color: '#4A5C6A', transition: 'color 0.15s, transform 0.2s',
                    transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)',
                }}
            >
                <ChevronDown size={13} />
            </button>
        </div>
    );
}
