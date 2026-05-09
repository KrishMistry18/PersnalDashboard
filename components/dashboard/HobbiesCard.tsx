'use client';

import { useState, useEffect, Ref } from 'react';
import { Lightbulb, Plus, Trash2, BookMarked, Gamepad2 } from 'lucide-react';
import { getTodayKey } from '@/utils/dateUtils';
import CardControls from './CardControls';

interface Entry {
    id: string;
    date: string;
    type: 'hobby' | 'learning';
    title: string;
    description: string;
    tags: string[];
}

interface Props {
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

const STORAGE_KEY = 'hobbies_learnings';

function load(): Entry[] {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}
function save(entries: Entry[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export default function HobbiesCard({
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin, ref,
}: Props) {
    const [entries, setEntries] = useState<Entry[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [type, setType] = useState<'hobby' | 'learning'>('learning');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [tagInput, setTagInput] = useState('');
    const [filter, setFilter] = useState<'all' | 'hobby' | 'learning'>('all');
    const isCollapsed = collapsed && !pinned;

    useEffect(() => { setEntries(load()); }, []);

    function addEntry() {
        if (!title.trim()) return;
        const tags = tagInput.split(',').map(t => t.trim()).filter(Boolean);
        const entry: Entry = {
            id: Date.now().toString(),
            date: getTodayKey(),
            type, title: title.trim(),
            description: description.trim(),
            tags,
        };
        const updated = [entry, ...entries];
        setEntries(updated);
        save(updated);
        setTitle(''); setDescription(''); setTagInput('');
        setShowForm(false);
    }

    function removeEntry(id: string) {
        const updated = entries.filter(e => e.id !== id);
        setEntries(updated);
        save(updated);
    }

    const filtered = filter === 'all' ? entries : entries.filter(e => e.type === filter);
    const recentCount = entries.filter(e => e.date === getTodayKey()).length;

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(167,139,250,0.12)', borderRadius: 8, padding: '6px' }}>
                        <Lightbulb size={15} style={{ color: '#a78bfa' }} />
                    </div>
                    <span className="section-title" style={{ color: '#a78bfa' }}>Hobbies & Learnings</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge" style={{ background: 'rgba(167,139,250,0.12)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.2)' }}>
                        {recentCount > 0 ? `${recentCount} today` : `${entries.length} total`}
                    </span>
                    <button
                        onClick={() => setShowForm(v => !v)}
                        style={{ background: showForm ? 'rgba(167,139,250,0.15)' : 'rgba(30,58,85,0.4)', border: '1px solid rgba(167,139,250,0.25)', borderRadius: 7, padding: '4px 8px', cursor: 'pointer', color: '#a78bfa', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}
                    >
                        <Plus size={12} /> Add
                    </button>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    {/* Add form */}
                    {showForm && (
                        <div style={{ background: 'rgba(6,13,24,0.6)', border: '1px solid rgba(30,58,85,0.6)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {/* Type toggle */}
                            <div style={{ display: 'flex', gap: 6 }}>
                                {(['learning', 'hobby'] as const).map(t => (
                                    <button key={t} onClick={() => setType(t)}
                                        style={{
                                            flex: 1, padding: '6px 0', borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
                                            background: type === t ? (t === 'learning' ? 'rgba(6,182,212,0.15)' : 'rgba(167,139,250,0.15)') : 'rgba(30,58,85,0.3)',
                                            color: type === t ? (t === 'learning' ? '#06b6d4' : '#a78bfa') : '#4a7a99',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                                        }}>
                                        {t === 'learning' ? <BookMarked size={11} /> : <Gamepad2 size={11} />}
                                        {t === 'learning' ? 'New Learning' : 'Hobby'}
                                    </button>
                                ))}
                            </div>
                            <input className="input-field" placeholder={type === 'learning' ? 'What did you learn?' : 'What hobby did you do?'} value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && addEntry()} />
                            <input className="input-field" placeholder="Brief description (optional)" value={description} onChange={e => setDescription(e.target.value)} />
                            <input className="input-field" placeholder="Tags: react, guitar, cooking (comma separated)" value={tagInput} onChange={e => setTagInput(e.target.value)} />
                            <div style={{ display: 'flex', gap: 8 }}>
                                <button onClick={addEntry} disabled={!title.trim()}
                                    style={{ flex: 1, background: 'linear-gradient(135deg, rgba(167,139,250,0.3), rgba(99,102,241,0.3))', border: '1px solid rgba(167,139,250,0.4)', borderRadius: 8, padding: '8px', cursor: title.trim() ? 'pointer' : 'not-allowed', color: '#a78bfa', fontSize: 13, fontWeight: 600, opacity: title.trim() ? 1 : 0.5 }}>
                                    Save Entry
                                </button>
                                <button onClick={() => setShowForm(false)}
                                    style={{ background: 'rgba(30,58,85,0.4)', border: '1px solid #1e3a55', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', color: '#4a7a99', fontSize: 13 }}>
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Filter tabs */}
                    {entries.length > 0 && (
                        <div style={{ display: 'flex', gap: 6 }}>
                            {(['all', 'learning', 'hobby'] as const).map(f => (
                                <button key={f} onClick={() => setFilter(f)}
                                    style={{ padding: '3px 10px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600, background: filter === f ? 'rgba(167,139,250,0.15)' : 'transparent', color: filter === f ? '#a78bfa' : '#4a7a99' }}>
                                    {f === 'all' ? 'All' : f === 'learning' ? '📚 Learnings' : '🎮 Hobbies'}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Entries list */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                        {filtered.length === 0 ? (
                            <div style={{ textAlign: 'center', color: '#4a7a99', fontSize: 13, padding: '20px 0', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                <Lightbulb size={28} style={{ color: '#1e3a55' }} />
                                <p>Track hobbies and things you learn each day.</p>
                                <button onClick={() => setShowForm(true)}
                                    style={{ background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.25)', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', color: '#a78bfa', fontSize: 12 }}>
                                    Add your first entry
                                </button>
                            </div>
                        ) : (
                            filtered.slice(0, 5).map(entry => (
                                <div key={entry.id} style={{ background: 'rgba(6,13,24,0.5)', border: `1px solid ${entry.type === 'learning' ? 'rgba(6,182,212,0.15)' : 'rgba(167,139,250,0.15)'}`, borderRadius: 10, padding: '10px 12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                                                <span style={{ fontSize: 10, color: entry.type === 'learning' ? '#06b6d4' : '#a78bfa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                                    {entry.type === 'learning' ? '📚' : '🎮'} {entry.type}
                                                </span>
                                                <span style={{ fontSize: 10, color: '#4a7a99' }}>{entry.date}</span>
                                            </div>
                                            <p style={{ color: '#e2f4ff', fontSize: 13, fontWeight: 500, marginBottom: entry.description ? 3 : 0 }}>{entry.title}</p>
                                            {entry.description && <p style={{ color: '#4a7a99', fontSize: 12, lineHeight: 1.4 }}>{entry.description}</p>}
                                            {entry.tags.length > 0 && (
                                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
                                                    {entry.tags.map(tag => (
                                                        <span key={tag} style={{ background: 'rgba(30,58,85,0.6)', color: '#4a7a99', borderRadius: 4, padding: '1px 6px', fontSize: 10 }}>
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <button onClick={() => removeEntry(entry.id)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', padding: 2, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                        {filtered.length > 5 && (
                            <p style={{ fontSize: 11, color: '#4a7a99', textAlign: 'center' }}>+{filtered.length - 5} more entries</p>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
