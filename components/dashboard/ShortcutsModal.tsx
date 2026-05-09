'use client';

import { useEffect } from 'react';
import { X, Keyboard } from 'lucide-react';

interface Props {
    onClose: () => void;
}

const SHORTCUTS = [
    { key: 'S', action: 'Scroll to Sleep card' },
    { key: 'T', action: 'Scroll to Study card' },
    { key: 'C', action: 'Scroll to Coding card' },
    { key: 'G', action: 'Scroll to Gym card' },
    { key: 'H', action: 'Scroll to Habits card' },
    { key: 'M', action: 'Scroll to Mood card' },
    { key: 'A', action: 'Open Analytics overlay' },
    { key: '?', action: 'Show this shortcuts help' },
    { key: 'Ctrl K', action: 'Open command palette' },
    { key: 'Esc', action: 'Close any open modal' },
];

export default function ShortcutsModal({ onClose }: Props) {
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === 'Escape') onClose();
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-[300] flex items-center justify-center p-4"
            style={{ background: 'rgba(6,20,27,0.85)', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }}
            onClick={onClose}
        >
            <div
                className="w-full max-w-md animate-fade-in"
                style={{
                    background: '#0d1e30',
                    border: '1px solid #1e3a55',
                    borderRadius: 16,
                    padding: '24px',
                    boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
                }}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ background: 'rgba(6,182,212,0.15)', borderRadius: 8, padding: 6 }}>
                            <Keyboard size={16} style={{ color: '#06b6d4' }} />
                        </div>
                        <span style={{ color: '#e2f4ff', fontWeight: 700, fontSize: 16 }}>Keyboard shortcuts</span>
                    </div>
                    <button
                        onClick={onClose}
                        style={{ background: 'rgba(74,92,106,0.25)', border: '1px solid #1e3a55', borderRadius: 8, padding: '4px 8px', cursor: 'pointer', color: '#4a7a99', display: 'flex', alignItems: 'center' }}
                    >
                        <X size={14} />
                    </button>
                </div>

                {/* Shortcuts grid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {SHORTCUTS.map(({ key, action }) => (
                        <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', borderRadius: 8, background: 'rgba(255,255,255,0.02)' }}>
                            <span style={{ color: '#4a7a99', fontSize: 13 }}>{action}</span>
                            <kbd style={{
                                background: '#0c2d4a',
                                border: '1px solid #1e3a55',
                                borderRadius: 6,
                                padding: '2px 8px',
                                fontSize: 12,
                                fontWeight: 700,
                                color: '#06b6d4',
                                fontFamily: 'monospace',
                                whiteSpace: 'nowrap',
                            }}>
                                {key}
                            </kbd>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: 16, fontSize: 11, color: '#4a7a99', textAlign: 'center' }}>
                    Shortcuts are disabled while typing in input fields
                </div>
            </div>
        </div>
    );
}
