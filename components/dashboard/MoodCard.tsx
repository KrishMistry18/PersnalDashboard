'use client';

import { Ref } from 'react';
import { Heart } from 'lucide-react';
import { DayData, MOODS } from '@/utils/types';
import CardControls from './CardControls';
import { useGamification } from '@/contexts/GamificationContext';
import { getTodayKey } from '@/utils/dateUtils';

interface Props {
    today: DayData;
    weekData: DayData[];
    onUpdate: (partial: Partial<DayData>) => void;
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

export default function MoodCard({
    today, weekData, onUpdate,
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const selectedMood = MOODS.find(m => m.key === today.mood);
    const isCollapsed = collapsed && !pinned;
    const { awardXP, checkAndAwardCombo } = useGamification();

    function select(key: string) {
        onUpdate({ mood: key });
        const today2 = getTodayKey();
        awardXP('mood_log', today2);
        checkAndAwardCombo(today2);
    }

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(74,92,106,0.3)', borderRadius: 8, padding: '6px' }}>
                        <Heart size={15} style={{ color: '#9BA8AB' }} />
                    </div>
                    <span className="section-title">Mood</span>
                    {selectedMood && (
                        <span className="badge ml-2" style={{ background: selectedMood.color + '20', color: selectedMood.color }}>
                            {selectedMood.label}
                        </span>
                    )}
                </div>
                {onToggleCollapse && onTogglePin && (
                    <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                )}
            </div>

            {!isCollapsed && (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                        {MOODS.map(m => (
                            <button key={m.key} onClick={() => select(m.key)}
                                style={{
                                    padding: '10px 8px', borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s',
                                    background: today.mood === m.key ? m.color + '20' : '#11212D',
                                    border: `1.5px solid ${today.mood === m.key ? m.color + '60' : 'rgba(74,92,106,0.25)'}`,
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                                    transform: today.mood === m.key ? 'scale(1.02)' : 'scale(1)',
                                }}>
                                <span style={{ fontSize: 22 }}>{m.emoji}</span>
                                <span style={{ fontSize: 10, color: today.mood === m.key ? m.color : '#4A5C6A', fontWeight: 500 }}>{m.label}</span>
                            </button>
                        ))}
                    </div>

                    <div>
                        <div className="label" style={{ marginBottom: 8 }}>This week</div>
                        <div style={{ display: 'flex', gap: 6 }}>
                            {weekData.map((d, i) => {
                                const mood = MOODS.find(m => m.key === d.mood);
                                return (
                                    <div key={i} title={mood?.label || 'No entry'}
                                        style={{ flex: 1, textAlign: 'center', fontSize: 16, padding: '4px 0' }}>
                                        {mood ? mood.emoji : <span style={{ color: '#253745', fontSize: 10 }}>•</span>}
                                    </div>
                                );
                            })}
                        </div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 2 }}>
                            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                                <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 9, color: '#4A5C6A' }}>{d}</div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
