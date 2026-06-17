'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { BarChart2, ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { arrayMove } from '@dnd-kit/sortable';
import {
    DndContext, closestCenter, DragEndEvent, DragOverlay,
    DragStartEvent, PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';

import { getTodayKey, getWeekKeys } from '@/utils/dateUtils';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useCardUIState } from '@/hooks/useCardUIState';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useSupabaseData } from '@/hooks/useSupabaseData';
import { useUserStore } from '@/hooks/useUserStore';
import { useAccentColor } from '@/hooks/useAccentColor';
import { useAuth } from '@/contexts/AuthContext';
import { useGamification } from '@/contexts/GamificationContext';
import { DayData, emptyDay } from '@/utils/types';

import AuthPage from '@/components/auth/AuthPage';
import Header from '@/components/dashboard/Header';
import SortableCard from '@/components/dashboard/SortableCard';
import SleepCard from '@/components/dashboard/SleepCard';
import StudyCard from '@/components/dashboard/StudyCard';
import CodingCard from '@/components/dashboard/CodingCard';
import GymCard from '@/components/dashboard/GymCard';
import HabitsCard from '@/components/dashboard/HabitsCard';
import MoodCard from '@/components/dashboard/MoodCard';
import MoneyCard from '@/components/dashboard/MoneyCard';
import NotesCard from '@/components/dashboard/NotesCard';
import AnalyticsPage from '@/components/dashboard/AnalyticsPage';
import CommandPalette from '@/components/dashboard/CommandPalette';
import ShortcutsModal from '@/components/dashboard/ShortcutsModal';
import WeeklyChallengesCard from '@/components/dashboard/WeeklyChallengesCard';
import BadgesModal from '@/components/dashboard/BadgesModal';
import WaterCard from '@/components/dashboard/WaterCard';
import ScreenTimeCard from '@/components/dashboard/ScreenTimeCard';
import GratitudeCard from '@/components/dashboard/GratitudeCard';
import ReadingCard from '@/components/dashboard/ReadingCard';
import HobbiesCard from '@/components/dashboard/HobbiesCard';

const DEFAULT_ORDER = [
    'sleep', 'habits', 'coding', 'gym', 'study', 'mood',
    'water', 'screentime', 'gratitude', 'money', 'notes', 'reading',
];

