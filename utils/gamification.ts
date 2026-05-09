import { DEFAULT_HABITS } from './types';

export type XPAction = 'sleep_log' | 'habit_complete' | 'gym_done' | 'study_hour' | 'mood_log' | 'combo_bonus' | 'challenge_complete' | 'water_goal' | 'gratitude_log' | 'hobby_log' | 'reading_update';

export interface XPEvent {
    action: XPAction;
    xp: number;
    date: string;
    habitKey?: string;
}

export interface WeeklyChallenge {
    id: string;
    title: string;
    description: string;
    target: number;
    metric: string;
    progress: number;
    completed: boolean;
    xpReward: number;
}

export interface GamificationState {
    totalXP: number;
    level: number;
    badges: Record<string, { earned: boolean; earnedDate?: string }>;
    weeklyChallenges: WeeklyChallenge[];
    weekKey: string;
    comboAwardedDates: string[];
}

export const XP_VALUES: Record<XPAction, number> = {
    sleep_log: 10,
    habit_complete: 15,
    gym_done: 25,
    study_hour: 20,
    mood_log: 5,
    combo_bonus: 0,
    challenge_complete: 0,
    water_goal: 15,       // hit 8 glasses
    gratitude_log: 10,    // wrote gratitude entry
    hobby_log: 10,        // logged a hobby/learning
    reading_update: 8,    // updated reading progress
};

export const DEFAULT_GAMIFICATION_STATE: GamificationState = {
    totalXP: 0,
    level: 1,
    badges: {},
    weeklyChallenges: [],
    weekKey: '',
    comboAwardedDates: [],
};

export function calcLevel(totalXP: number): number {
    return Math.floor(totalXP / 500) + 1;
}

export function xpToNextLevel(totalXP: number): number {
    return 500 - (totalXP % 500);
}

// ─── localStorage helpers ────────────────────────────────────────────────────

function safeGet<T>(key: string, fallback: T): T {
    try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch { return fallback; }
}

function getAllDashboardData(): Record<string, import('./types').DayData> {
    return safeGet('life-dashboard-v1', {});
}

// ─── Badge check helpers ─────────────────────────────────────────────────────

export function countDaysWhere(field: 'sleep' | 'study' | 'coding', predicate: (v: number) => boolean): number {
    const all = getAllDashboardData();
    return Object.values(all).filter(d => predicate((d[field] as number) || 0)).length;
}

export function anyDayWhereAllHabits(): boolean {
    const all = getAllDashboardData();
    return Object.values(all).some(d => DEFAULT_HABITS.filter(h => d.habits?.[h]).length === DEFAULT_HABITS.length);
}

export function longestHabitStreak(minHabits = 4): number {
    const all = getAllDashboardData();
    const keys = Object.keys(all).sort();
    let max = 0; let cur = 0;
    keys.forEach(k => {
        const done = DEFAULT_HABITS.filter(h => all[k]?.habits?.[h]).length;
        if (done >= minHabits) { cur++; max = Math.max(max, cur); } else { cur = 0; }
    });
    return max;
}

export function totalStudyHours(): number {
    const all = getAllDashboardData();
    return Object.values(all).reduce((s, d) => s + (d.study || 0), 0);
}

export function totalCodingHours(): number {
    const all = getAllDashboardData();
    return Object.values(all).reduce((s, d) => s + (d.coding || 0), 0);
}

export function totalGymDays(): number {
    const all = getAllDashboardData();
    return Object.values(all).filter(d => d.workout).length;
}

export function longestPositiveMoodStreak(): number {
    const all = getAllDashboardData();
    const keys = Object.keys(all).sort();
    let max = 0; let cur = 0;
    keys.forEach(k => {
        const m = all[k]?.mood;
        if (m === 'good' || m === 'amazing') { cur++; max = Math.max(max, cur); } else { cur = 0; }
    });
    return max;
}

export function longestSleepLogStreak(): number {
    const all = getAllDashboardData();
    const keys = Object.keys(all).sort();
    let max = 0; let cur = 0;
    keys.forEach(k => {
        if ((all[k]?.sleep || 0) > 0) { cur++; max = Math.max(max, cur); } else { cur = 0; }
    });
    return max;
}

export function completedChallengesCount(): number {
    const state = safeGet<GamificationState>('gamification_state', DEFAULT_GAMIFICATION_STATE);
    return state.weeklyChallenges.filter(c => c.completed).length;
}

export function hadPerfectWeek(): boolean {
    const state = safeGet<GamificationState>('gamification_state', DEFAULT_GAMIFICATION_STATE);
    return state.weeklyChallenges.length === 3 && state.weeklyChallenges.every(c => c.completed);
}

// ─── Badge definitions ───────────────────────────────────────────────────────

export interface BadgeDef {
    id: string;
    name: string;
    description: string;
    icon: string;
    color: string;
    check: (state: GamificationState) => boolean;
}

