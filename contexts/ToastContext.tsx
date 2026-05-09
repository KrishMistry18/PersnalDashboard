'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Zap, Trophy, CheckCircle, Flame } from 'lucide-react';

export interface ToastItem {
    id: string;
    message: string;
    type: 'xp' | 'badge' | 'challenge' | 'combo';
    xpAmount?: number;
}

interface ToastCtx {
    showToast: (t: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastCtx>({ showToast: () => {} });

export function useToast() { return useContext(ToastContext); }

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const showToast = useCallback((t: Omit<ToastItem, 'id'>) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        setToasts(prev => {
            // Prevent duplicate messages within 500ms
            if (prev.some(x => x.message === t.message)) return prev;
            return [...prev, { ...t, id }];
        });
        setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 3500);
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none' }}>
                {toasts.map(t => <ToastCard key={t.id} toast={t} />)}
            </div>
        </ToastContext.Provider>
    );
}

function ToastCard({ toast }: { toast: ToastItem }) {
    const icons = { xp: <Zap size={15} style={{ color: '#a78bfa' }} />, badge: <Trophy size={15} style={{ color: '#f59e0b' }} />, challenge: <CheckCircle size={15} style={{ color: '#34d399' }} />, combo: <Flame size={15} style={{ color: '#f59e0b' }} /> };
    return (
        <div style={{
            background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 12,
            padding: '12px 16px', minWidth: 260, maxWidth: 320,
            display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            animation: 'slideInToast 0.3s ease forwards',
            pointerEvents: 'auto',
        }}>
            {icons[toast.type]}
            <span style={{ color: '#e2f4ff', fontSize: 13, fontWeight: 500 }}>{toast.message}</span>
            {toast.xpAmount && <span style={{ color: '#a78bfa', fontSize: 12, marginLeft: 'auto', fontWeight: 700 }}>+{toast.xpAmount} XP</span>}
        </div>
    );
}
