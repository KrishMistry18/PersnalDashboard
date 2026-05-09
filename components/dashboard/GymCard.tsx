'use client';

import { useState, Ref } from 'react';
import { Dumbbell, Flame, CheckCircle2, Circle } from 'lucide-react';
import { DayData } from '@/utils/types';
import { getWeekKeys, getTodayKey } from '@/utils/dateUtils';
import CardControls from './CardControls';
import { useGamification } from '@/contexts/GamificationContext';
import { useGoalSuggestion } from '@/hooks/useGoalSuggestion';
import GoalSuggestionBox from '@/components/ui/GoalSuggestionBox';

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

const WORKOUT_TYPES = ['Chest', 'Back', 'Legs', 'Arms', 'Shoulders', 'Cardio', 'Full Body', 'Rest Day'];

export default function GymCard({
    today: t, weekData: wd, onUpdate,
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const [notes, setNotes] = useState(t.workoutNotes || '');
    const isCollapsed = collapsed && !pinned;
    const { awardXP, checkAndAwardCombo } = useGamification();
    const { suggestion, loading: suggLoading, fetchSuggestion, dismiss } = useGoalSuggestion('gym');

    const weekKeys = getWeekKeys();
    let streak = 0;
    for (let i = wd.length - 1; i >= 0; i--) {
        if (wd[i].workout) streak++;
        else break;
    }

    const weekWorkouts = wd.filter(d => d.workout).length;

    function toggleWorkout() {
        const newVal = !t.workout;
        onUpdate({ workout: newVal });
        if (newVal) {
            const today = getTodayKey();
            awardXP('gym_done', today);
            checkAndAwardCombo(today);
        }
    }

    function saveNotes() {
        onUpdate({ workoutNotes: notes });
    }

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(74,92,106,0.3)', borderRadius: 8, padding: '6px' }}>
                        <Dumbbell size={15} style={{ color: '#9BA8AB' }} />
                    </div>
                    <span className="section-title">Gym / Health</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {streak > 0 && (
                        <span className="badge" style={{ background: 'rgba(74,92,106,0.25)', color: '#CCD0CF' }}>
                            <Flame size={10} /> {streak} streak
                        </span>
                    )}
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    <button
                        onClick={toggleWorkout}
                        style={{
                            display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px',
                            background: t.workout ? 'rgba(74,92,106,0.3)' : '#11212D',
                            border: `1px solid ${t.workout ? '#4A5C6A' : 'rgba(74,92,106,0.2)'}`,
                            borderRadius: 10, cursor: 'pointer', width: '100%', transition: 'all 0.2s'
                        }}>
                        {t.workout
                            ? <CheckCircle2 size={18} style={{ color: '#CCD0CF' }} />
                            : <Circle size={18} style={{ color: '#4A5C6A' }} />}
                        <div style={{ textAlign: 'left' }}>
                            <div style={{ color: t.workout ? '#CCD0CF' : '#9BA8AB', fontWeight: 600, fontSize: 13 }}>
                                {t.workout ? 'Workout done! 💪' : "Mark today's workout"}
                            </div>
                            <div style={{ color: '#4A5C6A', fontSize: 11 }}>{weekWorkouts}/7 workouts this week</div>
                        </div>
                    </button>

                    <GoalSuggestionBox
                        suggestion={suggestion}
                        loading={suggLoading}
                        onFetch={() => fetchSuggestion(wd.map(d => d.workout))}
                        onDismiss={dismiss}
                    />

                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <span style={{ color: '#4A5C6A', fontSize: 11, width: 60 }}>This week</span>
                        <div style={{ display: 'flex', gap: 4 }}>
                            {wd.map((d, i) => (
                                <div key={i} title={weekKeys[i]} style={{
                                    width: 20, height: 20, borderRadius: 5,
                                    background: d.workout ? '#9BA8AB' : '#11212D',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9,
                                    border: `1px solid ${d.workout ? '#4A5C6A' : 'rgba(74,92,106,0.2)'}`,
                                    color: d.workout ? '#06141B' : '#4A5C6A'
                                }}>
                                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {WORKOUT_TYPES.map(type => (
                            <button key={type} onClick={() => setNotes(type)}
                                style={{
                                    padding: '3px 9px', borderRadius: 6, fontSize: 11, cursor: 'pointer',
                                    background: notes === type ? 'rgba(74,92,106,0.3)' : '#11212D',
                                    border: `1px solid ${notes === type ? '#4A5C6A' : 'rgba(74,92,106,0.2)'}`,
                                    color: notes === type ? '#CCD0CF' : '#4A5C6A', transition: 'all 0.15s'
                                }}>
                                {type}
                            </button>
                        ))}
                    </div>

                    <input
                        className="input-field"
                        placeholder="Workout notes..."
                        value={notes}
                        onChange={e => setNotes(e.target.value)}
                        onBlur={saveNotes}
                        onKeyDown={e => e.key === 'Enter' && saveNotes()}
                    />
                </>
            )}
        </div>
    );
}
