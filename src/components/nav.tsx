'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

interface NavProps { children: React.ReactNode }

export default function AppLayout({ children }: NavProps) {
    const [profile, setProfile] = useState<{ full_name: string; role: string } | null>(null)
    const [currentPath, setCurrentPath] = useState('')
    const router = useRouter()

    useEffect(() => { setCurrentPath(window.location.pathname); loadProfile() }, [])

    async function loadProfile() {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { data } = await supabase.from('profiles').select('full_name, role').eq('id', user.id).single()
        if (data) setProfile(data)
    }

    async function handleLogout() { await supabase.auth.signOut(); window.location.href = '/login' }

    const navSections = [
        {
            title: '', items: [
                { href: '/dashboard', label: '← Dashboard' },
            ]
        },
        {
            title: 'AI Tools', items: [
                { href: '/search', label: 'AI Search' },
                { href: '/clients/scan', label: 'AI Scan Intake' },
                { href: '/follow-ups', label: 'Follow-Ups' },
            ]
        },
        {
            title: 'Data', items: [
                { href: '/reports', label: 'Reports' },
                { href: '/import-export', label: 'Import / Export' },
                { href: '/audit', label: 'Audit Log' },
            ]
        },
    ]

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <aside style={{
                width: '240px', minWidth: '240px', position: 'fixed', top: 0, left: 0, height: '100vh',
                background: 'linear-gradient(180deg, #0f1a14 0%, #0c1220 100%)',
                display: 'flex', flexDirection: 'column', zIndex: 40,
            }}>
                <div style={{ padding: '24px 20px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                        <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'linear-gradient(135deg, #059669, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', color: '#fff', fontWeight: 700 }}>C</div>
                        <span style={{ fontSize: '18px', fontWeight: 700, color: '#f0fdf4' }}>CaseManager</span>
                    </div>
                    <div style={{ fontSize: '10px', color: '#4ade80', marginLeft: '44px', letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 500 }}>NONPROFIT PLATFORM</div>
                </div>

                <nav style={{ flex: 1, padding: '4px 12px', overflowY: 'auto' }}>
                    {navSections.map((section) => (
                        <div key={section.title}>
                            <div style={{ fontSize: '10px', fontWeight: 600, color: '#34d399', textTransform: 'uppercase', letterSpacing: '1.2px', padding: '16px 12px 8px' }}>{section.title}</div>
                            {section.items.map((item) => {
                                const isActive = currentPath === item.href || (item.href !== '/dashboard' && currentPath.startsWith(item.href))
                                return (
                                    <a key={item.href} href={item.href} style={{
                                        display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '8px',
                                        fontSize: '14px', textDecoration: 'none', marginBottom: '2px', transition: 'all 0.15s',
                                        backgroundColor: isActive ? 'rgba(16,185,129,0.12)' : 'transparent',
                                        color: isActive ? '#34d399' : '#94a3b8', fontWeight: isActive ? 600 : 400,
                                        borderLeft: isActive ? '3px solid #34d399' : '3px solid transparent',
                                    }}>{item.label}</a>
                                )
                            })}
                        </div>
                    ))}
                </nav>

                {profile && (
                    <div style={{ padding: '16px', borderTop: '1px solid #1e3a2f' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #059669, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#fff', fontWeight: 600 }}>
                                {profile.full_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <div style={{ fontSize: '13px', fontWeight: 600, color: '#e2e8f0' }}>{profile.full_name}</div>
                                <div style={{ fontSize: '11px', color: '#4ade80', textTransform: 'capitalize', fontWeight: 500 }}>{profile.role}</div>
                            </div>
                        </div>
                        <button onClick={handleLogout} style={{
                            width: '100%', padding: '8px', fontSize: '12px', border: '1px solid #1e3a2f',
                            borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.03)', color: '#94a3b8', cursor: 'pointer',
                        }}>Sign out</button>
                    </div>
                )}
            </aside>

            <div style={{ flex: 1, marginLeft: '240px', backgroundColor: '#f8faf9', minHeight: '100vh' }}>
                {children}
            </div>
        </div>
    )
}