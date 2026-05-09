'use client';

import { useLocalStorage } from './useLocalStorage';

export interface CardUIState {
    collapsed: boolean;
    pinned: boolean;
}

type CardUIMap = Record<string, CardUIState>;

const DEFAULT_STATE: CardUIMap = {
    sleep:       { collapsed: false, pinned: false },
    habits:      { collapsed: false, pinned: false },
    coding:      { collapsed: false, pinned: false },
    gym:         { collapsed: false, pinned: false },
    study:       { collapsed: false, pinned: false },
    mood:        { collapsed: false, pinned: false },
    money:       { collapsed: false, pinned: false },
    social:      { collapsed: false, pinned: false },
    notes:       { collapsed: false, pinned: false },
    water:       { collapsed: false, pinned: false },
    screentime:  { collapsed: false, pinned: false },
    gratitude:   { collapsed: false, pinned: false },
    reading:     { collapsed: false, pinned: false },
};

export function useCardUIState() {
    const [state, setState] = useLocalStorage<CardUIMap>('dashboard_card_ui_state', DEFAULT_STATE);

    function getState(id: string): CardUIState {
        return state[id] ?? { collapsed: false, pinned: false };
    }

    function toggleCollapse(id: string) {
        setState(prev => ({
            ...prev,
            [id]: {
                ...(prev[id] ?? { collapsed: false, pinned: false }),
                collapsed: !(prev[id]?.collapsed ?? false),
            },
        }));
    }

    function togglePin(id: string) {
        setState(prev => ({
            ...prev,
            [id]: {
                ...(prev[id] ?? { collapsed: false, pinned: false }),
                pinned: !(prev[id]?.pinned ?? false),
            },
        }));
    }

    return { getState, toggleCollapse, togglePin };
}
