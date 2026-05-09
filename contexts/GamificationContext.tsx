'use client';

import { createContext, useContext, useCallback, useRef, ReactNode } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useToast } from './ToastContext';
import {
    GamificationState, XPAction, XPEvent, WeeklyChallenge,
    DEFAULT_GAMIFICATION_STATE, XP_VALUES, BADGE_DEFS, CHALLENGE_POOL,
    calcLevel, longestHabitStreak, anyDayWhereAllHabits,
} from '@/utils/gamification';
import { DEFAULT_HABITS } from '@/utils/types';
import { getTodayKey, getISOWeekKey, getWeekDayKeys } from '@/utils/dateUtils';

interface GamCtx {
    state: GamificationState;
    awardXP: (action: XPAction, date: string, amount?: number, habitKey?: string) => void;
    checkAndAwardCombo: (date: string, allData?: Record<string, import('@/utils/types').DayData>) => void;
    setBadgesOpen: (open: boolean) => void;
    badgesOpen: boolean;
    setAllData: (data: Record<string, import('@/utils/types').DayData>) => void;
}

const GamificationContext = createContext<GamCtx>({
    state: DEFAULT_GAMIFICATION_STATE,
    awardXP: () => {},
    checkAndAwardCombo: () => {},
    setBadgesOpen: () => {},
    badgesOpen: false,
    setAllData: () => {},
});

export function useGamification() { return useContext(GamificationContext); }

function safeGet<T>(key: string, fallback: T): T {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch { return fallback; }
}

function computeChallengeProgress(challenge: WeeklyChallenge, weekKeys: string[], allData: Record<string, import('@/utils/types').DayData>): number {
    switch (challenge.metric) {
        case 'sleep_days_7.5plus': return weekKeys.filter(k => (allData[k]?.sleep || 0) >= 7.5).length;
        case 'sleep_days_8plus':   return weekKeys.filter(k => (allData[k]?.sleep || 0) >= 8).length;
        case 'study_hours_total':  return weekKeys.reduce((s, k) => s + (allData[k]?.study || 0), 0);
        case 'coding_days':        return weekKeys.filter(k => (allData[k]?.coding || 0) > 0).length;
        case 'gym_days':           return weekKeys.filter(k => allData[k]?.workout).length;
        case 'mood_days':          return weekKeys.filter(k => allData[k]?.mood).length;
        case 'coding_single_day_3plus': return weekKeys.some(k => (allData[k]?.coding || 0) >= 3) ? challenge.target : weekKeys.filter(k => (allData[k]?.coding || 0) >= 3).length;
        case 'habit_full_streak': {
            let max = 0; let cur = 0;
            weekKeys.forEach(k => { const done = DEFAULT_HABITS.filter(h => allData[k]?.habits?.[h]).length; if (done === DEFAULT_HABITS.length) { cur++; max = Math.max(max, cur); } else cur = 0; });
            return max;
        }
        case 'combo_count': {
            const state = safeGet<GamificationState>('gamification_state', DEFAULT_GAMIFICATION_STATE);
            return weekKeys.filter(k => state.comboAwardedDates.includes(k)).length;
        }
        case 'no_scroll_days': return weekKeys.filter(k => allData[k]?.habits?.['No Scrolling']).length;
        default: return 0;
    }
}

