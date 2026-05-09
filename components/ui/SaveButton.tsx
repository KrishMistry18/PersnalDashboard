'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';

interface Props {
    onClick: () => void;
    label?: string;
    className?: string;
    style?: React.CSSProperties;
}

export default function SaveButton({ onClick, label = 'Save', className, style }: Props) {
    const [saved, setSaved] = useState(false);

    function handleClick() {
        onClick();
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
    }

    return (
        <button
            onClick={handleClick}
            className={className}
            style={{
                background: saved ? 'rgba(52,211,153,0.12)' : '#4A5C6A',
                color: saved ? '#34d399' : '#CCD0CF',
                border: saved ? '1px solid rgba(52,211,153,0.4)' : 'none',
                borderRadius: 8,
                padding: '6px 14px',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'background 0.2s, color 0.2s, border-color 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                whiteSpace: 'nowrap',
                minWidth: 60,
                justifyContent: 'center',
                ...style,
            }}
        >
            <AnimatePresence mode="wait">
                {saved ? (
                    <motion.span
                        key="saved"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.15 }}
                        style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                    >
                        <Check size={14} /> Saved
                    </motion.span>
                ) : (
                    <motion.span
                        key="label"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ duration: 0.15 }}
                    >
                        {label}
                    </motion.span>
                )}
            </AnimatePresence>
        </button>
    );
}
