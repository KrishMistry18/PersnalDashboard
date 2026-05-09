'use client';

import { Ref } from 'react';
import { motion } from 'framer-motion';
import { CheckSquare, Square, Flame } from 'lucide-react';
import { DayData, DEFAULT_HABITS } from '@/utils/types';
import { getWeekKeys, getTodayKey } from '@/utils/dateUtils';
import CardControls from './CardControls';
import { useGamification } from '@/contexts/GamificationContext';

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

async function fireConfetti() {
    try {
        const confetti = (await import('canvas-confetti')).default;
        confetti({
            particleCount: 120, spread: 80, origin: { y: 0.55 },
            colors: ['#06b6d4', '#34d399', '#a78bfa', '#f59e0b', '#e2f4ff'],
            ticks: 200, gravity: 0.9, scalar: 0.9,
        });
        setTimeout(() => {
            confetti({
                particleCount: 60, spread: 50, origin: { y: 0.45 },
                colors: ['#06b6d4', '#34d399', '#a78bfa'],
                ticks: 150,
            });
        }, 350);
    } catch { /* SSR or import failure — silently skip */ }
}

export default function HabitsCard({
    today, weekData, onUpdate,
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const keys = getWeekKeys();
    const isCollapsed = collapsed && !pinned;
    const { awardXP, checkAndAwardCombo } = useGamification();

    function toggle(habit: string) {
        const wasChecked = !!today.habits[habit];
        const updated = { ...today.habits, [habit]: !wasChecked };
        onUpdate({ habits: updated });

        if (!wasChecked) {
            const todayKey = getTodayKey();
            awardXP('habit_complete', todayKey, undefined, habit);
            checkAndAwardCombo(todayKey);

            // Check if all habits are now done
            const allDone = DEFAULT_HABITS.every(h => h === habit ? true : !!today.habits[h]);
            if (allDone) {
                const confettiKey = `confetti_fired_${todayKey}`;
                if (!localStorage.getItem(confettiKey)) {
                    localStorage.setItem(confettiKey, 'true');
                    fireConfetti();
                }
            }
        }
    }

    function getStreak(habit: string): number {
        let streak = 0;
        for (let i = weekData.length - 1; i >= 0; i--) {
            if (weekData[i].habits?.[habit]) streak++;
            else break;
        }
        return streak;
    }

    const done = DEFAULT_HABITS.filter(h => today.habits[h]).length;
    const total = DEFAULT_HABITS.length;

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(74,92,106,0.3)', borderRadius: 8, padding: '6px' }}>
                        <CheckSquare size={15} style={{ color: '#9BA8AB' }} />
                    </div>
                    <span className="section-title">Habits</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge" style={{ background: 'rgba(74,92,106,0.25)', color: '#CCD0CF' }}>
                        {done}/{total} today
                    </span>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    <div className="progress-bar">
                        <div className="progress-fill"
                            style={{ width: `${(done / total) * 100}%`, background: 'linear-gradient(90deg, #253745, #4A5C6A, #9BA8AB)' }} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {DEFAULT_HABITS.map(habit => {
                            const checked = !!today.habits[habit];
                            const streak = getStreak(habit);
                            return (
                                <motion.button
                                    key={habit}
                                    onClick={() => toggle(habit)}
                                    animate={checked ? { x: [0, 4, 0] } : {}}
                                    transition={{ duration: 0.2 }}
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '8px 10px', borderRadius: 8, cursor: 'pointer', width: '100%',
                                        background: checked ? 'rgba(74,92,106,0.25)' : 'rgba(17,33,45,0.8)',
                                        border: `1px solid ${checked ? '#4A5C6A' : 'rgba(74,92,106,0.2)'}`,
                                        transition: 'background 0.15s, border-color 0.15s',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        {checked
                                            ? <CheckSquare size={15} style={{ color: '#9BA8AB' }} />
                                            : <Square size={15} style={{ color: '#4A5C6A' }} />}
                                        <span style={{ fontSize: 13, color: checked ? '#CCD0CF' : '#9BA8AB', fontWeight: checked ? 500 : 400 }}>
                                            {habit}
                                        </span>
                                    </div>
                                    {streak > 1 && (
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: '#9BA8AB' }}>
                                            <Flame size={10} /> {streak}
                                        </span>
                                    )}
                                </motion.button>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}
