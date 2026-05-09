'use client';

import { useState, useEffect, useRef, Ref } from 'react';
import { Heart, Shuffle } from 'lucide-react';
import { getTodayKey } from '@/utils/dateUtils';
import { useGamification } from '@/contexts/GamificationContext';
import CardControls from './CardControls';

interface GratitudeData {
    text: string;
    promptIndex: number;
}

interface Props {
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

const PROMPTS = [
    'What made you smile today?',
    'Name 3 things you\'re grateful for right now.',
    'What\'s one small win from today?',
    'Who helped you recently and how?',
    'What\'s something you\'re looking forward to?',
    'Describe a moment today where you felt at peace.',
    'What did you learn today, big or small?',
    'What\'s one thing your body did well today?',
    'Write about something that challenged you today.',
    'What would you tell your past self this morning?',
    'What\'s a simple pleasure you enjoyed today?',
    'Who in your life are you most grateful for right now?',
    'What\'s one habit you\'re proud of keeping?',
    'Describe something beautiful you noticed today.',
    'What\'s a skill you\'re developing that excites you?',
    'What\'s one thing that went better than expected?',
    'Write about a person who inspires you and why.',
    'What\'s something you take for granted that you appreciate today?',
    'What\'s a recent memory that makes you feel warm?',
    'What\'s one thing you\'d like to do more of?',
    'What\'s a challenge that made you stronger?',
    'What\'s something kind someone did for you recently?',
    'What\'s one goal you\'re making progress on?',
    'Describe a moment this week when you felt proud.',
    'What\'s something in nature you\'re grateful for?',
    'What\'s a book, song, or show that lifted your mood?',
    'What\'s one thing about your home you appreciate?',
    'What\'s a conversation that meant something to you recently?',
    'What\'s one way you grew as a person this week?',
    'What\'s something you\'re excited to work on tomorrow?',
];

function getDayOfYear(): number {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function GratitudeCard({
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const todayKey = getTodayKey();
    const [text, setText] = useState('');
    const [promptIndex, setPromptIndex] = useState(() => getDayOfYear() % PROMPTS.length);
    const [savedState, setSavedState] = useState<'idle' | 'saved'>('idle');
    const autoSaveTimer = useRef<NodeJS.Timeout | null>(null);
    const isCollapsed = collapsed && !pinned;
    const { awardXP } = useGamification();

    // Load today's data on mount / date change
    useEffect(() => {
        try {
            const raw = localStorage.getItem(`gratitude_${todayKey}`);
            if (raw) {
                const parsed: GratitudeData = JSON.parse(raw);
                setText(parsed.text ?? '');
                setPromptIndex(parsed.promptIndex ?? getDayOfYear() % PROMPTS.length);
            } else {
                setText('');
                setPromptIndex(getDayOfYear() % PROMPTS.length);
            }
        } catch {
            setText('');
        }
        setSavedState('idle');
    }, [todayKey]);

    function persist(newText: string, newPromptIndex: number) {
        localStorage.setItem(`gratitude_${todayKey}`, JSON.stringify({ text: newText, promptIndex: newPromptIndex }));
    }

    function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
        const val = e.target.value;
        setText(val);
        setSavedState('idle');

        if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
        autoSaveTimer.current = setTimeout(() => {
            persist(val, promptIndex);
            setSavedState('saved');
            setTimeout(() => setSavedState('idle'), 2000);
            // Award XP for writing gratitude (once per day, deduped)
            if (val.trim().length > 10) {
                awardXP('gratitude_log', todayKey);
            }
        }, 1500);
    }

    function shufflePrompt() {
        let next = Math.floor(Math.random() * PROMPTS.length);
        if (next === promptIndex) next = (next + 1) % PROMPTS.length;
        setPromptIndex(next);
        persist(text, next);
    }

    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(52,211,153,0.12)', borderRadius: 8, padding: '6px' }}>
                        <Heart size={15} style={{ color: '#34d399' }} />
                    </div>
                    <span className="section-title">Gratitude</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {savedState === 'saved' ? (
                        <span className="badge" style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399' }}>
                            ✓ Saved
                        </span>
                    ) : (
                        <span className="badge" style={{ background: 'rgba(74,122,153,0.15)', color: '#4a7a99' }}>
                            {text.trim() ? 'Unsaved' : 'Empty'}
                        </span>
                    )}
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    {/* Prompt box */}
                    <div style={{
                        background: '#0c2d4a', borderRadius: 10, padding: '12px 14px',
                        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10,
                        border: '1px solid #1e3a55',
                    }}>
                        <p style={{ color: '#e2f4ff', fontSize: 13, fontStyle: 'italic', lineHeight: 1.5, flex: 1, margin: 0 }}>
                            {PROMPTS[promptIndex]}
                        </p>
                        <button
                            onClick={shufflePrompt}
                            title="New prompt"
                            style={{
                                background: 'none', border: 'none', cursor: 'pointer',
                                color: '#4a7a99', padding: '2px', flexShrink: 0,
                                display: 'flex', alignItems: 'center',
                                transition: 'color 0.15s',
                            }}
                        >
                            <Shuffle size={13} />
                        </button>
                    </div>

                    {/* Textarea */}
                    <div style={{ position: 'relative' }}>
                        <textarea
                            value={text}
                            onChange={handleChange}
                            placeholder="Write your thoughts…"
                            rows={4}
                            style={{
                                width: '100%', resize: 'none',
                                background: 'rgba(17,33,45,0.9)', border: '1px solid #1e3a55',
                                borderRadius: 10, padding: '10px 12px', color: '#e2f4ff',
                                fontSize: 13, lineHeight: 1.7,
                                fontFamily: 'Inter, system-ui, sans-serif',
                                outline: 'none', transition: 'border-color 0.2s',
                            }}
                            onFocus={e => { e.target.style.borderColor = '#34d399'; }}
                            onBlur={e => { e.target.style.borderColor = '#1e3a55'; }}
                        />
                        <span style={{
                            position: 'absolute', bottom: 8, right: 10,
                            fontSize: 10, color: '#4a7a99', pointerEvents: 'none',
                        }}>
                            {wordCount} words
                        </span>
                    </div>

                    <div style={{ fontSize: 11, color: '#4a7a99' }}>
                        💡 Auto-saves after 1.5s of inactivity
                    </div>
                </>
            )}
        </div>
    );
}
