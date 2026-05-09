'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';

type Mode = 'login' | 'signup';

export default function AuthPage() {
    const router = useRouter();
    const supabase = createClient();

    const [mode, setMode] = useState<Mode>('login');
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
        setLoading(true);

        try {
            if (mode === 'signup') {
                const { error } = await supabase.auth.signUp({
                    email, password,
                    options: { data: { name } },
                });
                if (error) throw error;
                setSuccess('Account created! Check your email to confirm, then log in.');
                setMode('login');
            } else {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                router.push('/');
                router.refresh();
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{
            minHeight: '100vh', background: '#060d18',
            backgroundImage: 'radial-gradient(ellipse 80% 50% at 20% -10%, rgba(6,182,212,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 110%, rgba(99,102,241,0.06) 0%, transparent 60%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
            <div style={{ width: '100%', maxWidth: 420 }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, rgba(6,182,212,0.2), rgba(99,102,241,0.2))', border: '1px solid rgba(6,182,212,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                        <Sparkles size={28} style={{ color: '#06b6d4' }} />
                    </div>
                    <h1 style={{ fontSize: 26, fontWeight: 700, color: '#e2f4ff', letterSpacing: '-0.5px' }}>
                        Life Dashboard
                    </h1>
                    <p style={{ color: '#4a7a99', fontSize: 14, marginTop: 6 }}>
                        {mode === 'login' ? 'Welcome back — sign in to continue' : 'Create your personal dashboard'}
                    </p>
                </div>

                {/* Card */}
                <div style={{ background: 'linear-gradient(135deg, rgba(15,31,53,0.95), rgba(11,24,42,0.98))', border: '1px solid rgba(30,58,85,0.8)', borderRadius: 20, padding: 32, boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}>

                    {/* Mode tabs */}
                    <div style={{ display: 'flex', background: 'rgba(6,13,24,0.6)', borderRadius: 10, padding: 4, marginBottom: 24, border: '1px solid rgba(30,58,85,0.5)' }}>
                        {(['login', 'signup'] as Mode[]).map(m => (
                            <button key={m} onClick={() => { setMode(m); setError(''); setSuccess(''); }}
                                style={{
                                    flex: 1, padding: '8px 0', borderRadius: 7, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                                    background: mode === m ? 'rgba(6,182,212,0.15)' : 'transparent',
                                    color: mode === m ? '#06b6d4' : '#4a7a99',
                                    boxShadow: mode === m ? '0 0 0 1px rgba(6,182,212,0.3)' : 'none',
                                }}>
                                {m === 'login' ? 'Sign In' : 'Sign Up'}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {/* Name (signup only) */}
                        {mode === 'signup' && (
                            <div style={{ position: 'relative' }}>
                                <User size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a7a99' }} />
                                <input
                                    type="text" required value={name} onChange={e => setName(e.target.value)}
                                    placeholder="Your name"
                                    style={{ width: '100%', background: 'rgba(6,13,24,0.8)', border: '1px solid #1e3a55', borderRadius: 10, padding: '11px 12px 11px 36px', color: '#e2f4ff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                                    onFocus={e => e.target.style.borderColor = 'rgba(6,182,212,0.5)'}
                                    onBlur={e => e.target.style.borderColor = '#1e3a55'}
                                />
                            </div>
                        )}

                        {/* Email */}
                        <div style={{ position: 'relative' }}>
                            <Mail size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a7a99' }} />
                            <input
                                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                                placeholder="Email address"
                                style={{ width: '100%', background: 'rgba(6,13,24,0.8)', border: '1px solid #1e3a55', borderRadius: 10, padding: '11px 12px 11px 36px', color: '#e2f4ff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                                onFocus={e => e.target.style.borderColor = 'rgba(6,182,212,0.5)'}
                                onBlur={e => e.target.style.borderColor = '#1e3a55'}
                            />
                        </div>

                        {/* Password */}
                        <div style={{ position: 'relative' }}>
                            <Lock size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#4a7a99' }} />
                            <input
                                type={showPass ? 'text' : 'password'} required value={password} onChange={e => setPassword(e.target.value)}
                                placeholder="Password (min 6 characters)"
                                minLength={6}
                                style={{ width: '100%', background: 'rgba(6,13,24,0.8)', border: '1px solid #1e3a55', borderRadius: 10, padding: '11px 40px 11px 36px', color: '#e2f4ff', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}
                                onFocus={e => e.target.style.borderColor = 'rgba(6,182,212,0.5)'}
                                onBlur={e => e.target.style.borderColor = '#1e3a55'}
                            />
                            <button type="button" onClick={() => setShowPass(v => !v)}
                                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', display: 'flex', alignItems: 'center' }}>
                                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                            </button>
                        </div>

                        {/* Error / Success */}
                        {error && (
                            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 12px', color: '#fca5a5', fontSize: 13 }}>
                                {error}
                            </div>
                        )}
                        {success && (
                            <div style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.3)', borderRadius: 8, padding: '10px 12px', color: '#6ee7b7', fontSize: 13 }}>
                                {success}
                            </div>
                        )}

                        {/* Submit */}
                        <button type="submit" disabled={loading}
                            style={{
                                background: loading ? 'rgba(6,182,212,0.3)' : 'linear-gradient(135deg, #0891b2, #0e7490)',
                                border: 'none', borderRadius: 10, padding: '12px', cursor: loading ? 'not-allowed' : 'pointer',
                                color: 'white', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                                boxShadow: loading ? 'none' : '0 0 20px rgba(6,182,212,0.25)',
                                transition: 'all 0.2s', marginTop: 4,
                            }}>
                            {loading ? 'Please wait…' : (
                                <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight size={16} /></>
                            )}
                        </button>
                    </form>
                </div>

                <p style={{ textAlign: 'center', color: '#4a7a99', fontSize: 12, marginTop: 20 }}>
                    Your data is stored securely in Supabase · All entries are private
                </p>
            </div>
        </div>
    );
}
