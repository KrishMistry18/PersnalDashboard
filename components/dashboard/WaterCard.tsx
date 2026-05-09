'use client';

import { Ref } from 'react';
import { Droplets } from 'lucide-react';
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { getTodayKey } from '@/utils/dateUtils';
import { subDays, format } from 'date-fns';
import { DayData } from '@/utils/types';
import { useGamification } from '@/contexts/GamificationContext';
import CardControls from './CardControls';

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

const GOAL = 8;

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { value: number }[] }) => {
    if (active && payload?.length) {
        return (
            <div style={{ background: '#11212D', border: '1px solid #1e3a5540', borderRadius: 8, padding: '6px 10px' }}>
                <p style={{ color: '#e2f4ff', fontSize: 12, fontWeight: 600 }}>{payload[0].value} glasses</p>
            </div>
        );
    }
    return null;
};

export default function WaterCard({
    today, weekData, onUpdate,
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const glasses = today.waterGlasses || 0;
    const isCollapsed = collapsed && !pinned;
    const { awardXP } = useGamification();
    const todayKey = getTodayKey();

    function save(newVal: number) {
        const clamped = Math.max(0, Math.min(20, newVal));
        onUpdate({ waterGlasses: clamped });
        if (clamped >= GOAL) {
            awardXP('water_goal', todayKey);
        }
    }

    const pct = Math.min(100, (glasses / GOAL) * 100);
    const goalReached = glasses >= GOAL;

    const chartData = weekData.map((d, i) => {
        const base = new Date();
        const day = subDays(base, 6 - i);
        return { day: format(day, 'EEE'), glasses: d.waterGlasses || 0 };
    });

    return (
        <div ref={ref} className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(6,182,212,0.15)', borderRadius: 8, padding: '6px' }}>
                        <Droplets size={15} style={{ color: '#06b6d4' }} />
                    </div>
                    <span className="section-title">Water</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge" style={{ background: 'rgba(6,182,212,0.15)', color: '#06b6d4' }}>
                        {glasses} / {GOAL} today
                    </span>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    <div className="flex items-end gap-2">
                        <span className="value-lg" style={{ color: goalReached ? '#34d399' : '#06b6d4' }}>{glasses}</span>
                        <span style={{ color: '#4a7a99', marginBottom: 4 }}>/ {GOAL} glasses</span>
                        {goalReached && <span className="badge ml-2" style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', marginBottom: 2 }}>Goal reached!</span>}
                    </div>

                    <div style={{ height: 6, background: '#0c2d4a', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: 6, width: `${pct}%`, background: goalReached ? '#34d399' : '#06b6d4', transition: 'width 0.4s ease' }} />
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => save(glasses + 1)} disabled={glasses >= 20}
                            style={{ flex: 1, padding: '9px 0', borderRadius: 10, cursor: glasses >= 20 ? 'not-allowed' : 'pointer', background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)', color: '#06b6d4', fontSize: 13, fontWeight: 600, opacity: glasses >= 20 ? 0.4 : 1 }}>
                            + 1 glass
                        </button>
                        <button onClick={() => save(glasses + 1)} disabled={glasses >= 20}
                            style={{ flex: 1, padding: '9px 0', borderRadius: 10, cursor: glasses >= 20 ? 'not-allowed' : 'pointer', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', color: '#4a7a99', fontSize: 13, fontWeight: 600, opacity: glasses >= 20 ? 0.4 : 1 }}>
                            + 250ml
                        </button>
                    </div>

                    <button onClick={() => save(0)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', fontSize: 11, textDecoration: 'underline', padding: 0, alignSelf: 'center' }}>
                        Reset today
                    </button>

                    <div style={{ height: 80 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} barSize={10}>
                                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#4a7a99' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip />} cursor={false} />
                                <Bar dataKey="glasses" radius={[3, 3, 0, 0]}>
                                    {chartData.map((_, i) => <Cell key={i} fill={i === 6 ? '#06b6d4' : 'rgba(6,182,212,0.25)'} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}
        </div>
    );
}
