'use client';

import { useState } from 'react';
import { callGemini, hasApiKey } from '@/utils/gemini';
import { getTodayKey } from '@/utils/dateUtils';

export function useGoalSuggestion(cardType: string) {
    const [suggestion, setSuggestion] = useState<string>('');
    const [loading, setLoading] = useState(false);

    async function fetchSuggestion(last14Data: unknown[]) {
        if (!hasApiKey()) return;

        // Check cache
        const cacheKey = `goal_suggestion_${cardType}_${getTodayKey()}`;
        try {
            const cached = localStorage.getItem(cacheKey);
            if (cached) { setSuggestion(cached); return; }
        } catch { /* ignore */ }

        setLoading(true);
        try {
            const prompt = `Based on this person's last 14 days of ${cardType} data: ${JSON.stringify(last14Data)}, suggest one specific, realistic goal for this week in one sentence. Example format: 'Try for 7.5h average sleep this week.' Return only the suggestion sentence, nothing else.`;
            const text = await callGemini(prompt);
            const clean = text.trim().replace(/^["']|["']$/g, '');
            setSuggestion(clean);
            try { localStorage.setItem(cacheKey, clean); } catch { /* ignore */ }
        } catch {
            setSuggestion('');
        } finally {
            setLoading(false);
        }
    }

    function dismiss() { setSuggestion(''); }

    return { suggestion, loading, fetchSuggestion, dismiss };
}
