'use client';

import { useEffect } from 'react';
import { X, Lock, Moon, Code2, Sparkles, Flame, BookOpen, Dumbbell, Zap, Star, Trophy, Smile, Award, Target, Crown } from 'lucide-react';
import { BADGE_DEFS } from '@/utils/gamification';
import { useGamification } from '@/contexts/GamificationContext';
import { format } from 'date-fns';

const ICON_MAP: Record<string, React.ElementType> = {
    Moon, Code2, Sparkles, Flame, BookOpen, Dumbbell, Zap, Star, Trophy, Smile, Award, Target, Crown,
};

export default function BadgesModal({ onClose }: { onClose: () => void }) {
    const { state } = useGamification();
    const earned = BADGE_DEFS.filter(b => state.badges[b.id]?.earned).length;

    useEffect(() => {
        function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose(); }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
            onClick={onClose}>
            <div className="w-full max-w-2xl animate-fade-in"
                style={{ background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 20, padding: 24, maxHeight: '80vh', overflowY: 'auto' }}
                onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div>
                        <h2 style={{ color: '#e2f4ff', fontSize: 18, fontWeight: 700 }}>Achievement Wall</h2>
                        <p style={{ color: '#4a7a99', fontSize: 12, marginTop: 2 }}>{earned} / {BADGE_DEFS.length} earned</p>
                    </div>
                    <button onClick={onClose} style={{ background: 'rgba(74,122,153,0.2)', border: '1px solid #1e3a55', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', color: '#4a7a99', display: 'flex', alignItems: 'center' }}>
                        <X size={14} />
                    </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
                    {BADGE_DEFS.map(badge => {
                        const isEarned = state.badges[badge.id]?.earned;
                        const earnedDate = state.badges[badge.id]?.earnedDate;
                        const Icon = ICON_MAP[badge.icon] || Trophy;
                        return (
                            <div key={badge.id} style={{
                                background: isEarned ? '#0c2d4a' : '#080f1a',
                                border: `1px solid ${isEarned ? '#1e3a55' : '#0f1e2e'}`,
                                borderRadius: 12, padding: 14, opacity: isEarned ? 1 : 0.4,
                                position: 'relative',
                            }}>
                                {!isEarned && (
                                    <div style={{ position: 'absolute', top: 8, right: 8 }}>
                                        <Lock size={10} style={{ color: '#4a7a99' }} />
                                    </div>
                                )}
                                <Icon size={28} style={{ color: isEarned ? badge.color : '#4a7a99' }} />
                                <div style={{ color: '#e2f4ff', fontSize: 12, fontWeight: 500, marginTop: 8 }}>{badge.name}</div>
                                <div style={{ color: '#4a7a99', fontSize: 10, marginTop: 4, lineHeight: 1.4 }}>{badge.description}</div>
                                {isEarned && earnedDate && (
                                    <div style={{ color: '#34d399', fontSize: 10, marginTop: 6 }}>
                                        Earned {format(new Date(earnedDate + 'T00:00:00'), 'dd MMM')}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
