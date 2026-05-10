'use client';

import { useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Legend, AreaChart, Area, ComposedChart, Line, Scatter, Cell,
} from 'recharts';
import { format, subDays } from 'date-fns';
import { X, FileDown, Trophy, Moon, BookOpen, Flame, Zap } from 'lucide-react';
import { DayData, calcProductivityScore, MOODS, DEFAULT_HABITS } from '@/utils/types';

type BookType = { id: string; title: string; currentPage: number; totalPages: number; finished: boolean };

interface Props {
    allData: Record<string, DayData>;
    books?: BookType[];
    onClose: () => void;
}

const MOOD_SCORE: Record<string, number> = { amazing: 5, good: 4, okay: 3, meh: 2, bad: 1, terrible: 0 };
const MOOD_LABEL: Record<string, string> = { amazing: 'Amazing', good: 'Good', okay: 'Okay', meh: 'Meh', bad: 'Bad', terrible: 'Terrible' };

function linReg(pts: { x: number; y: number }[]) {
    const n = pts.length;
    if (n < 2) return { slope: 0, intercept: 0 };
    const sumX = pts.reduce((a, p) => a + p.x, 0);
    const sumY = pts.reduce((a, p) => a + p.y, 0);
    const sumXY = pts.reduce((a, p) => a + p.x * p.y, 0);
    const sumXX = pts.reduce((a, p) => a + p.x * p.x, 0);
    const denom = n * sumXX - sumX * sumX;
    if (denom === 0) return { slope: 0, intercept: sumY / n };
    return { slope: (n * sumXY - sumX * sumY) / denom, intercept: (sumY - (n * sumXY - sumX * sumY) / denom * sumX) / n };
}

function safeGet<T>(key: string, fallback: T): T {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch { return fallback; }
}

function getAllKeysWithPrefix(prefix: string): string[] {
    if (typeof window === 'undefined') return [];
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith(prefix)) keys.push(k); }
    return keys.sort();
}

