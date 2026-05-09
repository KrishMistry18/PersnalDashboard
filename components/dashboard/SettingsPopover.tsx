'use client';

import { useEffect, useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useAccentColor, ACCENT_PRESETS } from '@/hooks/useAccentColor';

interface Props {
    onClose: () => void;
}

export default function SettingsPopover({ onClose }: Props) {
    const panelRef = useRef<HTMLDivElement>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const [userName, setUserName] = useLocalStorage<string>('life-dashboard-user-v1', '');
    const [avatar, setAvatar] = useLocalStorage<string>('user_avatar', '');
    const { accent, setAccent } = useAccentColor();

    // Close on outside click
    useEffect(() => {
        function onMouseDown(e: MouseEvent) {
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
                onClose();
            }
        }
        document.addEventListener('mousedown', onMouseDown);
        return () => document.removeEventListener('mousedown', onMouseDown);
    }, [onClose]);

    // Close on Escape
    useEffect(() => {
        function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose(); }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            if (result.length > 50 * 1024) {
                // Compress to 128x128
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 128; canvas.height = 128;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, 128, 128);
                    setAvatar(canvas.toDataURL('image/jpeg', 0.8));
                };
                img.src = result;
            } else {
                setAvatar(result);
            }
        };
        reader.readAsDataURL(file);
    }

    function handleReset() {
        if (window.confirm('Reset name, avatar, and color?')) {
            setUserName('');
            setAvatar('');
            setAccent('#06b6d4');
        }
    }

    const initials = (typeof userName === 'string' ? userName : '').trim().charAt(0).toUpperCase() || '?';
    const selectedPreset = ACCENT_PRESETS.find(p => p.value === accent);

    return (
        <div
            ref={panelRef}
            style={{
                position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 40,
                background: '#0d1e30', border: '1px solid #1e3a55', borderRadius: 16,
                padding: 20, width: 300,
                boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
            }}
        >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <span style={{ color: '#e2f4ff', fontWeight: 600, fontSize: 14 }}>Settings</span>
                <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', display: 'flex', alignItems: 'center' }}>
                    <X size={14} />
                </button>
            </div>

            {/* Section 1: Profile */}
            <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, color: '#4a7a99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 }}>
                    Your name
                </label>
                <input
                    className="input-field"
                    value={typeof userName === 'string' ? userName : ''}
                    onChange={e => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    style={{ fontSize: 13 }}
                />

                <label style={{ fontSize: 11, color: '#4a7a99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginTop: 12, marginBottom: 6 }}>
                    Avatar
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {/* Avatar preview */}
                    {avatar ? (
                        <img src={avatar} alt="avatar" style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover', border: `2px solid var(--color-accent-user, #06b6d4)` }} />
                    ) : (
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#0c2d4a', border: `2px solid var(--color-accent-user, #06b6d4)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 500, color: 'var(--color-accent-user, #06b6d4)' }}>
                            {initials}
                        </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <button
                            onClick={() => fileRef.current?.click()}
                            style={{ background: 'rgba(74,92,106,0.2)', border: '1px solid #1e3a55', borderRadius: 7, padding: '5px 10px', cursor: 'pointer', color: '#9BA8AB', fontSize: 12, display: 'flex', alignItems: 'center', gap: 5 }}
                        >
                            <Upload size={12} /> Upload photo
                        </button>
                        {avatar && (
                            <button
                                onClick={() => setAvatar('')}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 11, textAlign: 'left', padding: 0 }}
                            >
                                Remove
                            </button>
                        )}
                    </div>
                    <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />
                </div>
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: '#1e3a55', marginBottom: 16 }} />

            {/* Section 2: Accent Color */}
            <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, color: '#4a7a99', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 10 }}>
                    Accent color
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {ACCENT_PRESETS.map(preset => (
                        <button
                            key={preset.value}
                            onClick={() => setAccent(preset.value)}
                            title={preset.name}
                            style={{
                                width: 28, height: 28, borderRadius: '50%',
                                background: preset.value, border: 'none', cursor: 'pointer',
                                outline: accent === preset.value ? `3px solid white` : '3px solid transparent',
                                outlineOffset: 2,
                                transform: accent === preset.value ? 'scale(1.15)' : 'scale(1)',
                                transition: 'transform 0.15s, outline 0.15s',
                            }}
                        />
                    ))}
                </div>
                <div style={{ fontSize: 11, color: '#4a7a99', marginTop: 8 }}>
                    Using: {selectedPreset?.name || 'Custom'} ({accent})
                </div>
            </div>

            {/* Divider */}
            <div style={{ height: 1, background: '#1e3a55', marginBottom: 12 }} />

            {/* Section 3: Reset */}
            <button
                onClick={handleReset}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: 12, padding: 0, opacity: 0.7 }}
            >
                Reset all settings
            </button>
        </div>
    );
}
