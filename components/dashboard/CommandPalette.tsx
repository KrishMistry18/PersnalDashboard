'use client';

import { useEffect, useRef, useState } from 'react';
import {
    Search, Moon, BookOpen, Code2, Dumbbell,
    CheckSquare, Smile, BarChart2, Calendar, Keyboard,
} from 'lucide-react';
import { RefObject } from 'react';

interface CardRefs {
    sleep: RefObject<HTMLDivElement | null>;
    study: RefObject<HTMLDivElement | null>;
    coding: RefObject<HTMLDivElement | null>;
    gym: RefObject<HTMLDivElement | null>;
    habits: RefObject<HTMLDivElement | null>;
    mood: RefObject<HTMLDivElement | null>;
}

interface Props {
    onClose: () => void;
    cardRefs: CardRefs;
    setAnalyticsOpen: (open: boolean) => void;
    setShortcutsOpen: (open: boolean) => void;
    jumpToToday: () => void;
}

function highlightCard(ref: RefObject<HTMLDivElement | null>) {
    const el = ref.current;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('kb-highlight');
    setTimeout(() => el.classList.remove('kb-highlight'), 1500);
}

export default function CommandPalette({
    onClose,
    cardRefs,
    setAnalyticsOpen,
    setShortcutsOpen,
    jumpToToday,
}: Props) {
    const [query, setQuery] = useState('');
    const [activeIdx, setActiveIdx] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    const ACTIONS = [
        { id: 'sleep',     label: 'Log sleep hours',    desc: 'Set hours slept',          icon: Moon,        shortcut: 'S', onSelect: () => { highlightCard(cardRefs.sleep);   onClose(); } },
        { id: 'study',     label: 'Log study hours',    desc: 'Add to study time',         icon: BookOpen,    shortcut: 'T', onSelect: () => { highlightCard(cardRefs.study);   onClose(); } },
        { id: 'coding',    label: 'Log coding hours',   desc: 'Add coding time',           icon: Code2,       shortcut: 'C', onSelect: () => { highlightCard(cardRefs.coding);  onClose(); } },
        { id: 'gym',       label: 'Log workout',        desc: 'Mark gym done today',       icon: Dumbbell,    shortcut: 'G', onSelect: () => { highlightCard(cardRefs.gym);     onClose(); } },
        { id: 'habits',    label: 'Open habits',        desc: 'Check off habits',          icon: CheckSquare, shortcut: 'H', onSelect: () => { highlightCard(cardRefs.habits);  onClose(); } },
        { id: 'mood',      label: 'Set mood',           desc: 'Log how you feel',          icon: Smile,       shortcut: 'M', onSelect: () => { highlightCard(cardRefs.mood);    onClose(); } },
        { id: 'analytics', label: 'Open analytics',    desc: 'View 14-day overview',      icon: BarChart2,   shortcut: 'A', onSelect: () => { setAnalyticsOpen(true);          onClose(); } },
        { id: 'today',     label: 'Jump to today',      desc: 'Reset date to today',       icon: Calendar,    shortcut: '',  onSelect: () => { jumpToToday();                   onClose(); } },
        { id: 'shortcuts', label: 'Show shortcuts',     desc: 'View keyboard shortcuts',   icon: Keyboard,    shortcut: '?', onSelect: () => { setShortcutsOpen(true);          onClose(); } },
    ];

    const filtered = ACTIONS.filter(a => {
        if (!query) return true;
        const q = query.toLowerCase();
        return a.label.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q);
    });

    // Reset active index when filter changes
    useEffect(() => { setActiveIdx(0); }, [query]);

    // Focus input on mount
    useEffect(() => { inputRef.current?.focus(); }, []);

    // Keyboard navigation
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (e.key === 'Escape') { onClose(); return; }
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIdx(i => Math.min(i + 1, filtered.length - 1));
            }
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIdx(i => Math.max(i - 1, 0));
            }
            if (e.key === 'Enter') {
                e.preventDefault();
                filtered[activeIdx]?.onSelect();
            }
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [filtered, activeIdx, onClose]);

    // Scroll active item into view
    useEffect(() => {
        const list = listRef.current;
        if (!list) return;
        const item = list.children[activeIdx] as HTMLElement;
        item?.scrollIntoView({ block: 'nearest' });
    }, [activeIdx]);

    return (
        <div
            className="fixed inset-0 z-[400] flex items-start justify-center pt-[15vh] px-4"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}
            onClick={onClose}
        >
            <div
                className="w-full max-w-lg animate-fade-in"
                style={{
                    background: '#0d1e30',
                    border: '1px solid #1e3a55',
                    borderRadius: 16,
                    overflow: 'hidden',
                    boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
                }}
                onClick={e => e.stopPropagation()}
            >
                {/* Search input */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: '1px solid #1e3a55' }}>
                    <Search size={16} style={{ color: '#4a7a99', flexShrink: 0 }} />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search actions..."
                        style={{
                            flex: 1, background: 'transparent', border: 'none', outline: 'none',
                            color: '#e2f4ff', fontSize: 15, fontFamily: 'inherit',
                        }}
                    />
                    {query && (
                        <button onClick={() => setQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', padding: 0, fontSize: 12 }}>
                            Clear
                        </button>
                    )}
                </div>

                {/* Results */}
                <div ref={listRef} style={{ maxHeight: 360, overflowY: 'auto', padding: '6px' }}>
                    {filtered.length === 0 ? (
                        <div style={{ padding: '24px', textAlign: 'center', color: '#4a7a99', fontSize: 13 }}>
                            No actions found
                        </div>
                    ) : (
                        filtered.map((action, idx) => {
                            const Icon = action.icon;
                            const isActive = idx === activeIdx;
                            return (
                                <button
                                    key={action.id}
                                    onClick={action.onSelect}
                                    onMouseEnter={() => setActiveIdx(idx)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 12, width: '100%',
                                        padding: '10px 12px', borderRadius: 10, cursor: 'pointer',
                                        background: isActive ? '#1a3048' : 'transparent',
                                        border: 'none', textAlign: 'left', transition: 'background 0.1s',
                                    }}
                                >
                                    <div style={{
                                        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                                        background: '#0c2d4a', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    }}>
                                        <Icon size={15} style={{ color: '#06b6d4' }} />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ color: '#e2f4ff', fontSize: 13, fontWeight: 500 }}>{action.label}</div>
                                        <div style={{ color: '#4a7a99', fontSize: 11, marginTop: 1 }}>{action.desc}</div>
                                    </div>
                                    {action.shortcut && (
                                        <kbd style={{
                                            background: '#0c2d4a', border: '1px solid #1e3a55',
                                            borderRadius: 5, padding: '2px 7px', fontSize: 11,
                                            fontWeight: 700, color: '#06b6d4', fontFamily: 'monospace',
                                        }}>
                                            {action.shortcut}
                                        </kbd>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Footer */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px',
                    borderTop: '1px solid #1e3a55', color: '#4a7a99', fontSize: 11,
                }}>
                    <span><kbd style={{ background: '#0c2d4a', border: '1px solid #1e3a55', borderRadius: 4, padding: '1px 5px', color: '#4a7a99', fontFamily: 'monospace' }}>↑↓</kbd> navigate</span>
                    <span><kbd style={{ background: '#0c2d4a', border: '1px solid #1e3a55', borderRadius: 4, padding: '1px 5px', color: '#4a7a99', fontFamily: 'monospace' }}>↵</kbd> select</span>
                    <span><kbd style={{ background: '#0c2d4a', border: '1px solid #1e3a55', borderRadius: 4, padding: '1px 5px', color: '#4a7a99', fontFamily: 'monospace' }}>Esc</kbd> close</span>
                </div>
            </div>
        </div>
    );
}
