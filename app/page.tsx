'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { BarChart2, ChevronLeft, ChevronRight } from 'lucide-react';
import { arrayMove } from '@dnd-kit/sortable';
import {
    DndContext,
    closestCenter,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';

import { getTodayKey, getWeekKeys } from '@/utils/dateUtils';
import { useUserData } from '@/hooks/useUserData';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useCardUIState } from '@/hooks/useCardUIState';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { DayData, emptyDay } from '@/utils/types';

import Header from '@/components/dashboard/Header';
import SetupModal from '@/components/dashboard/SetupModal';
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
import AIInsightCard from '@/components/dashboard/AIInsightCard';
import HobbiesCard from '@/components/dashboard/HobbiesCard';
import { useGamification } from '@/contexts/GamificationContext';
import { useAccentColor } from '@/hooks/useAccentColor';
import { useAuth } from '@/contexts/AuthContext';

const DEFAULT_ORDER = ['sleep', 'habits', 'coding', 'gym', 'study', 'mood', 'water', 'screentime', 'gratitude', 'money', 'notes', 'reading', 'hobbies'];
// These two always render as a fixed bottom pair — not in the DnD grid
const BOTTOM_PAIR = ['challenges', 'aiinsight'];

export default function DashboardPage() {
    const { userName, setUserName, isLoaded, isFirstTime } = useUserData();
    const [allData, setAllData] = useLocalStorage<Record<string, DayData>>('life-dashboard-v1', {});
    const [viewingDate, setViewingDate] = useState(getTodayKey());
    const [showAnalytics, setShowAnalytics] = useState(false);
    const [showPalette, setShowPalette] = useState(false);
    const [showShortcuts, setShowShortcuts] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [activeId, setActiveId] = useState<string | null>(null);

    // Card order (drag-to-reorder) — always merge in any new cards missing from saved order
    const [cardOrder, setCardOrder] = useLocalStorage<string[]>('dashboard_card_order', DEFAULT_ORDER);
    const mergedOrder = [
        ...cardOrder.filter(id => DEFAULT_ORDER.includes(id)),
        ...DEFAULT_ORDER.filter(id => !cardOrder.includes(id)),
    ];

    // Collapse / pin state
    const { getState, toggleCollapse, togglePin } = useCardUIState();

    // Gamification
    const { state: gamState, awardXP, checkAndAwardCombo, badgesOpen, setBadgesOpen } = useGamification();
    const { user, signOut } = useAuth();

    // Accent color (sets CSS var on mount and on change)
    useAccentColor();

    // Card refs for keyboard shortcuts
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
    const todayData: DayData = allData[viewingDate] || emptyDay();
    const weekData: DayData[] = getWeekKeys().map(key => allData[key] || emptyDay());

    function updateDay(partial: Partial<DayData>) {
        setAllData(prev => ({
            ...prev,
            [viewingDate]: { ...(prev[viewingDate] || emptyDay()), ...partial }
        }));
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

    function jumpToToday() {
        setViewingDate(getTodayKey());
    }

    const closeAll = useCallback(() => {
        setShowAnalytics(false);
        setShowPalette(false);
        setShowShortcuts(false);
    }, []);

    // Keyboard shortcuts hook
    useKeyboardShortcuts({
        cardRefs,
        setAnalyticsOpen: setShowAnalytics,
        setShortcutsOpen: setShowShortcuts,
        setPaletteOpen: setShowPalette,
        closeAll,
    });

    // DnD sensors — require 8px movement before drag starts (prevents accidental drags)
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
    );

    function handleDragStart(event: DragStartEvent) {
        setActiveId(event.active.id as string);
    }

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;
        setActiveId(null);
        if (over && active.id !== over.id) {
            const oldIndex = mergedOrder.indexOf(active.id as string);
            const newIndex = mergedOrder.indexOf(over.id as string);
            setCardOrder(arrayMove(mergedOrder, oldIndex, newIndex));
        }
    }

    // Render a card by id
    function renderCard(id: string, asOverlay = false) {
        const { collapsed, pinned } = getState(id);
        const collapseProps = asOverlay ? {} : {
            collapsed,
            pinned,
            onToggleCollapse: () => toggleCollapse(id),
            onTogglePin: () => togglePin(id),
        };

        // Determine grid span for wide cards
        const isWide = false; // no more forced wide cards — let grid flow naturally
        const isFullWidth = false; // all cards same size in 3-col grid

        const cardEl = (() => {
            switch (id) {
                case 'sleep':
                    return asOverlay
                        ? <SleepCard today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />
                        : <SleepCard ref={sleepRef} today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />;
                case 'study':
                    return asOverlay
                        ? <StudyCard today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />
                        : <StudyCard ref={studyRef} today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />;
                case 'coding':
                    return asOverlay
                        ? <CodingCard today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />
                        : <CodingCard ref={codingRef} today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />;
                case 'gym':
                    return asOverlay
                        ? <GymCard today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />
                        : <GymCard ref={gymRef} today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />;
                case 'habits':
                    return asOverlay
                        ? <HabitsCard today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />
                        : <HabitsCard ref={habitsRef} today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />;
                case 'mood':
                    return asOverlay
                        ? <MoodCard today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />
                        : <MoodCard ref={moodRef} today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />;
                case 'money':
                    return <MoneyCard today={todayData} weekData={weekData} onUpdate={updateDay} {...collapseProps} />;
                case 'notes':
                    return <NotesCard today={todayData} onUpdate={updateDay} {...collapseProps} />;
                case 'water':
                    return <WaterCard {...collapseProps} />;
                case 'screentime':
                    return <ScreenTimeCard {...collapseProps} />;
                case 'gratitude':
                    return <GratitudeCard {...collapseProps} />;
                case 'reading':
                    return <ReadingCard {...collapseProps} />;
                case 'hobbies':
                    return <HobbiesCard {...collapseProps} />;
                case 'challenges':
                    return <WeeklyChallengesCard {...collapseProps} />;
                case 'aiinsight':
                    return <HobbiesCard {...collapseProps} />; // fallback for old saved orders
                default:
                    return null;
            }
        })();

        if (asOverlay) return cardEl;

        return (
            <SortableCard
                key={id}
                id={id}
                className=""
            >
                {cardEl}
            </SortableCard>
        );
    }

    if (!mounted || !isLoaded) return null;

    return (
        <div style={{ minHeight: '100vh', background: '#060d18' }}>

            {isFirstTime && <SetupModal onComplete={setUserName} />}

            <Header
                today={todayData}
                userName={userName || 'Guest'}
                onOpenPalette={() => setShowPalette(true)}
                onOpenShortcuts={() => setShowShortcuts(true)}
            />

            {/* Date navigation bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-8 py-3 relative z-10"
                style={{ borderBottom: '1px solid rgba(30,58,85,0.4)', background: 'rgba(6,13,24,0.6)' }}>
                <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0" style={{ scrollbarWidth: 'none' }}>
                    <button onClick={prevDay}
                        style={{ background: 'rgba(30,58,85,0.3)', border: '1px solid rgba(30,58,85,0.6)', borderRadius: 8, padding: '5px 8px', cursor: 'pointer', color: '#8ab4cc', display: 'flex', alignItems: 'center' }}>
                        <ChevronLeft size={15} />
                    </button>
                    <div style={{ textAlign: 'center', minWidth: 150 }}>
                        <span style={{ color: '#e2f4ff', fontWeight: 600, fontSize: 14 }}>
                            {isToday ? 'Today · ' : ''}{format(new Date(viewingDate + 'T00:00:00'), 'EEEE, MMM d')}
                        </span>
                    </div>
                    <button onClick={nextDay} disabled={isToday}
                        style={{ background: 'rgba(30,58,85,0.3)', border: '1px solid rgba(30,58,85,0.6)', borderRadius: 8, padding: '5px 8px', cursor: isToday ? 'not-allowed' : 'pointer', color: isToday ? '#1e3a55' : '#8ab4cc', display: 'flex', alignItems: 'center' }}>
                        <ChevronRight size={15} />
                    </button>
                    {!isToday && (
                        <button onClick={jumpToToday}
                            style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', color: '#06b6d4', fontSize: 12, fontWeight: 600 }}>
                            Jump to Today
                        </button>
                    )}
                </div>

                <div className="flex gap-2 sm:gap-4 items-center w-full sm:w-auto justify-between sm:justify-end">
                    <span style={{ fontSize: 11, color: '#4b4a56' }}>
                        <kbd style={{ background: '#1c1c26', border: '1px solid #ffffff10', borderRadius: 4, padding: '1px 5px', marginRight: 4 }}>S/T/C/G/H/M</kbd>focus card
                        &nbsp;&nbsp;
                        <kbd style={{ background: '#1c1c26', border: '1px solid #ffffff10', borderRadius: 4, padding: '1px 5px', marginRight: 4 }}>⌘K</kbd>palette
                        &nbsp;&nbsp;
                        <kbd style={{ background: '#1c1c26', border: '1px solid #ffffff10', borderRadius: 4, padding: '1px 5px', marginRight: 4 }}>?</kbd>shortcuts
                    </span>
                    <button onClick={() => setShowAnalytics(true)}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', background: 'linear-gradient(135deg, #0891b2, #0e7490)', border: 'none', borderRadius: 8, cursor: 'pointer', color: 'white', fontSize: 12, fontWeight: 600, boxShadow: '0 0 16px rgba(6,182,212,0.2)' }}>
                        <BarChart2 size={13} /> Analytics
                    </button>
                </div>
            </div>

            {/* Main grid with DnD */}
            <div className="p-3 sm:p-4 md:p-6 max-w-[1400px] mx-auto">
                <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                >
                    <SortableContext items={mergedOrder} strategy={rectSortingStrategy}>
                        <motion.div
                            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4"
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                        >
                            {mergedOrder.map(id => renderCard(id))}
                        </motion.div>
                    </SortableContext>

                    {/* Drag overlay — solid clone of the dragged card */}
                    <DragOverlay>
                        {activeId ? (
                            <div style={{ opacity: 0.9, transform: 'scale(1.02)', pointerEvents: 'none' }}>
                                {renderCard(activeId, true)}
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>

                {/* Fixed bottom row: Weekly Challenges + Hobbies always side-by-side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 mt-3 md:mt-4">
                    {(() => {
                        const challengesEl = renderCard('challenges');
                        const hobbiesEl = renderCard('hobbies');
                        return <>{challengesEl}{hobbiesEl}</>;
                    })()}
                </div>
            </div>

            {/* Overlays */}
            {showAnalytics && (
                <AnalyticsPage allData={allData} onClose={() => setShowAnalytics(false)} />
            )}

            {showPalette && (
                <CommandPalette
                    onClose={() => setShowPalette(false)}
                    cardRefs={cardRefs}
                    setAnalyticsOpen={setShowAnalytics}
                    setShortcutsOpen={setShowShortcuts}
                    jumpToToday={jumpToToday}
                />
            )}

            {showShortcuts && (
                <ShortcutsModal onClose={() => setShowShortcuts(false)} />
            )}

            {badgesOpen && (
                <BadgesModal onClose={() => setBadgesOpen(false)} />
            )}

            {/* Footer */}
            <div style={{ textAlign: 'center', padding: '24px', color: '#1e3a55', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                <span>Data stored in Supabase · Built for Krish 🚀</span>
                {user && (
                    <button onClick={signOut} style={{ background: 'none', border: '1px solid #1e3a55', borderRadius: 6, padding: '3px 10px', cursor: 'pointer', color: '#4a7a99', fontSize: 11 }}>
                        Sign out
                    </button>
                )}
            </div>
        </div>
    );
}
