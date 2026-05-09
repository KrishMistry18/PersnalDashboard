'use client';

import { useState, useEffect, useRef, Ref } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { subDays, format } from 'date-fns';
import { DayData, DEFAULT_HABITS, MOODS } from '@/utils/types';
import { getTodayKey } from '@/utils/dateUtils';
import CardControls from './CardControls';

interface Props {
    allData: Record<string, DayData>;
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// Exponential backoff fetch — retries up to maxRetries times on 429
async function fetchWithBackoff(url: string, options: RequestInit, maxRetries = 4): Promise<Response> {
    let delay = 2000; // start at 2s
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        const res = await fetch(url, options);
        if (res.status !== 429) return res;
        if (attempt === maxRetries) return res; // give up, return the 429
        // Wait with jitter before retrying
        await new Promise(r => setTimeout(r, delay + Math.random() * 500));
        delay *= 2; // 2s → 4s → 8s → 16s
    }
    throw new Error('Max retries exceeded');
}

export default function AIInsightCard({
    allData,
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const [insight, setInsight] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'ok' | 'ratelimit' | 'error'>('idle');
    const [hasKey, setHasKey] = useState(false);
    const isCollapsed = collapsed && !pinned;
    const todayKey = getTodayKey();
    const cacheKey = `ai_insight_${todayKey}`;
    const fetchedRef = useRef(false);

    useEffect(() => {
        const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
        setHasKey(!!key);
    }, []);

    async function fetchInsight(force = false) {
        const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
        if (!key) { setStatus('error'); return; }

        // Check cache first (skip on force refresh)
        if (!force) {
            try {
                const cached = localStorage.getItem(cacheKey);
                if (cached) { setInsight(cached); setStatus('ok'); return; }
            } catch { /* ignore */ }
        }

        setLoading(true);
        setStatus('idle');

        try {
            const last7 = Array.from({ length: 7 }, (_, i) => {
                const d = subDays(new Date(), 6 - i);
                const k = format(d, 'yyyy-MM-dd');
                const day = allData[k] || {} as DayData;
                return {
                    date: format(d, 'EEE MMM d'),
                    sleep: day.sleep || 0,
                    study: day.study || 0,
                    coding: day.coding || 0,
                    workout: day.workout || false,
                    mood: MOODS.find(m => m.key === day.mood)?.label || '',
                    habits: `${DEFAULT_HABITS.filter(h => day.habits?.[h]).length}/${DEFAULT_HABITS.length}`,
                };
            });

            const prompt = `You are a personal productivity coach. Based on this person's last 7 days: ${JSON.stringify(last7)}, give a 2-3 sentence personalized insight or actionable tip. Be specific and encouraging. No bullet points.`;

            const res = await fetchWithBackoff(
                `${BASE_URL}?key=${key}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
                },
                4 // up to 4 retries (total ~30s wait)
            );

            if (res.status === 429) {
                setStatus('ratelimit');
                return;
            }
            if (!res.ok) {
                setStatus('error');
                return;
            }

            const data = await res.json();
            const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
            if (!text) { setStatus('error'); return; }

            setInsight(text);
            setStatus('ok');
            try { localStorage.setItem(cacheKey, text); } catch { /* ignore */ }

        } catch {
            setStatus('error');
        } finally {
            setLoading(false);
        }
    }

    // Fetch once on mount
    useEffect(() => {
        if (!fetchedRef.current) {
            fetchedRef.current = true;
            setTimeout(() => fetchInsight(), 300);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!hasKey) return null;

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-3 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
            style={{ borderColor: 'rgba(6,182,212,0.2)' }}
        >
            {/* Header */}
            <div className="flex items-center justify-between" style={{ flexShrink: 0 }}>
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(6,182,212,0.12)', borderRadius: 8, padding: '6px' }}>
                        <Sparkles size={15} style={{ color: '#06b6d4' }} />
                    </div>
                    <span className="section-title" style={{ color: '#06b6d4' }}>AI Insight</span>
                    <span style={{ fontSize: 10, color: '#4a7a99', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.12)', borderRadius: 4, padding: '1px 6px' }}>Gemini</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                        onClick={() => fetchInsight(true)}
                        disabled={loading}
                        title="Refresh insight"
                        style={{ background: 'none', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', color: '#4a7a99', display: 'flex', alignItems: 'center', padding: 4, opacity: loading ? 0.5 : 1 }}
                    >
                        <RefreshCw size={12} style={{ animation: loading ? 'spin-slow 1s linear infinite' : 'none' }} />
                    </button>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
                    {/* Loading skeleton */}
                    {loading && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {[100, 90, 75, 55].map((w, i) => (
                                <div key={i} className="skeleton" style={{ height: 13, width: `${w}%` }} />
                            ))}
                            <p style={{ color: '#4a7a99', fontSize: 11, marginTop: 4, fontStyle: 'italic' }}>
                                Generating insight… (may take up to 30s on free tier)
                            </p>
                        </div>
                    )}

                    {/* Rate limited */}
                    {!loading && status === 'ratelimit' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <p style={{ color: '#f59e0b', fontSize: 13 }}>⏳ API rate limit reached.</p>
                            <p style={{ color: '#4a7a99', fontSize: 12, lineHeight: 1.5 }}>
                                The free Gemini tier allows ~2 requests/min. Wait a minute then click refresh — the result will be cached for the rest of today.
                            </p>
                            <button
                                onClick={() => fetchInsight(true)}
                                style={{ alignSelf: 'flex-start', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 7, padding: '5px 12px', cursor: 'pointer', color: '#f59e0b', fontSize: 12 }}
                            >
                                Retry now
                            </button>
                        </div>
                    )}

                    {/* Error */}
                    {!loading && status === 'error' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <p style={{ color: '#4a7a99', fontSize: 13, fontStyle: 'italic' }}>Could not load insight.</p>
                            <button
                                onClick={() => fetchInsight(true)}
                                style={{ alignSelf: 'flex-start', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 7, padding: '5px 12px', cursor: 'pointer', color: '#06b6d4', fontSize: 12 }}
                            >
                                Try again
                            </button>
                        </div>
                    )}

                    {/* Success */}
                    {!loading && status === 'ok' && insight && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            <p style={{ color: '#e2f4ff', fontSize: 14, lineHeight: 1.8, borderLeft: '2px solid rgba(6,182,212,0.4)', paddingLeft: 14 }}>
                                {insight}
                            </p>
                            <p style={{ fontSize: 10, color: '#4a7a99' }}>Based on your last 7 days · Cached for today</p>
                        </div>
                    )}

                    {/* No data yet */}
                    {!loading && status === 'idle' && !insight && (
                        <p style={{ color: '#4a7a99', fontSize: 13, fontStyle: 'italic' }}>
                            Add data to your cards to get a personalized insight.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
