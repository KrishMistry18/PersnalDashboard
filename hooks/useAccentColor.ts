'use client';

import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

export const ACCENT_PRESETS = [
    { name: 'Cyan',   value: '#06b6d4' },
    { name: 'Purple', value: '#a78bfa' },
    { name: 'Green',  value: '#34d399' },
    { name: 'Amber',  value: '#f59e0b' },
    { name: 'Pink',   value: '#f472b6' },
    { name: 'Rose',   value: '#fb7185' },
];

export function useAccentColor() {
    const [accent, setAccent] = useLocalStorage<string>('user_accent_color', '#06b6d4');

    useEffect(() => {
        document.documentElement.style.setProperty('--color-accent-user', accent);
        document.documentElement.style.setProperty('--color-accent-user-light', accent + 'cc');
    }, [accent]);

    return { accent, setAccent };
}