async function exportPDF(allData: Record<string, DayData>) {
    const { default: jsPDF } = await import('jspdf');
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const W = 210; const H = 297;
    doc.setFillColor(5, 13, 26); doc.rect(0, 0, W, H, 'F');
    const days = Array.from({ length: 7 }, (_, i) => { const d = subDays(new Date(), 6 - i); const key = format(d, 'yyyy-MM-dd'); return { key, d, data: (allData[key] || {}) as DayData }; });
    doc.setTextColor(226, 244, 255); doc.setFontSize(22); doc.setFont('helvetica', 'bold');
    doc.text('Weekly Summary', 14, 20);
    doc.setFontSize(11); doc.setFont('helvetica', 'normal'); doc.setTextColor(74, 122, 153);
    doc.text(`Last 7 days — ${format(days[0].d, 'dd MMM')} to ${format(days[6].d, 'dd MMM')}`, 14, 28);
    doc.setFontSize(9); doc.text(`Generated ${format(new Date(), 'dd MMM yyyy HH:mm')}`, W - 14, 20, { align: 'right' });
    doc.setDrawColor(30, 58, 85); doc.line(14, 33, W - 14, 33);
    const avgSleep = days.reduce((s, d) => s + (d.data.sleep || 0), 0) / 7;
    const totalStudy = days.reduce((s, d) => s + (d.data.study || 0), 0);
    const totalCoding = days.reduce((s, d) => s + (d.data.coding || 0), 0);
    const workouts = days.filter(d => d.data.workout).length;
    const moodScores = days.map(d => MOOD_SCORE[d.data.mood || ''] ?? -1).filter(s => s >= 0);
    const avgMood = moodScores.length ? moodScores.reduce((a, b) => a + b, 0) / moodScores.length : 0;
    const avgHabit = days.reduce((s, d) => s + DEFAULT_HABITS.filter(h => d.data.habits?.[h]).length / DEFAULT_HABITS.length, 0) / 7;
    const avgScore = days.reduce((s, d) => s + calcProductivityScore(d.data), 0) / 7;
    const netMoney = days.reduce((s, d) => s + (d.data.moneyEarned || 0) - (d.data.moneySpent || 0), 0);
    const stats = [
        { label: 'Avg Sleep', value: `${avgSleep.toFixed(1)}h`, sub: 'goal: 8h' },
        { label: 'Total Study', value: `${totalStudy.toFixed(1)}h`, sub: 'goal: 28h' },
        { label: 'Total Coding', value: `${totalCoding.toFixed(1)}h`, sub: '7-day total' },
        { label: 'Workouts', value: `${workouts} / 7`, sub: 'days this week' },
        { label: 'Avg Mood', value: `${avgMood.toFixed(1)} / 5`, sub: 'mood score' },
        { label: 'Habit Rate', value: `${(avgHabit * 100).toFixed(0)}%`, sub: 'completion' },
        { label: 'Avg Productivity', value: `${avgScore.toFixed(0)}`, sub: 'score /100' },
        { label: 'Net Money', value: `${netMoney >= 0 ? '+' : ''}Rs${Math.abs(netMoney).toLocaleString()}`, sub: 'earned - spent' },
    ];
    const boxW = (W - 34) / 2; const boxH = 22; let sy = 40;
    stats.forEach((s, i) => {
        const x = 14 + (i % 2) * (boxW + 6); const y = sy + Math.floor(i / 2) * (boxH + 4);
        doc.setFillColor(13, 30, 48); doc.setDrawColor(30, 58, 85); doc.roundedRect(x, y, boxW, boxH, 2, 2, 'FD');
        doc.setFontSize(8); doc.setTextColor(74, 122, 153); doc.setFont('helvetica', 'normal'); doc.text(s.label.toUpperCase(), x + 4, y + 6);
        doc.setFontSize(13); doc.setTextColor(226, 244, 255); doc.setFont('helvetica', 'bold'); doc.text(s.value, x + 4, y + 15);
        doc.setFontSize(8); doc.setTextColor(74, 122, 153); doc.setFont('helvetica', 'normal'); doc.text(s.sub, x + boxW - 4, y + 15, { align: 'right' });
    });
    let hy = sy + Math.ceil(stats.length / 2) * (boxH + 4) + 8;
    doc.setFontSize(10); doc.setTextColor(226, 244, 255); doc.setFont('helvetica', 'bold'); doc.text('Habit completion this week', 14, hy); hy += 6;
    DEFAULT_HABITS.forEach(habit => {
        const rate = days.filter(d => d.data.habits?.[habit]).length / 7;
        doc.setFontSize(9); doc.setTextColor(74, 122, 153); doc.setFont('helvetica', 'normal'); doc.text(habit, 14, hy + 3);
        doc.setFillColor(30, 58, 85); doc.roundedRect(55, hy - 1, 100, 5, 1, 1, 'F');
        doc.setFillColor(6, 182, 212); if (rate > 0) doc.roundedRect(55, hy - 1, 100 * rate, 5, 1, 1, 'F');
        doc.setFontSize(8); doc.setTextColor(226, 244, 255); doc.text(`${(rate * 100).toFixed(0)}%`, 160, hy + 3);
        hy += 9;
    });
    hy += 4;
    doc.setFontSize(10); doc.setTextColor(226, 244, 255); doc.setFont('helvetica', 'bold'); doc.text('Notes this week', 14, hy); hy += 6;
    const notes = (allData[format(new Date(), 'yyyy-MM-dd')]?.notes || '').slice(0, 300);
    doc.setFontSize(9); doc.setTextColor(74, 122, 153); doc.setFont('helvetica', 'normal');
    doc.text(notes ? doc.splitTextToSize(notes, W - 28).slice(0, 3) : ['No notes recorded today.'], 14, hy);
    doc.setFontSize(8); doc.setTextColor(74, 122, 153); doc.text('Generated by Life Dashboard • kiro-built', W / 2, H - 8, { align: 'center' });
    doc.save(`life-dashboard-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

// ─── Scatter tooltip ─────────────────────────────────────────────────────────
function ScatterTip({ active, payload }: { active?: boolean; payload?: { payload: { sleep: number; moodKey: string } }[] }) {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
        <div style={{ background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 8, padding: '6px 10px' }}>
            <div style={{ color: '#e2f4ff', fontSize: 12 }}>Sleep: {d.sleep}h</div>
            <div style={{ color: '#4a7a99', fontSize: 11 }}>Mood: {MOOD_LABEL[d.moodKey] || d.moodKey}</div>
        </div>
    );
}

// ─── Sleep/Mood Correlation ───────────────────────────────────────────────────
function SleepMoodCorrelation({ allData }: { allData: Record<string, DayData> }) {
    const pts = Array.from({ length: 14 }, (_, i) => {
        const d = subDays(new Date(), 13 - i);
        const key = format(d, 'yyyy-MM-dd');
        const day = allData[key];
        if (!day || !day.sleep || !day.mood) return null;
        const ms = MOOD_SCORE[day.mood];
        if (ms === undefined) return null;
        return { sleep: day.sleep, moodScore: ms, moodKey: day.mood };
    }).filter(Boolean) as { sleep: number; moodScore: number; moodKey: string }[];

    const regPts = pts.map(p => ({ x: p.sleep, y: p.moodScore }));
    const { slope, intercept } = linReg(regPts);
    const trendData = [
        { trendSleep: 0, trendMood: Math.max(0, Math.min(5, intercept)) },
        { trendSleep: 10, trendMood: Math.max(0, Math.min(5, slope * 10 + intercept)) },
    ];

    const insight = pts.length < 4
        ? 'Log at least 4 days of both sleep and mood to see correlation.'
        : slope > 0.3 ? 'More sleep correlates with better mood for you.'
        : slope < -0.3 ? 'Interesting — your mood seems independent of sleep.'
        : 'Not enough variation yet to spot a pattern.';

    const scatterData = pts.map(p => ({ sleep: p.sleep, moodScore: p.moodScore, moodKey: p.moodKey }));

    return (
        <div className="card p-5 lg:col-span-2">
            <div className="section-title" style={{ marginBottom: 16 }}>Sleep vs Mood Correlation — 14 Days</div>
            {pts.length < 4 ? (
                <p style={{ color: '#4a7a99', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>{insight}</p>
            ) : (
                <>
                    <ResponsiveContainer width="100%" height={220}>
                        <ComposedChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
                            <XAxis type="number" dataKey="sleep" domain={[0, 10]} name="Sleep" tick={{ fontSize: 10, fill: '#4a7a99' }} axisLine={false} tickLine={false} label={{ value: 'Sleep (h)', position: 'insideBottom', offset: -10, fill: '#4a7a99', fontSize: 10 }} />
                            <YAxis type="number" dataKey="moodScore" domain={[0, 5]} name="Mood" tick={{ fontSize: 10, fill: '#4a7a99' }} axisLine={false} tickLine={false} label={{ value: 'Mood', angle: -90, position: 'insideLeft', fill: '#4a7a99', fontSize: 10 }} />
                            <Tooltip content={<ScatterTip />} />
                            <Scatter data={scatterData} dataKey="moodScore" fill="#06b6d4" fillOpacity={0.8} />
                            <Line data={trendData} type="linear" dataKey="trendMood" stroke="#34d399" strokeDasharray="4 4" dot={false} strokeWidth={1.5} legendType="none" />
                        </ComposedChart>
                    </ResponsiveContainer>
                    <p style={{ color: '#4a7a99', fontSize: 13, textAlign: 'center', fontStyle: 'italic', marginTop: 8 }}>{insight}</p>
                </>
            )}
        </div>
    );
}

// ─── Personal Records ─────────────────────────────────────────────────────────
function PersonalRecords({ allData }: { allData: Record<string, DayData> }) {
    const records = (() => {
        // Best sleep
        let bestSleep = 0; let bestSleepDate = '';
        getAllKeysWithPrefix('life-dashboard-v1').forEach(() => {});
        Object.entries(allData).forEach(([k, d]) => {
            if ((d.sleep || 0) > bestSleep) { bestSleep = d.sleep; bestSleepDate = k; }
        });

        // Most study
        let bestStudy = 0; let bestStudyDate = '';
        Object.entries(allData).forEach(([k, d]) => {
            if ((d.study || 0) > bestStudy) { bestStudy = d.study; bestStudyDate = k; }
        });

        // Longest habit streak (4+ habits/day)
        const sortedKeys = Object.keys(allData).sort();
        let maxStreak = 0; let curStreak = 0; let streakStart = ''; let streakEnd = ''; let curStart = '';
        sortedKeys.forEach(k => {
            const done = DEFAULT_HABITS.filter(h => allData[k]?.habits?.[h]).length;
            if (done >= 4) {
                if (curStreak === 0) curStart = k;
                curStreak++;
                if (curStreak > maxStreak) { maxStreak = curStreak; streakStart = curStart; streakEnd = k; }
            } else { curStreak = 0; }
        });

        // Best productivity
        let bestScore = 0; let bestScoreDate = '';
        Object.entries(allData).forEach(([k, d]) => {
            const s = calcProductivityScore(d);
            if (s > bestScore) { bestScore = s; bestScoreDate = k; }
        });

        return [
            { label: 'Longest Sleep', value: bestSleep ? `${bestSleep}h` : '—', sub: bestSleepDate ? `on ${format(new Date(bestSleepDate + 'T00:00:00'), 'dd MMM yyyy')}` : 'No data yet', icon: Moon, color: '#06b6d4' },
            { label: 'Most Study in a Day', value: bestStudy ? `${bestStudy}h` : '—', sub: bestStudyDate ? `on ${format(new Date(bestStudyDate + 'T00:00:00'), 'dd MMM yyyy')}` : 'No data yet', icon: BookOpen, color: '#34d399' },
            { label: 'Longest Habit Streak', value: maxStreak ? `${maxStreak} days` : '—', sub: streakStart ? `${format(new Date(streakStart + 'T00:00:00'), 'dd MMM')} – ${format(new Date(streakEnd + 'T00:00:00'), 'dd MMM')}` : 'No data yet', icon: Flame, color: '#f59e0b' },
            { label: 'Best Productivity Score', value: bestScore ? `${bestScore}` : '—', sub: bestScoreDate ? `on ${format(new Date(bestScoreDate + 'T00:00:00'), 'dd MMM yyyy')}` : 'No data yet', icon: Zap, color: '#a78bfa' },
        ];
    })();

    return (
        <div className="card p-5 lg:col-span-2">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Trophy size={14} style={{ color: '#f59e0b' }} />
                <span className="section-title">Personal Records</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
                {records.map(r => {
                    const Icon = r.icon;
                    return (
                        <div key={r.label} style={{ background: '#0c2d4a', borderRadius: 12, padding: '16px', border: '1px solid #1e3a55' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                                <Icon size={14} style={{ color: r.color }} />
                                <span style={{ fontSize: 10, color: '#4a7a99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{r.label}</span>
                            </div>
                            <div style={{ fontSize: 28, fontWeight: 500, color: '#e2f4ff', lineHeight: 1 }}>{r.value}</div>
                            <div style={{ fontSize: 11, color: '#4a7a99', marginTop: 6 }}>{r.sub}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Heatmap ──────────────────────────────────────────────────────────────────
function HabitHeatmap({ allData }: { allData: Record<string, DayData> }) {
    const [tooltip, setTooltip] = useState<{ text: string; x: number; y: number } | null>(null);

    const cells = Array.from({ length: 90 }, (_, i) => {
        const d = subDays(new Date(), 89 - i);
        const key = format(d, 'yyyy-MM-dd');
        const day = allData[key];
        const count = day ? DEFAULT_HABITS.filter(h => day.habits?.[h]).length : -1;
        const pct = count >= 0 ? count / DEFAULT_HABITS.length : -1;
        return { key, d, count, pct, dayOfWeek: d.getDay() };
    });

    function cellColor(pct: number): string {
        if (pct < 0) return '#1a2a3a';
        if (pct === 0) return '#0c1a28';
        if (pct <= 0.33) return '#0c3d5c';
        if (pct <= 0.66) return '#0e6ea0';
        if (pct < 1) return '#06b6d4';
        return '#34d399';
    }

    // Build 13-week grid (Mon=1 … Sun=0 mapped to row 0–6)
    const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const COL_SIZE = 15; const ROW_SIZE = 15; const GAP = 3;

    // Group cells into columns of 7 (weeks), pad start
    const firstDow = cells[0].d.getDay(); // 0=Sun
    const padStart = firstDow === 0 ? 6 : firstDow - 1; // Mon-based
    const padded = [...Array(padStart).fill(null), ...cells];
    const weeks: (typeof cells[0] | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));

    return (
        <div className="card p-5 lg:col-span-2">
            <div style={{ marginBottom: 4 }}>
                <span className="section-title">Habit Streak — Last 90 Days</span>
                <span style={{ color: '#4a7a99', fontSize: 11, marginLeft: 8 }}>Daily habit completion rate</span>
            </div>
            <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
                <div style={{ display: 'flex', gap: GAP, position: 'relative', minWidth: weeks.length * (COL_SIZE + GAP) + 36 }}>
                    {/* Row labels */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: GAP, paddingTop: 18 }}>
                        {DAY_LABELS.map(l => (
                            <div key={l} style={{ height: COL_SIZE, fontSize: 9, color: '#4a7a99', display: 'flex', alignItems: 'center', width: 28 }}>{l}</div>
                        ))}
                    </div>
                    {/* Columns */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {/* Month labels */}
                        <div style={{ display: 'flex', gap: GAP, height: 16, marginBottom: 2 }}>
                            {weeks.map((week, wi) => {
                                const firstReal = week.find(c => c !== null);
                                const showMonth = firstReal && (wi === 0 || format(firstReal.d, 'MMM') !== format(subDays(firstReal.d, 7), 'MMM'));
                                return (
                                    <div key={wi} style={{ width: COL_SIZE, fontSize: 9, color: '#4a7a99', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                        {showMonth ? format(firstReal!.d, 'MMM') : ''}
                                    </div>
                                );
                            })}
                        </div>
                        {/* Grid */}
                        <div style={{ display: 'flex', gap: GAP }}>
                            {weeks.map((week, wi) => (
                                <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: GAP }}>
                                    {Array.from({ length: 7 }, (_, di) => {
                                        const cell = week[di] ?? null;
                                        const color = cell ? cellColor(cell.pct) : '#0d1e30';
                                        const tipText = cell
                                            ? `${format(cell.d, 'EEE, dd MMM')} — ${cell.count < 0 ? 'No data' : `${cell.count}/6 habits (${(cell.pct * 100).toFixed(0)}%)`}`
                                            : '';
                                        return (
                                            <div
                                                key={di}
                                                style={{ width: COL_SIZE, height: ROW_SIZE, borderRadius: 2, background: color, cursor: cell ? 'default' : 'default', position: 'relative' }}
                                                onMouseEnter={e => cell && setTooltip({ text: tipText, x: e.clientX, y: e.clientY })}
                                                onMouseLeave={() => setTooltip(null)}
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                {tooltip && (
                    <div style={{ position: 'fixed', left: tooltip.x + 10, top: tooltip.y - 30, background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 6, padding: '4px 8px', fontSize: 11, color: '#e2f4ff', zIndex: 9999, pointerEvents: 'none', whiteSpace: 'nowrap' }}>
                        {tooltip.text}
                    </div>
                )}
            </div>
            {/* Legend */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, fontSize: 10, color: '#4a7a99' }}>
                <span>Less</span>
                {['#1a2a3a', '#0c1a28', '#0c3d5c', '#0e6ea0', '#06b6d4', '#34d399'].map(c => (
                    <div key={c} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
                ))}
                <span>More</span>
            </div>
        </div>
    );
}

// ─── New Modules Analytics ───────────────────────────────────────────────────
function NewModulesAnalytics({ allData, books }: { allData: Record<string, DayData>; books: BookType[] }) {
    // Build last-14-days data from allData (Supabase) — not localStorage
    const last14Days = Array.from({ length: 14 }, (_, i) => {
        const d = subDays(new Date(), 13 - i);
        const key = format(d, 'yyyy-MM-dd');
        const label = format(d, 'MMM d');
        const day = allData[key] || {} as DayData;

        const water = day.waterGlasses || 0;
        const screen = day.screenTimeHours || 0;
        const hasGratitude = (day.gratitudeText || '').trim().length > 0;

        return { day: label, water, screen, hasGratitude };
    });

    // Reading stats — from books prop (Supabase user_store)
    const totalPagesRead = books.reduce((s, b) => s + b.currentPage, 0);
    const finishedBooks = books.filter(b => b.finished).length;
    const activeBooks = books.filter(b => !b.finished).length;

    // Water stats
    const avgWater = last14Days.reduce((s, d) => s + d.water, 0) / 14;
    const waterGoalDays = last14Days.filter(d => d.water >= 8).length;

    // Screen time stats
    const avgScreen = last14Days.reduce((s, d) => s + d.screen, 0) / 14;

    // Gratitude streak
    let gratStreak = 0;
    for (let i = last14Days.length - 1; i >= 0; i--) {
        if (last14Days[i].hasGratitude) gratStreak++;
        else break;
    }
    const gratitudeDays = last14Days.filter(d => d.hasGratitude).length;

    function screenColor(h: number) {
        if (h > 6) return '#ef4444';
        if (h >= 4) return '#f59e0b';
        return '#34d399';
    }

    const WaterTooltip = ({ active, payload }: { active?: boolean; payload?: { value: number }[] }) => {
        if (!active || !payload?.length) return null;
        return <div style={{ background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 8, padding: '6px 10px', fontSize: 12, color: '#e2f4ff' }}>{payload[0].value} glasses</div>;
    };
    const ScreenTooltip = ({ active, payload }: { active?: boolean; payload?: { value: number }[] }) => {
        if (!active || !payload?.length) return null;
        return <div style={{ background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 8, padding: '6px 10px', fontSize: 12, color: '#e2f4ff' }}>{payload[0].value}h screen time</div>;
    };

    return (
        <>
            {/* ── Water & Screen Time ── */}
            <div className="card p-5 lg:col-span-2">
                <div className="section-title" style={{ marginBottom: 16 }}>Water & Screen Time — 14 Days</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    {/* Water */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span style={{ fontSize: 12, color: '#4a7a99', fontWeight: 600 }}>💧 Water Intake</span>
                            <div style={{ display: 'flex', gap: 12, fontSize: 11, color: '#4a7a99' }}>
                                <span>Avg: <span style={{ color: '#06b6d4', fontWeight: 600 }}>{avgWater.toFixed(1)} glasses</span></span>
                                <span>Goal days: <span style={{ color: '#34d399', fontWeight: 600 }}>{waterGoalDays}/14</span></span>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={120}>
                            <BarChart data={last14Days} barSize={10}>
                                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<WaterTooltip />} cursor={false} />
                                <Bar dataKey="water" radius={[3, 3, 0, 0]}>
                                    {last14Days.map((entry, i) => (
                                        <Cell key={i} fill={entry.water >= 8 ? '#34d399' : '#06b6d4'} fillOpacity={entry.water === 0 ? 0.2 : 0.85} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, fontSize: 10, color: '#4a7a99' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#34d399', display: 'inline-block' }} /> Goal reached (8+)</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#06b6d4', display: 'inline-block' }} /> Under goal</span>
                        </div>
                    </div>

                    {/* Screen Time */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                            <span style={{ fontSize: 12, color: '#4a7a99', fontWeight: 600 }}>🖥 Screen Time</span>
                            <span style={{ fontSize: 11, color: '#4a7a99' }}>
                                Avg: <span style={{ color: screenColor(avgScreen), fontWeight: 600 }}>{avgScreen.toFixed(1)}h/day</span>
                            </span>
                        </div>
                        <ResponsiveContainer width="100%" height={120}>
                            <BarChart data={last14Days} barSize={10}>
                                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <Tooltip content={<ScreenTooltip />} cursor={false} />
                                <Bar dataKey="screen" radius={[3, 3, 0, 0]}>
                                    {last14Days.map((entry, i) => (
                                        <Cell key={i} fill={screenColor(entry.screen)} fillOpacity={entry.screen === 0 ? 0.2 : 0.85} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, fontSize: 10, color: '#4a7a99' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#34d399', display: 'inline-block' }} /> &lt;4h</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#f59e0b', display: 'inline-block' }} /> 4–6h</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: '#ef4444', display: 'inline-block' }} /> &gt;6h</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Gratitude & Reading ── */}
            <div className="card p-5">
                <div className="section-title" style={{ marginBottom: 16 }}>📝 Gratitude Journal</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {/* Stats row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <div style={{ background: '#0c2d4a', borderRadius: 10, padding: '12px 14px', border: '1px solid #1e3a55' }}>
                            <div style={{ fontSize: 10, color: '#4a7a99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Entries (14 days)</div>
                            <div style={{ fontSize: 24, fontWeight: 700, color: '#34d399', marginTop: 4 }}>{gratitudeDays}</div>
                            <div style={{ fontSize: 11, color: '#4a7a99', marginTop: 2 }}>out of 14 days</div>
                        </div>
                        <div style={{ background: '#0c2d4a', borderRadius: 10, padding: '12px 14px', border: '1px solid #1e3a55' }}>
                            <div style={{ fontSize: 10, color: '#4a7a99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Current Streak</div>
                            <div style={{ fontSize: 24, fontWeight: 700, color: '#06b6d4', marginTop: 4 }}>{gratStreak}</div>
                            <div style={{ fontSize: 11, color: '#4a7a99', marginTop: 2 }}>consecutive days</div>
                        </div>
                    </div>
                    {/* 14-day dot grid */}
                    <div>
                        <div style={{ fontSize: 11, color: '#4a7a99', marginBottom: 6 }}>Last 14 days</div>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {last14Days.map((d, i) => (
                                <div key={i} title={`${d.day}: ${d.hasGratitude ? 'Written' : 'No entry'}`}
                                    style={{ width: 20, height: 20, borderRadius: 4, background: d.hasGratitude ? '#34d399' : '#1a2a3a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {d.hasGratitude && <span style={{ fontSize: 10 }}>✓</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ fontSize: 11, color: '#4a7a99', fontStyle: 'italic' }}>
                        {gratitudeDays === 0 ? 'Start journaling to see your consistency here.' :
                         gratitudeDays >= 10 ? '🌟 Excellent journaling consistency!' :
                         gratitudeDays >= 5 ? '👍 Good habit — keep it up!' :
                         'Try to journal a little more consistently.'}
                    </div>
                </div>
            </div>

            <div className="card p-5">
                <div className="section-title" style={{ marginBottom: 16 }}>📚 Reading Progress</div>
                {books.length === 0 ? (
                    <div style={{ color: '#4a7a99', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>
                        No books tracked yet. Add books in the Reading card.
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {/* Summary stats */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                            {[
                                { label: 'Total Books', value: books.length, color: '#06b6d4' },
                                { label: 'Finished', value: finishedBooks, color: '#34d399' },
                                { label: 'In Progress', value: activeBooks, color: '#f59e0b' },
                            ].map(s => (
                                <div key={s.label} style={{ background: '#0c2d4a', borderRadius: 10, padding: '10px 12px', border: '1px solid #1e3a55', textAlign: 'center' }}>
                                    <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.value}</div>
                                    <div style={{ fontSize: 10, color: '#4a7a99', marginTop: 2 }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                        <div style={{ fontSize: 12, color: '#4a7a99' }}>
                            Total pages read: <span style={{ color: '#e2f4ff', fontWeight: 600 }}>{totalPagesRead.toLocaleString()}</span>
                        </div>
                        {/* Per-book progress bars */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {books.slice(0, 5).map(book => {
                                const pct = book.totalPages > 0 ? Math.min(100, (book.currentPage / book.totalPages) * 100) : 0;
                                return (
                                    <div key={book.id}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                            <span style={{ fontSize: 12, color: book.finished ? '#4a7a99' : '#e2f4ff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
                                                {book.finished ? '✓ ' : ''}{book.title}
                                            </span>
                                            <span style={{ fontSize: 11, color: '#4a7a99' }}>{pct.toFixed(0)}%</span>
                                        </div>
                                        <div style={{ height: 4, background: '#1e3a55', borderRadius: 999, overflow: 'hidden' }}>
                                            <div style={{ height: '100%', width: `${pct}%`, background: book.finished ? '#34d399' : '#06b6d4', borderRadius: 999 }} />
                                        </div>
                                    </div>
                                );
                            })}
                            {books.length > 5 && <div style={{ fontSize: 11, color: '#4a7a99' }}>+{books.length - 5} more books</div>}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}

// ─── Forecast helpers ─────────────────────────────────────────────────────────
function buildForecast(actual: number[], labels: string[]): { day: string; actual: number | null; forecast: number | null }[] {
    const pts = actual.map((y, x) => ({ x, y }));
    const { slope, intercept } = linReg(pts);
    const result = labels.map((day, i) => ({ day, actual: (actual[i] !== undefined ? actual[i] : null) as number | null, forecast: null as number | null }));
    if (pts.length >= 3) {
        for (let i = actual.length; i < labels.length; i++) {
            result[i] = { day: labels[i], actual: null, forecast: Math.max(0, parseFloat((slope * i + intercept).toFixed(2))) };
        }
    }
    return result;
}

function ForecastLegend({ projected, field }: { projected: number; field: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 10, color: '#4a7a99' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ display: 'inline-block', width: 16, height: 2, background: '#9BA8AB' }} /> Actual
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ display: 'inline-block', width: 16, height: 2, background: '#f59e0b', borderTop: '2px dashed #f59e0b' }} /> Forecast (linear)
                </span>
            </div>
            <span style={{ background: '#0c2d4a', color: '#f59e0b', fontSize: 11, padding: '2px 8px', borderRadius: 6, border: '1px solid rgba(245,158,11,0.3)' }}>
                Projected weekly total: ~{projected.toFixed(1)}h
            </span>
        </div>
    );
}

// ─── Main AnalyticsPage ───────────────────────────────────────────────────────
export default function AnalyticsPage({ allData, books = [], onClose }: Props) {
    const [exporting, setExporting] = useState(false);

    const last14 = Array.from({ length: 14 }, (_, i) => {
        const d = subDays(new Date(), 13 - i);
        const key = format(d, 'yyyy-MM-dd');
        const dayData: DayData = allData[key] || { sleep: 0, study: 0, coding: 0, codingSeconds: 0, workout: false, workoutNotes: '', habits: {}, mood: '', moneyEarned: 0, moneySpent: 0, igViews: 0, ytViews: 0, followers: 0, ytSubscribers: 0, notes: '' };
        const score = calcProductivityScore(dayData);
        const mood = MOODS.find(m => m.key === dayData.mood);
        return {
            day: format(d, 'MMM d'),
            sleep: dayData.sleep || 0,
            study: dayData.study || 0,
            coding: parseFloat((dayData.coding || 0).toFixed(1)),
            workout: dayData.workout ? 1 : 0,
            score,
            moneyEarned: dayData.moneyEarned || 0,
            moneySpent: dayData.moneySpent || 0,
            moodEmoji: mood?.emoji || '',
        };
    });

    // Forecast data for coding (last 14 days actual + 5 forecast)
    const forecastLabels = Array.from({ length: 19 }, (_, i) => {
        const d = subDays(new Date(), 13 - i);
        return format(d, 'MMM d');
    });
    const codingActual = last14.map(d => d.coding);
    const codingForecast = buildForecast(codingActual, forecastLabels);
    const codingProjected = codingActual.reduce((a, b) => a + b, 0) + codingForecast.filter(d => d.forecast !== null).reduce((a, d) => a + (d.forecast || 0), 0);

    const studyActual = last14.map(d => d.study);
    const studyForecast = buildForecast(studyActual, forecastLabels);
    const studyProjected = studyActual.reduce((a, b) => a + b, 0) + studyForecast.filter(d => d.forecast !== null).reduce((a, d) => a + (d.forecast || 0), 0);

    async function handleExport() {
        setExporting(true);
        try { await exportPDF(allData); } finally { setExporting(false); }
    }

    return (
        <div className="fixed inset-0 z-[100] overflow-y-auto px-4 py-8 sm:px-8 sm:py-10"
            style={{ background: 'rgba(6,20,27,0.97)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>
            <div className="max-w-[1000px] mx-auto w-full">

                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h2 style={{ fontSize: 26, fontWeight: 700, color: '#CCD0CF', letterSpacing: '-0.5px' }}>📊 Analytics</h2>
                        <p style={{ color: '#9BA8AB', fontSize: 14, marginTop: 4 }}>Last 14 days overview</p>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={handleExport} disabled={exporting}
                            style={{ background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 8, padding: '8px 16px', cursor: exporting ? 'not-allowed' : 'pointer', color: '#e2f4ff', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, opacity: exporting ? 0.6 : 1, transition: 'border-color 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.borderColor = '#06b6d4')}
                            onMouseLeave={e => (e.currentTarget.style.borderColor = '#1e3a55')}>
                            <FileDown size={14} /> {exporting ? 'Generating…' : 'Export PDF'}
                        </button>
                        <button onClick={onClose}
                            style={{ background: 'rgba(37,55,69,0.8)', border: '1px solid #4A5C6A', borderRadius: 10, padding: '8px 16px', cursor: 'pointer', color: '#CCD0CF', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                            <X size={14} /> Close
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                    {/* Productivity Score */}
                    <div className="card p-4 sm:p-5 lg:col-span-2">
                        <div className="section-title" style={{ marginBottom: 16 }}>Productivity Score — 14 Days</div>
                        <ResponsiveContainer width="100%" height={180}>
                            <AreaChart data={last14}>
                                <defs>
                                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#9BA8AB" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#9BA8AB" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#11212D', border: '1px solid #4A5C6A', borderRadius: 8, fontSize: 12, color: '#CCD0CF' }} />
                                <Area type="monotone" dataKey="score" stroke="#9BA8AB" strokeWidth={2} fill="url(#scoreGrad)" name="Score" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Sleep & Study with forecast */}
                    <div className="card p-5">
                        <div className="section-title" style={{ marginBottom: 4 }}>Sleep vs Study Hours</div>
                        {studyActual.filter(v => v > 0).length >= 3 && (
                            <div style={{ marginBottom: 8 }}>
                                <span style={{ background: '#0c2d4a', color: '#f59e0b', fontSize: 11, padding: '2px 8px', borderRadius: 6, border: '1px solid rgba(245,158,11,0.3)' }}>
                                    Projected study total: ~{studyProjected.toFixed(1)}h
                                </span>
                            </div>
                        )}
                        <ResponsiveContainer width="100%" height={180}>
                            <ComposedChart data={studyForecast} barSize={8} barGap={2}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#11212D', border: '1px solid #4A5C6A', borderRadius: 8, fontSize: 12 }} />
                                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#9BA8AB' }} />
                                <Bar dataKey="actual" fill="#9BA8AB" radius={[3, 3, 0, 0]} name="Study" />
                                {studyActual.filter(v => v > 0).length >= 3 && (
                                    <Line type="linear" dataKey="forecast" stroke="#f59e0b" strokeDasharray="6 3" dot={false} strokeWidth={1.5} connectNulls name="Forecast" />
                                )}
                            </ComposedChart>
                        </ResponsiveContainer>
                        {studyActual.filter(v => v > 0).length >= 3 && <ForecastLegend projected={studyProjected} field="study" />}
                    </div>

                    {/* Coding with forecast */}
                    <div className="card p-5">
                        <div className="section-title" style={{ marginBottom: 4 }}>Coding Hours</div>
                        {codingActual.filter(v => v > 0).length >= 3 && (
                            <div style={{ marginBottom: 8 }}>
                                <span style={{ background: '#0c2d4a', color: '#f59e0b', fontSize: 11, padding: '2px 8px', borderRadius: 6, border: '1px solid rgba(245,158,11,0.3)' }}>
                                    Projected coding total: ~{codingProjected.toFixed(1)}h
                                </span>
                            </div>
                        )}
                        <ResponsiveContainer width="100%" height={180}>
                            <ComposedChart data={codingForecast}>
                                <defs>
                                    <linearGradient id="codeGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4A5C6A" stopOpacity={0.5} />
                                        <stop offset="95%" stopColor="#4A5C6A" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#11212D', border: '1px solid #4A5C6A', borderRadius: 8, fontSize: 12, color: '#CCD0CF' }} />
                                <Area type="monotone" dataKey="actual" stroke="#9BA8AB" strokeWidth={2} fill="url(#codeGrad)" name="Coding (h)" connectNulls />
                                {codingActual.filter(v => v > 0).length >= 3 && (
                                    <Line type="linear" dataKey="forecast" stroke="#f59e0b" strokeDasharray="6 3" dot={false} strokeWidth={1.5} connectNulls name="Forecast" />
                                )}
                            </ComposedChart>
                        </ResponsiveContainer>
                        {codingActual.filter(v => v > 0).length >= 3 && <ForecastLegend projected={codingProjected} field="coding" />}
                    </div>

                    {/* Money */}
                    <div className="card p-5">
                        <div className="section-title" style={{ marginBottom: 16 }}>Money — Earned vs Spent</div>
                        <ResponsiveContainer width="100%" height={180}>
                            <AreaChart data={last14}>
                                <defs>
                                    <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#CCD0CF" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#CCD0CF" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4A5C6A" stopOpacity={0.45} />
                                        <stop offset="95%" stopColor="#4A5C6A" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="day" tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 9, fill: '#4A5C6A' }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#11212D', border: '1px solid #4A5C6A', borderRadius: 8, fontSize: 12, color: '#CCD0CF' }} />
                                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#9BA8AB' }} />
                                <Area type="monotone" dataKey="moneyEarned" stroke="#CCD0CF" strokeWidth={2} fill="url(#earnGrad)" name="Earned" />
                                <Area type="monotone" dataKey="moneySpent" stroke="#4A5C6A" strokeWidth={2} fill="url(#spendGrad)" name="Spent" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Mood */}
                    <div className="card p-5">
                        <div className="section-title" style={{ marginBottom: 16 }}>Mood History</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {last14.map((d, i) => (
                                <div key={i} style={{ textAlign: 'center', minWidth: 40 }}>
                                    <div style={{ fontSize: 22, lineHeight: 1.4 }}>{d.moodEmoji || '·'}</div>
                                    <div style={{ fontSize: 9, color: '#4A5C6A', marginTop: 2 }}>{d.day.split(' ')[1]}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* New sections */}
                    <SleepMoodCorrelation allData={allData} />
                    <PersonalRecords allData={allData} />
                    <HabitHeatmap allData={allData} />
                    <NewModulesAnalytics allData={allData} books={books} />

                </div>
            </div>
        </div>
    );
}
