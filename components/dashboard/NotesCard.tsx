'use client';

import { useState, useEffect, useRef, Ref } from 'react';
import { FileText, Save } from 'lucide-react';
import { DayData } from '@/utils/types';
import { getTodayKey } from '@/utils/dateUtils';
import { callGemini, hasApiKey } from '@/utils/gemini';
import CardControls from './CardControls';

interface Props {
    today: DayData;
    onUpdate: (partial: Partial<DayData>) => void;
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

export default function NotesCard({
    today, onUpdate,
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const [text, setText] = useState(today.notes || '');
    const [saved, setSaved] = useState(true);
    const [tags, setTags] = useState<string[]>([]);
    const [tagging, setTagging] = useState(false);
    const isCollapsed = collapsed && !pinned;
    const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);
    const tagTimer = useRef<NodeJS.Timeout | null>(null);

    const todayKey = getTodayKey();
    const tagCacheKey = `notes_tags_${todayKey}`;

    // Load today's note and tags
    useEffect(() => {
        setText(today.notes || '');
        try {
            const cached = localStorage.getItem(tagCacheKey);
            if (cached) setTags(JSON.parse(cached));
        } catch { setTags([]); }
    }, [today.notes, tagCacheKey]);

    async function fetchTags(noteText: string) {
        if (!hasApiKey() || noteText.length <= 20) return;
        try {
            const cached = localStorage.getItem(tagCacheKey);
            if (cached) { setTags(JSON.parse(cached)); return; }
        } catch { /* ignore */ }

        setTagging(true);
        try {
            const prompt = `Read this daily journal note and return ONLY a JSON array of 3-5 short lowercase tags (1-2 words each) that describe the mood, energy, or themes. Example: ["productive","low energy","social","focused"]. Return raw JSON only, no markdown, no explanation. Note: ${noteText}`;
            const result = await callGemini(prompt);
            // Strip markdown code fences if present
            const clean = result.trim().replace(/^```json?\s*/i, '').replace(/```\s*$/, '').trim();
            const parsed: string[] = JSON.parse(clean);
            if (Array.isArray(parsed)) {
                setTags(parsed.slice(0, 5));
                try { localStorage.setItem(tagCacheKey, JSON.stringify(parsed.slice(0, 5))); } catch { /* ignore */ }
            }
        } catch { /* silently skip on parse error */ }
        finally { setTagging(false); }
    }

    function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
        const val = e.target.value;
        setText(val);
        setSaved(false);

        // Auto-save debounce
        if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
        autoSaveTimer.current = setTimeout(() => {
            onUpdate({ notes: val });
            setSaved(true);
            // After save, fetch tags if no tags yet
            if (hasApiKey() && val.length > 20) {
                if (tagTimer.current) clearTimeout(tagTimer.current);
                tagTimer.current = setTimeout(() => fetchTags(val), 500);
            }
        }, 1500);
    }

    function handleSave() {
        if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
        onUpdate({ notes: text });
        setSaved(true);
    }

    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(74,92,106,0.3)', borderRadius: 8, padding: '6px' }}>
                        <FileText size={15} style={{ color: '#9BA8AB' }} />
                    </div>
                    <span className="section-title">Daily Notes</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 10, color: '#4A5C6A' }}>{wordCount} words</span>
                    <button onClick={handleSave}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 4, padding: '4px 9px', borderRadius: 7, cursor: 'pointer', fontSize: 11,
                            background: saved ? 'rgba(17,33,45,0.9)' : 'rgba(74,92,106,0.2)', border: `1px solid ${saved ? '#4A5C6A40' : '#4A5C6A'}`,
                            color: saved ? '#4A5C6A' : '#9BA8AB', transition: 'all 0.2s'
                        }}>
                        <Save size={10} />
                        {saved ? 'Saved' : 'Save'}
                    </button>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    <textarea
                        value={text}
                        onChange={handleChange}
                        placeholder={`Quick thoughts, reflections, ideas for today...\n\nUse this as your daily brain dump. What did you learn? What will you do tomorrow? What are you grateful for?`}
                        style={{
                            width: '100%', resize: 'none', minHeight: 180,
                            background: 'rgba(17,33,45,0.9)', border: '1px solid #4A5C6A40',
                            borderRadius: 10, padding: '12px', color: '#CCD0CF', fontSize: 13, lineHeight: 1.7,
                            fontFamily: 'Inter, system-ui, sans-serif', outline: 'none', transition: 'border-color 0.2s, background 0.2s'
                        }}
                        onFocus={e => { e.target.style.borderColor = '#9BA8AB'; e.target.style.background = '#11212D'; }}
                        onBlur={e => { e.target.style.borderColor = '#4A5C6A40'; e.target.style.background = 'rgba(17,33,45,0.9)'; }}
                    />

                    {/* AI Tags */}
                    {hasApiKey() && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minHeight: 22 }}>
                            {tagging ? (
                                <span style={{ fontSize: 11, color: '#4a7a99', fontStyle: 'italic' }}>Tagging...</span>
                            ) : tags.length > 0 ? (
                                tags.map(tag => (
                                    <span key={tag} style={{
                                        background: '#1a3048', color: '#06b6d4',
                                        border: '1px solid #1e3a55', borderRadius: 999,
                                        padding: '2px 8px', fontSize: 11,
                                    }}>
                                        {tag}
                                    </span>
                                ))
                            ) : null}
                        </div>
                    )}

                    <div style={{ fontSize: 11, color: '#4A5C6A' }}>
                        💡 Tip: Auto-saves after 1.5s of inactivity
                    </div>
                </>
            )}
        </div>
    );
}
