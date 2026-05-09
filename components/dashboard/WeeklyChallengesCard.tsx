'use client';

import { Ref } from 'react';
import { Trophy } from 'lucide-react';
import { format } from 'date-fns';
import { useGamification } from '@/contexts/GamificationContext';
import CardControls from './CardControls';

interface Props {
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

export default function WeeklyChallengesCard({ collapsed = false, pinned = false, onToggleCollapse, onTogglePin, ref }: Props) {
    const { state } = useGamification();
    const isCollapsed = collapsed && !pinned;
    const challenges = state.weeklyChallenges;

    // Monday of current week label
    const now = new Date();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const weekLabel = format(monday, 'MMM dd');

    return (
        <div ref={ref} className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(247,158,11,0.15)', borderRadius: 8, padding: 6 }}>
                        <Trophy size={15} style={{ color: '#f59e0b' }} />
                    </div>
                    <span className="section-title">Weekly Challenges</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge" style={{ background: 'rgba(247,158,11,0.12)', color: '#f59e0b' }}>
                        Week of {weekLabel}
                    </span>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {challenges.length === 0 ? (
                        <p style={{ color: '#4a7a99', fontSize: 13, textAlign: 'center', padding: '12px 0' }}>Loading challenges…</p>
                    ) : challenges.map(c => {
                        const pct = Math.min(100, (c.progress / c.target) * 100);
                        return (
                            <div key={c.id} style={{
                                background: '#0c2d4a', borderRadius: 12, padding: '14px 16px',
                                border: `1px solid ${c.completed ? 'rgba(52,211,153,0.3)' : '#1e3a55'}`,
                                outline: c.completed ? '1px solid rgba(52,211,153,0.15)' : 'none',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <span style={{ color: '#e2f4ff', fontSize: 13, fontWeight: 500 }}>{c.title}</span>
                                    {c.completed
                                        ? <span style={{ background: '#0a2a1a', color: '#34d399', fontSize: 11, padding: '2px 8px', borderRadius: 6 }}>✓ Done</span>
                                        : <span style={{ background: '#1a1060', color: '#a78bfa', fontSize: 11, padding: '2px 8px', borderRadius: 6 }}>+{c.xpReward} XP</span>
                                    }
                                </div>
                                <div style={{ color: '#4a7a99', fontSize: 12, marginBottom: 8 }}>{c.description}</div>
                                <div style={{ height: 6, background: '#1e3a55', borderRadius: 999, overflow: 'hidden', marginBottom: 4 }}>
                                    <div style={{ height: '100%', borderRadius: 999, width: `${pct}%`, background: c.completed ? '#34d399' : '#06b6d4', transition: 'width 0.4s ease' }} />
                                </div>
                                <div style={{ textAlign: 'right', fontSize: 10, color: '#4a7a99' }}>
                                    {c.progress.toFixed(c.metric.includes('hours') ? 1 : 0)} / {c.target} {c.metric.includes('hours') ? 'h' : 'days'}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
