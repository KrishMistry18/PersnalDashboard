'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabase';
import { useAuth } from '@/contexts/AuthContext';

// Generic hook to persist any JSON value to Supabase user_store table
// Falls back to localStorage if Supabase isn't available
export function useUserStore<T>(key: string, defaultValue: T): [T, (val: T | ((prev: T) => T)) => void, boolean] {
    const { user } = useAuth();
    const [value, setValueState] = useState<T>(defaultValue);
    const [loaded, setLoaded] = useState(false);

    const load = useCallback(async () => {
        if (!user) {
            // Fall back to localStorage
            try {
                const raw = localStorage.getItem(`userstore_${key}`);
                if (raw) setValueState(JSON.parse(raw));
            } catch { /* ignore */ }
            setLoaded(true);
            return;
        }

        try {
            const { data, error } = await supabase
                .from('user_store')
                .select('value')
                .eq('user_id', user.id)
                .eq('key', key)
                .maybeSingle();

            if (!error && data?.value !== undefined) {
                setValueState(data.value as T);
            }
        } catch {
            // Table may not exist — fall back to localStorage
            try {
                const raw = localStorage.getItem(`userstore_${key}`);
                if (raw) setValueState(JSON.parse(raw));
            } catch { /* ignore */ }
        } finally {
            setLoaded(true);
        }
    }, [user, key]);

    useEffect(() => { load(); }, [load]);

    const setValue = useCallback((updater: T | ((prev: T) => T)) => {
        setValueState(prev => {
            const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev) : updater;

            // Persist to localStorage immediately (fast)
            try { localStorage.setItem(`userstore_${key}`, JSON.stringify(next)); } catch { /* ignore */ }

            // Sync to Supabase in background
            if (user) {
                supabase.from('user_store').upsert({
                    user_id: user.id,
                    key,
                    value: next as unknown as Record<string, unknown>,
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'user_id,key' }).then(({ error }) => {
                    if (error && !error.message?.includes('does not exist')) {
                        // Silently ignore — localStorage is the fallback
                    }
                });
            }

            return next;
        });
    }, [user, key]);

    return [value, setValue, loaded];
}
