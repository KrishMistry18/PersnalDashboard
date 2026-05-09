export interface DayData {
    sleep: number;
    study: number;
    coding: number;
    codingSeconds: number;
    workout: boolean;
    workoutNotes: string;
    habits: Record<string, boolean>;
    mood: string;
    moneyEarned: number;
    moneySpent: number;
    igViews: number;
    ytViews: number;
    followers: number;
    ytSubscribers: number;
    notes: string;
    // New modules — stored in same Supabase day row
    waterGlasses?: number;
    screenTimeHours?: number;
    gratitudeText?: string;
    gratitudePromptIndex?: number;
    _date?: string; // injected client-side for score calculation
}

export const DEFAULT_HABITS = ['Study', 'Workout', 'No Scrolling', 'Coding', 'Read', 'Meditate'];

export const MOODS = [
    { key: 'amazing', emoji: '🤩', label: 'Amazing', color: '#4ade80' },
    { key: 'good', emoji: '😊', label: 'Good', color: '#60a5fa' },
    { key: 'okay', emoji: '😐', label: 'Okay', color: '#facc15' },
    { key: 'meh', emoji: '😕', label: 'Meh', color: '#fb923c' },
    { key: 'bad', emoji: '😞', label: 'Bad', color: '#f87171' },
    { key: 'terrible', emoji: '😭', label: 'Terrible', color: '#a78bfa' },
];

export function emptyDay(): DayData {
    return {
        sleep: 0, study: 0, coding: 0, codingSeconds: 0,
        workout: false, workoutNotes: '',
        habits: {}, mood: '',
        moneyEarned: 0, moneySpent: 0,
        igViews: 0, ytViews: 0, followers: 0, ytSubscribers: 0,
        notes: '',
        waterGlasses: 0, screenTimeHours: 0,
        gratitudeText: '', gratitudePromptIndex: 0,
    };
}

export function calcProductivityScore(data: DayData): number {
    let score = 0;

    // Sleep (15 pts)
    const sleep = data?.sleep || 0;
    if (sleep >= 7 && sleep <= 9) score += 15;
    else if (sleep >= 6) score += 8;

    // Study (15 pts)
    score += Math.min(15, ((data?.study || 0) / 4) * 15);

    // Coding (15 pts)
    score += Math.min(15, ((data?.coding || 0) / 3) * 15);

    // Workout (15 pts)
    if (data?.workout) score += 15;

    // Habits (20 pts)
    const habits = data?.habits || {};
    const doneHabits = DEFAULT_HABITS.filter(h => habits[h]).length;
    score += Math.round((doneHabits / DEFAULT_HABITS.length) * 20);

    // Water (5 pts)
    const glasses = data?.waterGlasses || 0;
    if (glasses >= 8) score += 5;
    else if (glasses >= 4) score += 2;

    // Screen time (5 pts) — reward low usage
    const screenH = data?.screenTimeHours || 0;
    if (screenH > 0 && screenH < 4) score += 5;
    else if (screenH >= 4 && screenH <= 6) score += 2;

    // Gratitude (5 pts)
    if ((data?.gratitudeText || '').trim().length > 10) score += 5;

    // Mood logged (5 pts)
    if (data?.mood) score += 5;

    return Math.min(100, Math.round(score));
}

export function getScoreColor(score: number): string {
    if (score >= 85) return '#34d399'; // excellent — green
    if (score >= 65) return '#06b6d4'; // good — cyan
    if (score >= 45) return '#f59e0b'; // fair — amber
    return '#4a7a99';                  // low — muted
}

export function getScoreLabel(score: number): string {
    if (score >= 85) return 'Excellent';
    if (score >= 65) return 'Good';
    if (score >= 45) return 'Fair';
    return 'Low';
}