export const BADGE_DEFS: BadgeDef[] = [
    { id: 'centurion',      name: 'Centurion',          description: 'Reach 100 total XP',                    icon: 'Award',     color: '#06b6d4', check: s => s.totalXP >= 100 },
    { id: 'level_5',        name: 'Level 5',             description: 'Reach level 5 (2500 XP)',               icon: 'Star',      color: '#f59e0b', check: s => s.totalXP >= 2500 },
    { id: 'level_10',       name: 'Dedicated',           description: 'Reach level 10 (5000 XP)',              icon: 'Trophy',    color: '#06b6d4', check: s => s.totalXP >= 5000 },
    { id: 'early_bird',     name: 'Early Bird',          description: 'Log 8h+ sleep for 7 days total',        icon: 'Moon',      color: '#06b6d4', check: () => countDaysWhere('sleep', h => h >= 8) >= 7 },
    { id: 'grind_mode',     name: 'Grind Mode',          description: 'Log 3h+ coding for 5 days total',       icon: 'Code2',     color: '#a78bfa', check: () => countDaysWhere('coding', h => h >= 3) >= 5 },
    { id: 'monk',           name: 'Monk',                description: 'Complete all 6 habits in a single day', icon: 'Sparkles',  color: '#34d399', check: () => anyDayWhereAllHabits() },
    { id: 'iron_will',      name: 'Iron Will',           description: 'Complete a 7-day habit streak (4+/day)',icon: 'Flame',     color: '#f59e0b', check: () => longestHabitStreak() >= 7 },
    { id: 'scholar',        name: 'Scholar',             description: 'Log 50 total study hours',              icon: 'BookOpen',  color: '#34d399', check: () => totalStudyHours() >= 50 },
    { id: 'gym_rat',        name: 'Gym Rat',             description: 'Complete 20 workouts total',            icon: 'Dumbbell',  color: '#f59e0b', check: () => totalGymDays() >= 20 },
    { id: 'combo_king',     name: 'Combo King',          description: 'Earn the daily combo bonus 7 times',    icon: 'Zap',       color: '#a78bfa', check: s => s.comboAwardedDates.length >= 7 },
    { id: 'happy_streak',   name: 'Happy Streak',        description: 'Log good/amazing mood 5 days in a row', icon: 'Smile',     color: '#34d399', check: () => longestPositiveMoodStreak() >= 5 },
    { id: 'night_owl',      name: 'Consistent Sleeper',  description: 'Log sleep every day for 14 days',       icon: 'Moon',      color: '#4a7a99', check: () => longestSleepLogStreak() >= 14 },
    { id: 'deep_worker',    name: 'Deep Worker',         description: 'Log 100 total coding hours',            icon: 'Code2',     color: '#a78bfa', check: () => totalCodingHours() >= 100 },
    { id: 'challenger',     name: 'Challenger',          description: 'Complete 5 weekly challenges',          icon: 'Target',    color: '#f59e0b', check: () => completedChallengesCount() >= 5 },
    { id: 'perfect_week',   name: 'Perfect Week',        description: 'Complete all 3 weekly challenges in one week', icon: 'Crown', color: '#f59e0b', check: () => hadPerfectWeek() },
];

// ─── Challenge pool ──────────────────────────────────────────────────────────

export const CHALLENGE_POOL: Omit<WeeklyChallenge, 'progress' | 'completed'>[] = [
    { id: 'sleep_consistency', title: 'Sleep Consistency', description: 'Log 7.5h+ sleep for 5 days this week', target: 5, metric: 'sleep_days_7.5plus', xpReward: 75 },
    { id: 'habit_streak_3',    title: 'Habit Streak',      description: 'Complete all 6 habits 3 days in a row', target: 3, metric: 'habit_full_streak', xpReward: 100 },
    { id: 'study_marathon',    title: 'Study Marathon',    description: 'Log 20+ total study hours this week',   target: 20, metric: 'study_hours_total', xpReward: 80 },
    { id: 'code_every_day',    title: 'Code Every Day',    description: 'Log coding for 5 days this week',       target: 5, metric: 'coding_days', xpReward: 75 },
    { id: 'gym_warrior',       title: 'Gym Warrior',       description: 'Complete 4 workouts this week',         target: 4, metric: 'gym_days', xpReward: 60 },
    { id: 'mood_tracker',      title: 'Mood Tracker',      description: 'Log your mood every day this week',     target: 7, metric: 'mood_days', xpReward: 50 },
    { id: 'early_bird_week',   title: 'Early Bird Week',   description: 'Log 8h+ sleep for 3 days this week',   target: 3, metric: 'sleep_days_8plus', xpReward: 60 },
    { id: 'deep_work',         title: 'Deep Work',         description: 'Log 3h+ coding in a single day',       target: 3, metric: 'coding_single_day_3plus', xpReward: 70 },
    { id: 'combo_master',      title: 'Combo Master',      description: 'Earn the daily combo bonus 3 times',   target: 3, metric: 'combo_count', xpReward: 90 },
    { id: 'no_scroll_week',    title: 'Mindful Week',      description: 'Check "No Scrolling" habit 5 days',    target: 5, metric: 'no_scroll_days', xpReward: 65 },
];
