'use client';

import { useState, Ref } from 'react';
import { Monitor } from 'lucide-react';
import { BarChart, Bar, XAxis, ResponsiveContainer, Tooltip, Cell } from 'recharts';
import { subDays, format } from 'date-fns';
import { DayData } from '@/utils/types';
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

function barColor(h: number) {
    if (h > 6) return '#ef4444';
    if (h >= 4) return '#f59e0b';
    if (h === 0) return 'rgba(52,211,153,0.2)';
    return '#34d399';
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { value: number }[] }) => {
    if (active && payload?.length) {
        return <div style={{ background: '#11212D', border: '1px solid #1e3a5540', borderRadius: 8, padding: '6px 10px' }}>
            <p style={{ color: '#e2f4ff', fontSize: 12, fontWeight: 600 }}>{payload[0].value}h</p>
        </div>;
    }
    return null;
};

export default function ScreenTimeCard({
    today, weekData, onUpdate,
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const [inputVal, setInputVal] = useState('');
    const hours = today.screenTimeHours || 0;
    const isCollapsed = collapsed && !pinned;

    function handleSet() {
        const v = parseFloat(inputVal);
        if (!isNaN(v) && v >= 0 && v <= 24) {
            onUpdate({ screenTimeHours: v });
            setInputVal('');
        }
    }

    const chartData = weekData.map((d, i) => {
        const day = subDays(new Date(), 6 - i);
        return { day: format(day, 'EEE'), hours: d.screenTimeHours || 0 };
    });
    const weekAvg = chartData.reduce((s, d) => s + d.hours, 0) / 7;

    return (
        <div ref={ref} className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(245,158,11,0.15)', borderRadius: 8, padding: '6px' }}>
                        <Monitor size={15} style={{ color: '#f59e0b' }} />
                    </div>
                    <span className="section-title">Screen Time</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge" style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b' }}>
                        {hours.toFixed(1)}h today
                    </span>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    <div className="flex gap-2">
                        <input type="number" className="input-field" placeholder="Hours today..." value={inputVal}
                            min={0} max={24} step={0.5}
                            onChange={e => setInputVal(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSet()} />
                        <button className="btn-secondary" onClick={handleSet}>Set</button>
                    </div>
                    <div style={{ fontSize: 11, color: '#4a7a99' }}>Log total phone + laptop time</div>

                    <div style={{ height: 100 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} barSize={10}>
                                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#4a7a99' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip />} cursor={false} />
                                <Bar dataKey="hours" radius={[3, 3, 0, 0]}>
                                    {chartData.map((e, i) => <Cell key={i} fill={barColor(e.hours)} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div style={{ display: 'flex', gap: 12, fontSize: 10, color: '#4a7a99' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#34d399', display: 'inline-block' }} /> &lt;4h healthy</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#f59e0b', display: 'inline-block' }} /> 4–6h moderate</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#ef4444', display: 'inline-block' }} /> &gt;6h high</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#4a7a99' }}>
                        7-day avg: <span style={{ color: barColor(weekAvg), fontWeight: 600 }}>{weekAvg.toFixed(1)}h</span>
                    </div>
                </>
            )}
        </div>
    );
}
