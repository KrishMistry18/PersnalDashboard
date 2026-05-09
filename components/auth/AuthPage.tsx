'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function AuthPage() {
    const { signIn, signUp } = useAuth();
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(''); setSuccess('');
        if (!email || !password) { setError('Please fill in all fields.'); return; }
        if (mode === 'signup' && !name.trim()) { setError('Please enter your name.'); return; }
        if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

        setLoading(true);
        if (mode === 'signup') {
            const { error } = await signUp(email, password, name.trim());
            if (error) {
                if (error.includes('rate limit')) {
                    setError('Too many signup attempts. Please wait a few minutes and try again.');
                } else {
                    setError(error);
                }
            } else {
                // Email confirmation disabled — user is signed in immediately
                setSuccess('Account created! You are now signed in.');
            }
        } else {
            const { error } = await signIn(email, password);
            if (error) setError(error);
        }
        setLoading(false);
    }

    return (
        <div style={{
            minHeight: '100vh', background: '#060d18',
            backgroundImage: 'radial-gradient(ellipse 80% 50% at 20% -10%, rgba(6,182,212,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 110%, rgba(99,102,241,0.06) 0%, transparent 60%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                style={{ width: '100%', maxWidth: 420 }}
            >
                {/* Logo / Brand */}
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(99,102,241,0.2))', border: '1px solid rgba(6,182,212,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <Sparkles size={26} style={{ color: '#06b6d4' }} />
                    </div>
                    <h1 style={{ fontSize: 26, fontWeight: 700, color: '#e2f4ff', letterSpacing: '-0.5px' }}>
                        Life Dashboard
                    </h1>
                    <p style={{ color: '#4a7a99', fontSize: 14, marginTop: 6 }}>
                        {mode === 'signin' ? 'Welcome back — sign in to continue' : 'Create your personal dashboard'}
                    </p>
                </div>

                {/* Card */}
                <div style={{
                    background: 'linear-gradient(135deg, rgba(15,31,53,0.95), rgba(11,24,42,0.98))',
                    border: '1px solid rgba(30,58,85,0.8)', borderRadius: 20,
                    padding: 28, boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
                }}>
                    {/* Tab switcher */}
                    <div style={{ display: 'flex', background: 'rgba(6,13,24,0.6)', borderRadius: 10, padding: 3, marginBottom: 24 }}>
                        {(['signin', 'signup'] as const).map(m => (
                            <button key={m} onClick={() => { setMode(m); setError(''); setSuccess(''); }}
                                style={{
                                    flex: 1, padding: '8px 0', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                                    background: mode === m ? 'rgba(6,182,212,0.15)' : 'transparent',
                                    color: mode === m ? '#06b6d4' : '#4a7a99',
                                    boxShadow: mode === m ? '0 0 0 1px rgba(6,182,212,0.25)' : 'none',
                                }}>
                                {m === 'signin' ? 'Sign In' : 'Sign Up'}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <AnimatePresence>
                            {mode === 'signup' && (
                                <motion.div key="name" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}>
                                    <InputField icon={<User size={15} />} type="text" placeholder="Your name" value={name} onChange={setName} />
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <InputField icon={<Mail size={15} />} type="email" placeholder="Email address" value={email} onChange={setEmail} />

                        <div style={{ position: 'relative' }}>
                            <InputField icon={<Lock size={15} />} type={showPass ? 'text' : 'password'} placeholder="Password (min 6 chars)" value={password} onChange={setPassword} />
                            <button type="button" onClick={() => setShowPass(v => !v)}
                                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', display: 'flex', alignItems: 'center' }}>
                                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                        </div>

                        {error && (
                            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 8, padding: '8px 12px', color: '#fca5a5', fontSize: 13 }}>
                                {error}
                            </div>
                        )}
                        {success && (
                            <div style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', borderRadius: 8, padding: '8px 12px', color: '#6ee7b7', fontSize: 13 }}>
                                {success}
                            </div>
                        )}

                        <button type="submit" disabled={loading}
                            style={{
                                padding: '11px 0', borderRadius: 10, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
                                background: loading ? 'rgba(6,182,212,0.3)' : 'linear-gradient(135deg, #0891b2, #0e7490)',
                                color: 'white', fontSize: 14, fontWeight: 600, marginTop: 4,
                                boxShadow: loading ? 'none' : '0 0 20px rgba(6,182,212,0.25)',
                                transition: 'all 0.2s',
                            }}>
                            {loading ? 'Please wait…' : mode === 'signin' ? 'Sign In' : 'Create Account'}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: 'center', color: '#4a7a99', fontSize: 12, marginTop: 20 }}>
                    Your data is stored securely in Supabase
                </p>
            </motion.div>
        </div>
    );
}

function InputField({ icon, type, placeholder, value, onChange }: {
    icon: React.ReactNode; type: string; placeholder: string; value: string; onChange: (v: string) => void;
}) {
    return (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <div style={{ position: 'absolute', left: 12, color: '#4a7a99', display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
                {icon}
            </div>
            <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={e => onChange(e.target.value)}
                className="input-field"
                style={{ paddingLeft: 36 }}
                autoComplete={type === 'password' ? 'current-password' : type === 'email' ? 'email' : 'name'}
            />
        </div>
    );
}
