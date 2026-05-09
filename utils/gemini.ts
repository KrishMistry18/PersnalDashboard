const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export function hasApiKey(): boolean {
    // Evaluated at runtime on the client
    return typeof window !== 'undefined' && !!(process.env.NEXT_PUBLIC_GEMINI_API_KEY);
}

export async function callGemini(prompt: string): Promise<string> {
    const key = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!key) throw new Error('No API key');

    const res = await fetch(`${BASE_URL}?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });

    if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);

    const data = await res.json();
    return data.candidates[0].content.parts[0].text as string;
}
