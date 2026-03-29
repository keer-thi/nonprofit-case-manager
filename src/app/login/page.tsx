'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [fullName, setFullName] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [isSignUp, setIsSignUp] = useState(false)
    const [checking, setChecking] = useState(true)
    const router = useRouter()

    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (user) window.location.href = '/dashboard'
            else setChecking(false)
        })
    }, [])
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search)
            if (params.get('tab') === 'signup') setIsSignUp(true)
        }
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setLoading(true); setMessage('')
        if (isSignUp) {
            const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } })
            if (error) setMessage(error.message); else setMessage('Account created! Switch to login.')
        } else {
            const { error } = await supabase.auth.signInWithPassword({ email, password })
            if (error) setMessage(error.message); else window.location.href = '/dashboard'
        }
        setLoading(false)
    }

    if (checking) return null

    const inp: React.CSSProperties = { width: '100%', padding: '11px 14px', fontSize: '14px', border: '1px solid #d1d5db', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#111' }

    return (
        <div style={{ minHeight: '100vh', display: 'flex' }}>
            <div style={{ width: '45%', background: 'linear-gradient(160deg, #021a0f 0%, #0c1220 50%, #1a0f2e 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'linear-gradient(135deg, #059669, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: '#fff', fontWeight: 700 }}>C</div>
                    <span style={{ fontSize: '28px', fontWeight: 700, color: '#fff' }}>CaseManager</span>
                </div>
                <h1 style={{ fontSize: '36px', fontWeight: 700, color: '#fff', lineHeight: 1.2, marginBottom: '16px' }}>Client & Case Management for Nonprofits</h1>
                <p style={{ fontSize: '16px', color: '#94a3b8', lineHeight: 1.6, marginBottom: '40px' }}>Register clients, track services, generate reports, and leverage AI to save hours of manual work.</p>
                <div style={{ display: 'flex', gap: '32px' }}>
                    {[{ num: '9+', label: 'Nonprofits' }, { num: '$30', label: '/mo Cost' }, { num: 'AI', label: 'Powered' }].map((item) => (
                        <div key={item.label}><div style={{ fontSize: '24px', fontWeight: 700, color: '#60a5fa' }}>{item.num}</div><div style={{ fontSize: '12px', color: '#64748b' }}>{item.label}</div></div>
                    ))}
                </div>
            </div>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', padding: '40px' }}>
                <div style={{ width: '100%', maxWidth: '400px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#111', marginBottom: '8px' }}>{isSignUp ? 'Create an account' : 'Welcome back'}</h2>
                    <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '32px' }}>{isSignUp ? 'Get started with CaseManager' : 'Sign in to your account'}</p>

                    <div style={{ display: 'flex', marginBottom: '28px', borderRadius: '10px', backgroundColor: '#f1f5f9', padding: '4px' }}>
                        <button onClick={() => setIsSignUp(false)} style={{ flex: 1, padding: '9px', fontSize: '14px', fontWeight: 500, borderRadius: '8px', border: 'none', cursor: 'pointer', backgroundColor: !isSignUp ? '#fff' : 'transparent', color: !isSignUp ? '#111' : '#6b7280', boxShadow: !isSignUp ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>Login</button>
                        <button onClick={() => setIsSignUp(true)} style={{ flex: 1, padding: '9px', fontSize: '14px', fontWeight: 500, borderRadius: '8px', border: 'none', cursor: 'pointer', backgroundColor: isSignUp ? '#fff' : 'transparent', color: isSignUp ? '#111' : '#6b7280', boxShadow: isSignUp ? '0 1px 3px rgba(0,0,0,0.08)' : 'none' }}>Sign Up</button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {isSignUp && (
                            <div style={{ marginBottom: '18px' }}>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Full Name</label>
                                <input style={inp} type="text" placeholder="Jane Smith" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                            </div>
                        )}
                        <div style={{ marginBottom: '18px' }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Email</label>
                            <input style={inp} type="email" placeholder="you@nonprofit.org" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: '#374151', marginBottom: '6px' }}>Password</label>
                            <input style={inp} type="password" placeholder="Min 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                        </div>
                        <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', fontSize: '15px', fontWeight: 600, color: '#fff', background: 'linear-gradient(135deg, #059669, #7c3aed)', border: 'none', borderRadius: '10px', cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1 }}>
                            {loading ? (isSignUp ? 'Creating...' : 'Signing in...') : (isSignUp ? 'Create Account' : 'Sign In')}
                        </button>
                    </form>

                    {message && <p style={{ marginTop: '16px', fontSize: '13px', textAlign: 'center', color: message.includes('created') ? '#16a34a' : '#dc2626' }}>{message}</p>}
                    <p style={{ textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '32px' }}>Built for Opportunity Hack nonprofits</p>
                </div>
            </div>
        </div>
    )
}