export function GamificationProvider({ children }: { children: ReactNode }) {
    const { showToast } = useToast();
    const [state, setState] = useLocalStorage<GamificationState>('gamification_state', DEFAULT_GAMIFICATION_STATE);
    const [badgesOpen, setBadgesOpen] = useLocalStorage<boolean>('badges_modal_open', false);
    // Store allData from Supabase so challenges can read it
    const allDataRef = useRef<Record<string, import('@/utils/types').DayData>>({});

    function setAllData(data: Record<string, import('@/utils/types').DayData>) {
        allDataRef.current = data;
    }

    const checkBadges = useCallback((currentState: GamificationState): GamificationState => {
        let updated = { ...currentState, badges: { ...currentState.badges } };
        let changed = false;
        BADGE_DEFS.forEach(def => {
            if (!updated.badges[def.id]?.earned && def.check(updated)) {
                updated.badges[def.id] = { earned: true, earnedDate: getTodayKey() };
                changed = true;
                showToast({ type: 'badge', message: `${def.name} unlocked! 🏆` });
            }
        });
        return changed ? updated : currentState;
    }, [showToast]);

    const checkChallengeProgress = useCallback((currentState: GamificationState): GamificationState => {
        if (!currentState.weeklyChallenges.length) return currentState;
        // Use Supabase data if available, fall back to localStorage
        const allData = Object.keys(allDataRef.current).length > 0
            ? allDataRef.current
            : safeGet<Record<string, import('@/utils/types').DayData>>('life-dashboard-v1', {});
        const weekKeys = getWeekDayKeys(currentState.weekKey);
        let updated = { ...currentState, weeklyChallenges: currentState.weeklyChallenges.map(c => ({ ...c })) };
        let xpToAdd = 0;
        updated.weeklyChallenges = updated.weeklyChallenges.map(c => {
            if (c.completed) return c;
            const progress = computeChallengeProgress(c, weekKeys, allData);
            const nowComplete = progress >= c.target;
            if (nowComplete && !c.completed) {
                xpToAdd += c.xpReward;
                showToast({ type: 'challenge', message: `Challenge complete! +${c.xpReward} XP` });
            }
            return { ...c, progress, completed: nowComplete };
        });
        if (xpToAdd > 0) {
            updated.totalXP += xpToAdd;
            updated.level = calcLevel(updated.totalXP);
            const log = safeGet<XPEvent[]>('xp_log', []);
            log.push({ action: 'challenge_complete', xp: xpToAdd, date: getTodayKey() });
            localStorage.setItem('xp_log', JSON.stringify(log));
        }
        return updated;
    }, [showToast]);

    const awardXP = useCallback((action: XPAction, date: string, amount?: number, habitKey?: string) => {
        if (date !== getTodayKey()) return;
        // Dedup check
        const log = safeGet<XPEvent[]>('xp_log', []);
        if (action !== 'habit_complete' && action !== 'study_hour' && action !== 'challenge_complete' && action !== 'combo_bonus') {
            if (log.some(e => e.action === action && e.date === date)) return;
        }
        if (action === 'habit_complete' && habitKey) {
            if (log.some(e => e.action === 'habit_complete' && e.date === date && e.habitKey === habitKey)) return;
        }
        const xp = amount ?? XP_VALUES[action];
        log.push({ action, xp, date, habitKey });
        localStorage.setItem('xp_log', JSON.stringify(log));
        setState(prev => {
            const newXP = prev.totalXP + xp;
            let next: GamificationState = { ...prev, totalXP: newXP, level: calcLevel(newXP) };
            next = checkBadges(next);
            next = checkChallengeProgress(next);
            return next;
        });
        if (action !== 'combo_bonus' && action !== 'challenge_complete') {
            showToast({ type: 'xp', message: `+${xp} XP`, xpAmount: xp });
        }
    }, [setState, checkBadges, checkChallengeProgress, showToast]);

    const checkAndAwardCombo = useCallback((date: string) => {
        if (date !== getTodayKey()) return;
        setState(prev => {
            if (prev.comboAwardedDates.includes(date)) return prev;
            // Use Supabase data if available
            const allData = Object.keys(allDataRef.current).length > 0
                ? allDataRef.current
                : safeGet<Record<string, import('@/utils/types').DayData>>('life-dashboard-v1', {});
            const day = allData[date];
            if (!day) return prev;
            const sleepOk = (day.sleep || 0) > 0;
            const gymOk = day.workout === true;
            const habitsOk = DEFAULT_HABITS.filter(h => day.habits?.[h]).length >= 4;
            const moodOk = !!day.mood;
            if (!sleepOk || !gymOk || !habitsOk || !moodOk) return prev;
            const log = safeGet<XPEvent[]>('xp_log', []);
            const todayXP = log.filter(e => e.date === date).reduce((s, e) => s + e.xp, 0);
            const bonus = todayXP;
            log.push({ action: 'combo_bonus', xp: bonus, date });
            localStorage.setItem('xp_log', JSON.stringify(log));
            showToast({ type: 'combo', message: 'Daily combo! 2× XP bonus — sleep + gym + habits + mood ✓' });
            const newXP = prev.totalXP + bonus;
            let next: GamificationState = { ...prev, totalXP: newXP, level: calcLevel(newXP), comboAwardedDates: [...prev.comboAwardedDates, date] };
            next = checkBadges(next);
            next = checkChallengeProgress(next);
            return next;
        });
    }, [setState, checkBadges, checkChallengeProgress, showToast]);

    // Ensure weekly challenges are fresh
    const ensureWeeklyChallenges = useCallback(() => {
        const weekKey = getISOWeekKey(new Date());
        if (state.weekKey === weekKey && state.weeklyChallenges.length === 3) return;
        const shuffled = [...CHALLENGE_POOL].sort(() => Math.random() - 0.5).slice(0, 3);
        const challenges: WeeklyChallenge[] = shuffled.map(c => ({ ...c, progress: 0, completed: false }));
        setState(prev => ({ ...prev, weekKey, weeklyChallenges: challenges }));
    }, [state.weekKey, state.weeklyChallenges.length, setState]);

    // Run on mount
    if (typeof window !== 'undefined') {
        ensureWeeklyChallenges();
    }

    return (
        <GamificationContext.Provider value={{ state, awardXP, checkAndAwardCombo, setBadgesOpen: (v) => setBadgesOpen(v), badgesOpen, setAllData }}>
            {children}
        </GamificationContext.Provider>
    );
}
