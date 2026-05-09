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
    _date?: string; // injected by page.tsx so score can read localStorage keys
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
        sleep: 0,
        study: 0,
        coding: 0,
        codingSeconds: 0,
        workout: false,
        workoutNotes: '',
        habits: {},
        mood: '',
        moneyEarned: 0,
        moneySpent: 0,
        igViews: 0,
        ytViews: 0,
        followers: 0,
        ytSubscribers: 0,
        notes: '',
    };
}

export function calcProductivityScore(data: DayData): number {
    let score = 0;

    // ── Core metrics (80 pts) ──────────────────────────────────
    // Sleep quality (target: 7-9h) — 15 pts
    const sleep = data?.sleep || 0;
    if (sleep >= 7 && sleep <= 9) score += 15;
    else if (sleep >= 6) score += 8;

    // Study (target: 4h) — 15 pts
    score += Math.min(15, ((data?.study || 0) / 4) * 15);

    // Coding (target: 3h) — 15 pts
    score += Math.min(15, ((data?.coding || 0) / 3) * 15);

    // Workout — 15 pts
    if (data?.workout) score += 15;

    // Habits (max 20 pts)
    const totalHabits = DEFAULT_HABITS.length;
    const habits = data?.habits || {};
    const doneHabits = DEFAULT_HABITS.filter(h => habits[h]).length;
    score += Math.round((doneHabits / totalHabits) * 20);

    // ── New modules (20 pts) ───────────────────────────────────
    // Water: 8+ glasses = 5 pts, 4+ = 2 pts
    const waterKey = `water_${data?._date || ''}`;
    if (typeof window !== 'undefined') {
        try {
            const waterRaw = localStorage.getItem(waterKey);
            const glasses = waterRaw ? (JSON.parse(waterRaw)?.glasses || 0) : 0;
            if (glasses >= 8) score += 5;
            else if (glasses >= 4) score += 2;
        } catch { /* ignore */ }

        // Screen time: <4h = 5 pts, 4-6h = 2 pts, >6h = 0
        try {
            const stKey = `screentime_${data?._date || ''}`;
            const stRaw = localStorage.getItem(stKey);
            const hours = stRaw ? (JSON.parse(stRaw)?.hours || 0) : 0;
            if (hours > 0 && hours < 4) score += 5;
            else if (hours >= 4 && hours <= 6) score += 2;
        } catch { /* ignore */ }

        // Gratitude: wrote today = 5 pts
        try {
            const gKey = `gratitude_${data?._date || ''}`;
            const gRaw = localStorage.getItem(gKey);
            const gText = gRaw ? (JSON.parse(gRaw)?.text || '') : '';
            if (gText.trim().length > 10) score += 5;
        } catch { /* ignore */ }

        // Hobbies: logged today = 5 pts
        try {
            const hRaw = localStorage.getItem('hobbies_entries');
            const entries: { date: string }[] = hRaw ? JSON.parse(hRaw) : [];
            if (entries.some(e => e.date === data?._date)) score += 5;
        } catch { /* ignore */ }
    }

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