export default function DashboardPage() {
    const { user, loading: authLoading, signOut } = useAuth();
    const { allData, updateDay, loaded: dataLoaded } = useSupabaseData();
    const [viewingDate, setViewingDate] = useState(getTodayKey());
    const [showAnalytics, setShowAnalytics] = useState(false);
    const [showPalette, setShowPalette] = useState(false);
    const [showShortcuts, setShowShortcuts] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);

    const [cardOrder, setCardOrder] = useLocalStorage<string[]>('dashboard_card_order', DEFAULT_ORDER);
    const mergedOrder = [
        ...cardOrder.filter(id => DEFAULT_ORDER.includes(id)),
        ...DEFAULT_ORDER.filter(id => !cardOrder.includes(id)),
    ];

    const { getState, toggleCollapse, togglePin } = useCardUIState();
    const { badgesOpen, setBadgesOpen, setAllData: setGamAllData } = useGamification();
    useAccentColor();

    // Books from Supabase user_store (for analytics)
    type BookType = { id: string; title: string; currentPage: number; totalPages: number; finished: boolean };
    const [books] = useUserStore<BookType[]>('reading_books', []);

    // Keep gamification context in sync with Supabase data
    useEffect(() => {
        if (dataLoaded && Object.keys(allData).length > 0) {
            setGamAllData(allData);
        }
    }, [allData, dataLoaded, setGamAllData]);

    const sleepRef = useRef<HTMLDivElement>(null);
    const studyRef = useRef<HTMLDivElement>(null);
    const codingRef = useRef<HTMLDivElement>(null);
    const gymRef = useRef<HTMLDivElement>(null);
    const habitsRef = useRef<HTMLDivElement>(null);
    const moodRef = useRef<HTMLDivElement>(null);
    const cardRefs = { sleep: sleepRef, study: studyRef, coding: codingRef, gym: gymRef, habits: habitsRef, mood: moodRef };

    useEffect(() => setMounted(true), []);

    const todayKey = getTodayKey();
    const isToday = viewingDate === todayKey;
    const rawTodayData: DayData = allData[viewingDate] || emptyDay();
    // Inject _date so calcProductivityScore can read localStorage keys for new modules
    const todayData: DayData = { ...rawTodayData, _date: viewingDate };
    const weekData: DayData[] = getWeekKeys().map(key => ({ ...(allData[key] || emptyDay()), _date: key }));

    function handleUpdateDay(partial: Partial<DayData>) {
        updateDay(viewingDate, partial);
    }

    function prevDay() {
        const d = new Date(viewingDate + 'T00:00:00');
        d.setDate(d.getDate() - 1);
        setViewingDate(format(d, 'yyyy-MM-dd'));
    }

    function nextDay() {
        const d = new Date(viewingDate + 'T00:00:00');
        d.setDate(d.getDate() + 1);
        setViewingDate(format(d, 'yyyy-MM-dd'));
    }

    function jumpToToday() { setViewingDate(getTodayKey()); }

    const closeAll = useCallback(() => {
        setShowAnalytics(false);
        setShowPalette(false);
        setShowShortcuts(false);
    }, []);

    useKeyboardShortcuts({
        cardRefs,
        setAnalyticsOpen: setShowAnalytics,
        setShortcutsOpen: setShowShortcuts,
        setPaletteOpen: setShowPalette,
        closeAll,
    });

    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

    function handleDragStart(event: DragStartEvent) { setActiveId(event.active.id as string); }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        setActiveId(null);
        if (over && active.id !== over.id) {
            const oldIndex = mergedOrder.indexOf(active.id as string);
            const newIndex = mergedOrder.indexOf(over.id as string);
            setCardOrder(arrayMove(mergedOrder, oldIndex, newIndex));
        }
    }

    function renderCard(id: string, asOverlay = false) {
        const { collapsed, pinned } = getState(id);
        const cp = asOverlay ? {} : {
            collapsed, pinned,
            onToggleCollapse: () => toggleCollapse(id),
            onTogglePin: () => togglePin(id),
        };

        const cardEl = (() => {
            switch (id) {
                case 'sleep':   return asOverlay ? <SleepCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} /> : <SleepCard ref={sleepRef} today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'study':   return asOverlay ? <StudyCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} /> : <StudyCard ref={studyRef} today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'coding':  return asOverlay ? <CodingCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} /> : <CodingCard ref={codingRef} today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'gym':     return asOverlay ? <GymCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} /> : <GymCard ref={gymRef} today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'habits':  return asOverlay ? <HabitsCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} /> : <HabitsCard ref={habitsRef} today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'mood':    return asOverlay ? <MoodCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} /> : <MoodCard ref={moodRef} today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'money':   return <MoneyCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'notes':   return <NotesCard today={todayData} onUpdate={handleUpdateDay} {...cp} />;
                case 'water':   return <WaterCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'screentime': return <ScreenTimeCard today={todayData} weekData={weekData} onUpdate={handleUpdateDay} {...cp} />;
                case 'gratitude':  return <GratitudeCard today={todayData} onUpdate={handleUpdateDay} {...cp} />;
                case 'reading':    return <ReadingCard {...cp} />;
                case 'hobbies':    return <HobbiesCard {...cp} />;
                case 'challenges': return <WeeklyChallengesCard {...cp} />;
                default: return null;
            }
        })();

        if (asOverlay) return cardEl;
        return (
            <SortableCard key={id} id={id} className="">
                {cardEl}
            </SortableCard>
        );
    }

    // Show auth page if not logged in
    if (!mounted || authLoading) {
        return (
            <div style={{ minHeight: '100vh', background: '#060d18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(6,182,212,0.2)', borderTopColor: '#06b6d4', animation: 'spin-slow 0.8s linear infinite' }} />
            </div>
        );
    }

    if (!user) return <AuthPage />;

    // Show loading while data syncs from Supabase
    if (!dataLoaded) {
        return (
            <div style={{ minHeight: '100vh', background: '#060d18', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(6,182,212,0.2)', borderTopColor: '#06b6d4', animation: 'spin-slow 0.8s linear infinite' }} />
                <p style={{ color: '#4a7a99', fontSize: 14 }}>Loading your dashboard…</p>
            </div>
        );
    }

    const userName = user.user_metadata?.name || user.email?.split('@')[0] || 'Krish';

    return (
        <div style={{ minHeight: '100vh', background: '#060d18' }}>
            <Header
                today={todayData}
                userName={userName}
                onOpenPalette={() => setShowPalette(true)}
                onOpenShortcuts={() => setShowShortcuts(true)}
            />

            {/* Date navigation bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-8 py-4 relative z-10"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(15,31,53,0.4)', backdropFilter: 'blur(24px) saturate(150%)', WebkitBackdropFilter: 'blur(24px) saturate(150%)' }}>
                <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0" style={{ scrollbarWidth: 'none' }}>
                    <button onClick={prevDay} style={{ background: 'rgba(30,58,85,0.3)', border: '1px solid rgba(30,58,85,0.6)', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', color: '#8ab4cc', display: 'flex', alignItems: 'center' }}>
                        <ChevronLeft size={15} />
                    </button>
                    <div style={{ textAlign: 'center', minWidth: 150 }}>
                        <span style={{ color: '#e2f4ff', fontWeight: 600, fontSize: 14 }}>
                            {isToday ? 'Today · ' : ''}{format(new Date(viewingDate + 'T00:00:00'), 'EEEE, MMM d')}
                        </span>
                    </div>
                    <button onClick={nextDay} disabled={isToday} style={{ background: 'rgba(30,58,85,0.3)', border: '1px solid rgba(30,58,85,0.6)', borderRadius: 8, padding: '5px 8px', cursor: isToday ? 'not-allowed' : 'pointer', color: isToday ? '#1e3a55' : '#8ab4cc', display: 'flex', alignItems: 'center' }}>
                        <ChevronRight size={15} />
                    </button>
                    {!isToday && (
                        <button onClick={jumpToToday} style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', color: '#06b6d4', fontSize: 12, fontWeight: 600 }}>
                            Jump to Today
                        </button>
                    )}
                </div>
                <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto justify-between sm:justify-end">
                    <span style={{ fontSize: 11, color: '#4b4a56' }}>
                        <kbd style={{ background: '#1c1c26', border: '1px solid #ffffff10', borderRadius: 4, padding: '1px 5px', marginRight: 4 }}>⌘K</kbd>palette
                        &nbsp;
                        <kbd style={{ background: '#1c1c26', border: '1px solid #ffffff10', borderRadius: 4, padding: '1px 5px', marginRight: 4 }}>?</kbd>shortcuts
                    </span>
                    <button onClick={() => setShowAnalytics(true)}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: 'linear-gradient(135deg, #0891b2, #0e7490)', border: 'none', borderRadius: 8, cursor: 'pointer', color: 'white', fontSize: 12, fontWeight: 600, boxShadow: '0 0 16px rgba(6,182,212,0.2)' }}>
                        <BarChart2 size={13} /> Analytics
                    </button>
                    <button onClick={signOut}
                        title="Sign out"
                        style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 12px', background: 'rgba(30,58,85,0.3)', border: '1px solid rgba(30,58,85,0.6)', borderRadius: 8, cursor: 'pointer', color: '#8ab4cc', fontSize: 12 }}>
                        <LogOut size={13} /> Sign out
                    </button>
                </div>
            </div>

            {/* Main grid */}
            <div className="p-4 sm:p-5 md:p-8 max-w-[1400px] mx-auto">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                    <SortableContext items={mergedOrder} strategy={rectSortingStrategy}>
                        <motion.div
                            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                        >
                            {mergedOrder.map(id => renderCard(id))}
                        </motion.div>
                    </SortableContext>
                    <DragOverlay>
                        {activeId ? (
                            <div style={{ opacity: 0.9, transform: 'scale(1.02)', pointerEvents: 'none' }}>
                                {renderCard(activeId, true)}
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>

                {/* Fixed bottom row: Weekly Challenges + Hobbies */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-4 md:mt-6">
                    {renderCard('challenges')}
                    {renderCard('hobbies')}
                </div>
            </div>

            {showAnalytics && <AnalyticsPage allData={allData} books={books} onClose={() => setShowAnalytics(false)} />}
            {showPalette && (
                <CommandPalette
                    onClose={() => setShowPalette(false)}
                    cardRefs={cardRefs}
                    setAnalyticsOpen={setShowAnalytics}
                    setShortcutsOpen={setShowShortcuts}
                    jumpToToday={jumpToToday}
                />
            )}
            {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}
            {badgesOpen && <BadgesModal onClose={() => setBadgesOpen(false)} />}

            <div style={{ textAlign: 'center', padding: '24px', color: '#1e3a55', fontSize: 11 }}>
                Data synced to Supabase · Built for Krish 🚀
            </div>
        </div>
    );
}
