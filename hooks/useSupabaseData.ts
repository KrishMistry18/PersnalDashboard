'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/utils/supabase';
import { DayData, emptyDay } from '@/utils/types';
import { useAuth } from '@/contexts/AuthContext';

type AllData = Record<string, DayData>;

export function useSupabaseData() {
    const { user } = useAuth();
    const [allData, setAllDataState] = useState<AllData>({});
    const [loaded, setLoaded] = useState(false);

    // Load all data for this user from Supabase
    const loadData = useCallback(async () => {
        if (!user) { setLoaded(true); return; }
        try {
            const { data, error } = await supabase
                .from('day_data')
                .select('date, data')
                .eq('user_id', user.id);

            // If table doesn't exist yet (schema not run), just use empty state
            if (error) {
                if (error.code === '42P01' || error.message?.includes('does not exist')) {
                    console.warn('day_data table not found — run supabase-schema.sql in your Supabase SQL Editor');
                } else {
                    console.warn('Supabase load warning:', error.message);
                }
                setLoaded(true);
                return;
            }

            const map: AllData = {};
            (data || []).forEach(row => {
                map[row.date] = row.data as DayData;
            });
            setAllDataState(map);
        } catch (err) {
            // Network error or misconfiguration — fail silently, use empty state
            console.warn('Could not load data from Supabase:', err);
        } finally {
            setLoaded(true);
        }
    }, [user]);

    useEffect(() => { loadData(); }, [loadData]);

    // Upsert a single day's data
    const setAllData = useCallback(async (updater: AllData | ((prev: AllData) => AllData)) => {
        setAllDataState(prev => {
            const next = typeof updater === 'function' ? updater(prev) : updater;

            // Find changed dates and sync to Supabase
            if (user) {
                const changedDates = Object.keys(next).filter(
                    date => JSON.stringify(next[date]) !== JSON.stringify(prev[date])
                );
                changedDates.forEach(async date => {
                    try {
                        await supabase.from('day_data').upsert({
                            user_id: user.id,
                            date,
                            data: next[date] as unknown as Record<string, unknown>,
                            updated_at: new Date().toISOString(),
                        }, { onConflict: 'user_id,date' });
                    } catch {
                        // Silently ignore sync errors (table may not exist yet)
                    }
                });
            }

            return next;
        });
    }, [user]);

    function getDayData(date: string): DayData {
        return allData[date] || emptyDay();
    }

    function updateDay(date: string, partial: Partial<DayData>) {
        setAllData(prev => ({
            ...prev,
            [date]: { ...(prev[date] || emptyDay()), ...partial },
        }));
    }

    return { allData, setAllData, getDayData, updateDay, loaded };
}
