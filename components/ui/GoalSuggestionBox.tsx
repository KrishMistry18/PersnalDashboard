'use client';

import { Wand2, X, Loader } from 'lucide-react';
import { hasApiKey } from '@/utils/gemini';

interface Props {
    suggestion: string;
    loading: boolean;
    onFetch: () => void;
    onDismiss: () => void;
}

export default function GoalSuggestionBox({ suggestion, loading, onFetch, onDismiss }: Props) {
    if (!hasApiKey()) return null;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {/* Trigger button */}
            {!suggestion && (
                <button
                    onClick={onFetch}
                    disabled={loading}
                    style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        background: 'none', border: '1px solid rgba(6,182,212,0.25)',
                        borderRadius: 7, padding: '4px 10px', cursor: loading ? 'not-allowed' : 'pointer',
                        color: '#4a7a99', fontSize: 11, transition: 'all 0.15s',
                        alignSelf: 'flex-start',
                    }}
                >
                    {loading
                        ? <><Loader size={11} style={{ animation: 'spin-slow 1s linear infinite' }} /> Thinking...</>
                        : <><Wand2 size={11} style={{ color: '#06b6d4' }} /> Suggest goal</>
                    }
                </button>
            )}

            {/* Suggestion box */}
            {suggestion && (
                <div style={{
                    background: '#0c2d4a', borderLeft: '2px solid #06b6d4',
                    borderRadius: '0 6px 6px 0', padding: '8px 12px',
                    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8,
                }}>
                    <p style={{ color: '#e2f4ff', fontSize: 13, lineHeight: 1.5, flex: 1, margin: 0 }}>
                        ✨ {suggestion}
                    </p>
                    <button
                        onClick={onDismiss}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', padding: 0, flexShrink: 0, display: 'flex', alignItems: 'center' }}
                    >
                        <X size={12} />
                    </button>
                </div>
            )}
        </div>
    );
}
