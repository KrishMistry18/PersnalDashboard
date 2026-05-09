'use client';

import { forwardRef, useState } from 'react';
import { BarChart2, Youtube, Instagram, Users, TrendingUp } from 'lucide-react';
import { DayData } from '@/utils/types';
import CardControls from './CardControls';

interface Props {
    today: DayData;
    onUpdate: (partial: Partial<DayData>) => void;
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
}

interface StatField {
    key: keyof DayData;
    label: string;
    icon: React.ReactNode;
    color: string;
    placeholder: string;
    suffix?: string;
}

const FIELDS: StatField[] = [
    { key: 'ytViews', label: 'YT Views', icon: <Youtube size={13} />, color: '#9BA8AB', placeholder: '0', suffix: 'views' },
    { key: 'ytSubscribers', label: 'YT Subs', icon: <Users size={13} />, color: '#CCD0CF', placeholder: '0', suffix: 'subs' },
    { key: 'igViews', label: 'IG Views', icon: <Instagram size={13} />, color: '#9BA8AB', placeholder: '0', suffix: 'views' },
    { key: 'followers', label: 'IG Followers', icon: <TrendingUp size={13} />, color: '#CCD0CF', placeholder: '0', suffix: 'followers' },
];

const SocialCard = forwardRef<HTMLDivElement, Props>(function SocialCard(
    { today, onUpdate, collapsed = false, pinned = false, onToggleCollapse, onTogglePin },
    ref
) {
    const [vals, setVals] = useState<Record<string, string>>({});
    const isCollapsed = collapsed && !pinned;

    function handleSave(field: StatField) {
        const raw = vals[field.key] ?? '';
        const v = parseInt(raw.replace(/,/g, ''));
        if (!isNaN(v) && v >= 0) {
            onUpdate({ [field.key]: v } as Partial<DayData>);
            setVals(prev => ({ ...prev, [field.key]: '' }));
        }
    }

    function formatNum(n: number): string {
        if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
        if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
        return n.toString();
    }

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(74,92,106,0.3)', borderRadius: 8, padding: '6px' }}>
                        <BarChart2 size={15} style={{ color: '#9BA8AB' }} />
                    </div>
                    <span className="section-title">Social Metrics</span>
                </div>
                {onToggleCollapse && onTogglePin && (
                    <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                )}
            </div>

            {!isCollapsed && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {FIELDS.map(field => {
                        const current = today[field.key] as number || 0;
                        return (
                            <div key={field.key}
                                style={{ background: 'rgba(17,33,45,0.8)', border: `1px solid #4A5C6A40`, borderRadius: 10, padding: '10px 12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 }}>
                                    <span style={{ color: field.color }}>{field.icon}</span>
                                    <span style={{ color: '#4A5C6A', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                        {field.label}
                                    </span>
                                </div>
                                <div style={{ color: field.color, fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
                                    {formatNum(current)}
                                </div>
                                <div style={{ display: 'flex', gap: 5 }}>
                                    <input
                                        className="input-field"
                                        type="number" min={0}
                                        placeholder={field.placeholder}
                                        value={vals[field.key] ?? ''}
                                        onChange={e => setVals(prev => ({ ...prev, [field.key]: e.target.value }))}
                                        onKeyDown={e => e.key === 'Enter' && handleSave(field)}
                                        style={{ fontSize: 12, padding: '5px 8px' }}
                                    />
                                    <button onClick={() => handleSave(field)}
                                        style={{ background: field.color + '20', border: `1px solid ${field.color}30`, color: field.color, borderRadius: 7, padding: '5px 8px', cursor: 'pointer', fontSize: 11, whiteSpace: 'nowrap' }}>
                                        Set
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
});

export default SocialCard;
