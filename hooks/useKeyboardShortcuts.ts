'use client';

import { useEffect, RefObject } from 'react';

export interface CardRefs {
    sleep: RefObject<HTMLDivElement | null>;
    study: RefObject<HTMLDivElement | null>;
    coding: RefObject<HTMLDivElement | null>;
    gym: RefObject<HTMLDivElement | null>;
    habits: RefObject<HTMLDivElement | null>;
    mood: RefObject<HTMLDivElement | null>;
}

interface Options {
    cardRefs: CardRefs;
    setAnalyticsOpen: (open: boolean) => void;
    setShortcutsOpen: (open: boolean) => void;
    setPaletteOpen: (open: boolean) => void;
    closeAll: () => void;
}

function highlightCard(ref: RefObject<HTMLDivElement | null>) {
    const el = ref.current;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('kb-highlight');
    setTimeout(() => el.classList.remove('kb-highlight'), 1500);
}

export function useKeyboardShortcuts({
    cardRefs,
    setAnalyticsOpen,
    setShortcutsOpen,
    setPaletteOpen,
    closeAll,
}: Options) {
    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            const tag = (e.target as HTMLElement).tagName;
            const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

            // Ctrl+K / Cmd+K — command palette (always active)
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setPaletteOpen(true);
                return;
            }

            // Escape — close everything
            if (e.key === 'Escape') {
                closeAll();
                return;
            }

            // Don't fire card shortcuts while typing
            if (isTyping) return;

            switch (e.key) {
                case 's':
                case 'S':
                    highlightCard(cardRefs.sleep);
                    break;
                case 't':
                case 'T':
                    highlightCard(cardRefs.study);
                    break;
                case 'c':
                case 'C':
                    highlightCard(cardRefs.coding);
                    break;
                case 'g':
                case 'G':
                    highlightCard(cardRefs.gym);
                    break;
                case 'h':
                case 'H':
                    highlightCard(cardRefs.habits);
                    break;
                case 'm':
                case 'M':
                    highlightCard(cardRefs.mood);
                    break;
                case 'a':
                case 'A':
                    setAnalyticsOpen(true);
                    break;
                case '?':
                    setShortcutsOpen(true);
                    break;
            }
        }

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [cardRefs, setAnalyticsOpen, setShortcutsOpen, setPaletteOpen, closeAll]);
}
