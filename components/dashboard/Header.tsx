'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Zap, Search, Keyboard, Trophy, Flame, Settings } from 'lucide-react';
import { DayData, MOODS, calcProductivityScore, getScoreColor, getScoreLabel } from '@/utils/types';
import { useGamification } from '@/contexts/GamificationContext';
import { getTodayKey } from '@/utils/dateUtils';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useAccentColor } from '@/hooks/useAccentColor';
import SettingsPopover from './SettingsPopover';

interface Props {
    today: DayData;
    userName: string;
    onOpenPalette: () => void;
    onOpenShortcuts: () => void;
}

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
}

function Stat({ label, val, color }: { label: string; val: string; color: string }) {
    return (
        <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color }}>{val}</div>
            <div style={{ fontSize: 10, color: '#4A5C6A', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</div>
        </div>
    );
}

export default function Header({ today, userName, onOpenPalette, onOpenShortcuts }: Props) {
    const [now, setNow] = useState(new Date());
    const [settingsOpen, setSettingsOpen] = useState(false);
    const { state, setBadgesOpen } = useGamification();
    const [avatar] = useLocalStorage<string>('user_avatar', '');
    const { accent } = useAccentColor();
    const todayKey = getTodayKey();
    const isComboDay = state.comboAwardedDates.includes(todayKey);
    const xpPct = ((state.totalXP % 500) / 500) * 100;

    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    const score = calcProductivityScore(today);
    const scoreLabel = getScoreLabel(score);
    const moodEntry = MOODS.find(m => m.key === today.mood);
    const radius = 24;
    const circ = 2 * Math.PI * radius;
    const dash = (score / 100) * circ;

    const initials = userName.trim().charAt(0).toUpperCase() || '?';

    return (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4 md:px-8 py-4 md:sticky md:top-0 z-20"
            style={{
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(15,31,53,0.4)',
                backdropFilter: 'blur(24px) saturate(150%)',
                WebkitBackdropFilter: 'blur(24px) saturate(150%)',
                boxShadow: '0 4px 30px rgba(0,0,0,0.3)',
            }}>

            {/* Left: Avatar + Greeting */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {/* Avatar */}
                {avatar ? (
                    <img src={avatar} alt="avatar" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${accent}`, flexShrink: 0 }} />
                ) : (
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#0c2d4a', border: `2px solid ${accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 600, color: accent, flexShrink: 0 }}>
                        {initials}
                    </div>
                )}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h1 style={{ fontSize: 20, fontWeight: 700, color: '#e2f4ff', letterSpacing: '-0.3px' }}>
                            {getGreeting()}, <span style={{ background: 'linear-gradient(135deg, #06b6d4, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{userName || 'Krish'}</span>
                        </h1>
                        {moodEntry && (
                            <span title={`Mood: ${moodEntry.label}`} style={{ fontSize: 18, cursor: 'default' }}>{moodEntry.emoji}</span>
                        )}
                    </div>
                    <div style={{ color: '#4a7a99', fontSize: 12, marginTop: 2, fontWeight: 400 }}>
                        {format(now, 'EEEE, MMMM d, yyyy')} &nbsp;·&nbsp;
                        <span style={{ fontFamily: 'monospace', color: '#8ab4cc', fontWeight: 600 }}>
                            {format(now, 'HH:mm:ss')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Center: Command palette trigger */}
            <div className="hidden md:flex items-center justify-center order-2 md:order-2 flex-1">
                <button
                    onClick={onOpenPalette}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '7px 14px', background: 'rgba(13,30,48,0.9)',
                        border: '1px solid #1e3a55', borderRadius: 10, cursor: 'pointer',
                        color: '#4a7a99', fontSize: 13, transition: 'all 0.15s',
                        minWidth: 200,
                    }}
                >
                    <Search size={13} style={{ color: '#4a7a99' }} />
                    <span style={{ flex: 1, textAlign: 'left' }}>Quick entry...</span>
                    <kbd style={{
                        background: '#0c2d4a', border: '1px solid #1e3a55',
                        borderRadius: 5, padding: '1px 6px', fontSize: 11,
                        fontWeight: 700, color: accent, fontFamily: 'monospace',
                    }}>⌘K</kbd>
                </button>
            </div>

            {/* Right: XP + Score + Controls */}
            <div className="flex items-center gap-4 order-2 md:order-3">
                {/* XP / Level */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ background: '#1a1060', border: '1px solid rgba(167,139,250,0.4)', borderRadius: 8, padding: '3px 8px', fontSize: 11, fontWeight: 500, color: '#a78bfa' }}>
                        LVL {state.level}
                    </span>
                    <div>
                        <div style={{ width: 80, height: 6, background: '#1e3a55', borderRadius: 999, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${xpPct}%`, background: '#a78bfa', borderRadius: 999, transition: 'width 0.4s ease' }} />
                        </div>
                        <div style={{ fontSize: 9, color: '#4a7a99', marginTop: 2, textAlign: 'center' }}>{state.totalXP % 500} / 500 XP</div>
                    </div>
                    <button onClick={() => setBadgesOpen(true)} title="Achievement wall" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}>
                        <Trophy size={16} style={{ color: '#f59e0b' }} />
                    </button>
                    {isComboDay && (
                        <span style={{ background: '#2a1a08', color: '#f59e0b', fontSize: 11, padding: '3px 8px', borderRadius: 6, border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Flame size={11} /> Combo
                        </span>
                    )}
                </div>

                {/* Score ring */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <svg width={60} height={60} viewBox="0 0 60 60" style={{ transform: 'rotate(-90deg)' }}>
                        <defs>
                            <linearGradient id="heroGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#253745" />
                                <stop offset="50%" stopColor="#4A5C6A" />
                                <stop offset="100%" stopColor="#CCD0CF" />
                            </linearGradient>
                        </defs>
                        <circle cx={30} cy={30} r={radius} fill="none" stroke="rgba(74,92,106,0.3)" strokeWidth={4} />
                        <circle cx={30} cy={30} r={radius} fill="none" stroke="url(#heroGradient)" strokeWidth={4}
                            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
                            style={{ transition: 'stroke-dasharray 0.5s cubic-bezier(0.4,0,0.2,1)' }} />
                    </svg>
                    <div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: getScoreColor(score), lineHeight: 1, letterSpacing: '-0.5px' }}>{score}</div>
                        <div style={{ fontSize: 10, color: '#4A5C6A', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{scoreLabel}</div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', background: 'rgba(74,92,106,0.2)', border: '1px solid rgba(74,92,106,0.4)', borderRadius: 8 }}>
                    <Zap size={12} style={{ color: '#9BA8AB' }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#9BA8AB' }}>Productivity Score</span>
                </div>

                {/* Shortcuts button */}
                <button onClick={onOpenShortcuts} title="Keyboard shortcuts (?)"
                    style={{ background: 'rgba(74,92,106,0.2)', border: '1px solid rgba(74,92,106,0.4)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#9BA8AB', display: 'flex', alignItems: 'center', transition: 'all 0.15s' }}>
                    <Keyboard size={14} />
                </button>

                {/* Settings button + popover */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => setSettingsOpen(o => !o)}
                        title="Settings"
                        style={{ background: settingsOpen ? 'rgba(6,182,212,0.1)' : 'rgba(74,92,106,0.2)', border: `1px solid ${settingsOpen ? accent : 'rgba(74,92,106,0.4)'}`, borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: settingsOpen ? accent : '#9BA8AB', display: 'flex', alignItems: 'center', transition: 'all 0.15s' }}
                    >
                        <Settings size={14} />
                    </button>
                    {settingsOpen && <SettingsPopover onClose={() => setSettingsOpen(false)} />}
                </div>
            </div>
        </div>
    );
}
