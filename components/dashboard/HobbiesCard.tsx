'use client';

import { useState, useEffect, Ref } from 'react';
import { Lightbulb, Plus, X, BookMarked, Gamepad2, Music, Palette } from 'lucide-react';
import { getTodayKey } from '@/utils/dateUtils';
import { useGamification } from '@/contexts/GamificationContext';
import CardControls from './CardControls';

interface HobbyEntry {
    id: string;
    text: string;
    category: 'learned' | 'hobby' | 'idea' | 'other';
    date: string;
}

interface Props {
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

const CATEGORIES = [
    { key: 'learned', label: 'Learned', icon: BookMarked, color: '#06b6d4' },
    { key: 'hobby',   label: 'Hobby',   icon: Gamepad2,   color: '#a78bfa' },
    { key: 'idea',    label: 'Idea',    icon: Lightbulb,  color: '#f59e0b' },
    { key: 'other',   label: 'Other',   icon: Palette,    color: '#34d399' },
] as const;

type Category = typeof CATEGORIES[number]['key'];

const STORAGE_KEY = 'hobbies_entries';

function loadEntries(): HobbyEntry[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

function saveEntries(entries: HobbyEntry[]) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch { /* ignore */ }
}

export default function HobbiesCard({
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const [entries, setEntries] = useState<HobbyEntry[]>([]);
    const [inputText, setInputText] = useState('');
    const [selectedCat, setSelectedCat] = useState<Category>('learned');
    const [filter, setFilter] = useState<Category | 'all'>('all');
    const isCollapsed = collapsed && !pinned;
    const { awardXP } = useGamification();

    useEffect(() => { setEntries(loadEntries()); }, []);

    function addEntry() {
        const text = inputText.trim();
        if (!text) return;
        const todayKey = getTodayKey();
        const newEntry: HobbyEntry = {
            id: Date.now().toString(),
            text,
            category: selectedCat,
            date: todayKey,
        };
        const updated = [newEntry, ...entries];
        setEntries(updated);
        saveEntries(updated);
        setInputText('');
        // Award XP for logging a hobby/learning (once per day, deduped)
        awardXP('hobby_log', todayKey);
    }

    function removeEntry(id: string) {
        const updated = entries.filter(e => e.id !== id);
        setEntries(updated);
        saveEntries(updated);
    }

    const filtered = filter === 'all' ? entries : entries.filter(e => e.category === filter);
    const todayCount = entries.filter(e => e.date === getTodayKey()).length;

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(245,158,11,0.15)', borderRadius: 8, padding: '6px' }}>
                        <Lightbulb size={15} style={{ color: '#f59e0b' }} />
                    </div>
                    <span className="section-title">Hobbies & Learnings</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge" style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>
                        {todayCount} today
                    </span>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    {/* Category selector */}
                    <div style={{ display: 'flex', gap: 6 }}>
                        {CATEGORIES.map(cat => {
                            const Icon = cat.icon;
                            const active = selectedCat === cat.key;
                            return (
                                <button key={cat.key} onClick={() => setSelectedCat(cat.key)}
                                    style={{
                                        flex: 1, padding: '6px 4px', borderRadius: 8, border: `1px solid ${active ? cat.color + '50' : 'rgba(30,58,85,0.6)'}`,
                                        background: active ? cat.color + '15' : 'rgba(6,13,24,0.5)',
                                        cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, transition: 'all 0.15s',
                                    }}>
                                    <Icon size={13} style={{ color: active ? cat.color : '#4a7a99' }} />
                                    <span style={{ fontSize: 9, color: active ? cat.color : '#4a7a99', fontWeight: 600, letterSpacing: '0.04em' }}>{cat.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Input */}
                    <div style={{ display: 'flex', gap: 8 }}>
                        <input
                            className="input-field"
                            placeholder={selectedCat === 'learned' ? 'What did you learn today?' : selectedCat === 'hobby' ? 'What hobby did you work on?' : selectedCat === 'idea' ? 'Capture an idea...' : 'Add an entry...'}
                            value={inputText}
                            onChange={e => setInputText(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && addEntry()}
                        />
                        <button onClick={addEntry}
                            style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, padding: '0 12px', cursor: 'pointer', color: '#f59e0b', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                            <Plus size={16} />
                        </button>
                    </div>

                    {/* Filter tabs */}
                    {entries.length > 0 && (
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {(['all', ...CATEGORIES.map(c => c.key)] as const).map(f => (
                                <button key={f} onClick={() => setFilter(f)}
                                    style={{
                                        padding: '3px 10px', borderRadius: 999, fontSize: 11, cursor: 'pointer', border: 'none',
                                        background: filter === f ? 'rgba(245,158,11,0.15)' : 'rgba(30,58,85,0.3)',
                                        color: filter === f ? '#f59e0b' : '#4a7a99', fontWeight: filter === f ? 600 : 400,
                                        transition: 'all 0.15s',
                                    }}>
                                    {f === 'all' ? 'All' : CATEGORIES.find(c => c.key === f)?.label}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Entries list */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, overflowY: 'auto', maxHeight: 220 }}>
                        {filtered.length === 0 ? (
                            <div style={{ textAlign: 'center', color: '#4a7a99', fontSize: 13, padding: '20px 0', fontStyle: 'italic' }}>
                                {entries.length === 0 ? 'Start logging what you learn and enjoy!' : 'No entries in this category.'}
                            </div>
                        ) : (
                            filtered.map(entry => {
                                const cat = CATEGORIES.find(c => c.key === entry.category)!;
                                const Icon = cat.icon;
                                const isToday = entry.date === getTodayKey();
                                return (
                                    <div key={entry.id} style={{
                                        display: 'flex', alignItems: 'flex-start', gap: 10,
                                        background: 'rgba(6,13,24,0.5)', border: `1px solid ${isToday ? cat.color + '25' : 'rgba(30,58,85,0.4)'}`,
                                        borderRadius: 10, padding: '9px 12px',
                                    }}>
                                        <Icon size={13} style={{ color: cat.color, flexShrink: 0, marginTop: 2 }} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ color: '#e2f4ff', fontSize: 13, lineHeight: 1.4, margin: 0 }}>{entry.text}</p>
                                            <p style={{ color: '#4a7a99', fontSize: 10, marginTop: 3 }}>
                                                {isToday ? 'Today' : entry.date} · {cat.label}
                                            </p>
                                        </div>
                                        <button onClick={() => removeEntry(entry.id)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', padding: 0, flexShrink: 0, display: 'flex', alignItems: 'center', opacity: 0.6 }}>
                                            <X size={12} />
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Stats footer */}
                    {entries.length > 0 && (
                        <div style={{ display: 'flex', gap: 12, paddingTop: 8, borderTop: '1px solid rgba(30,58,85,0.4)', flexWrap: 'wrap' }}>
                            {CATEGORIES.map(cat => {
                                const count = entries.filter(e => e.category === cat.key).length;
                                if (count === 0) return null;
                                return (
                                    <span key={cat.key} style={{ fontSize: 11, color: cat.color, display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <cat.icon size={10} /> {count} {cat.label}
                                    </span>
                                );
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
