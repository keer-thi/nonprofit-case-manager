'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { useRouter } from 'next/navigation'

interface Client {
    id: string; name: string; date_of_birth: string; phone: string; email: string;
    gender: string; language: string; household_size: number; created_at: string
}

interface FollowUp {
    id: string; action: string; due_date: string | null; urgency: string;
    clients: { name: string } | null
}

interface RecentService {
    service_type: string; service_date: string; clients: { name: string } | null
}

export default function DashboardPage() {
    const [clients, setClients] = useState<Client[]>([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [filterLang, setFilterLang] = useState('')
    const [filterGender, setFilterGender] = useState('')
    const [sortField, setSortField] = useState('created_at')
    const [sortAsc, setSortAsc] = useState(false)
    const [userName, setUserName] = useState('')
    const [followUps, setFollowUps] = useState<FollowUp[]>([])
    const [recentServices, setRecentServices] = useState<RecentService[]>([])
    const [showClients, setShowClients] = useState(false)
    const router = useRouter()

    useEffect(() => { checkAuth() }, [])

    async function checkAuth() {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { window.location.href = '/login'; return }
        const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).single()
        if (profile) setUserName(profile.full_name)
        await Promise.all([loadClients(), loadFollowUps(), loadRecentServices()])
    }

    async function loadClients(searchTerm = '') {
        setLoading(true)
        let query = supabase.from('clients').select('*').order(sortField, { ascending: sortAsc })
        if (searchTerm) query = query.ilike('name', `%${searchTerm}%`)
        if (filterLang) query = query.eq('language', filterLang)
        if (filterGender) query = query.eq('gender', filterGender)
        const { data } = await query
        if (data) setClients(data)
        setLoading(false)
    }

    async function loadFollowUps() {
        const { data } = await supabase.from('follow_ups').select('id, action, due_date, urgency, clients(name)')
            .eq('is_completed', false).order('due_date', { ascending: true }).limit(5)
        if (data) setFollowUps(data as FollowUp[])
    }

    async function loadRecentServices() {
        const { data } = await supabase.from('service_entries').select('service_type, service_date, clients(name)')
            .order('created_at', { ascending: false }).limit(5)
        if (data) setRecentServices(data as RecentService[])
    }

    useEffect(() => { loadClients(search) }, [sortField, sortAsc, filterLang, filterGender])

    function handleSearch(value: string) { setSearch(value); loadClients(value) }

    function calculateAge(dob: string) {
        if (!dob) return '—'
        const birth = new Date(dob); const now = new Date()
        let age = now.getFullYear() - birth.getFullYear()
        const m = now.getMonth() - birth.getMonth()
        if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
        return age
    }

    function getGreeting() {
        const h = new Date().getHours()
        if (h < 12) return 'Good morning'
        if (h < 17) return 'Good afternoon'
        return 'Good evening'
    }

    const languages = [...new Set(clients.map(c => c.language).filter(Boolean))]
    const genders = [...new Set(clients.map(c => c.gender).filter(Boolean))]
    const overdueCount = followUps.filter(f => f.due_date && new Date(f.due_date) < new Date()).length

    return (
        <AppLayout>
            <div style={{ padding: '28px 36px' }}>

                {/* Welcome */}
                <div style={{ marginBottom: '28px' }}>
                    <h1 style={{ fontSize: '26px', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                        {getGreeting()}, {userName.split(' ')[0]}
                    </h1>
                    <p style={{ fontSize: '14px', color: '#64748b' }}>
                        You have {clients.length} clients, {followUps.length} pending follow-ups{overdueCount > 0 ? `, and ${overdueCount} overdue` : ''}.
                    </p>
                </div>

                {/* Alert Cards */}
                {!loading && (followUps.length > 0 || clients.length === 0) && (
                    <div style={{ display: 'flex', gap: '14px', marginBottom: '24px', flexWrap: 'wrap' }}>
                        {overdueCount > 0 && (
                            <a href="/follow-ups" style={{
                                flex: 1, minWidth: '200px', padding: '16px 20px', borderRadius: '12px',
                                backgroundColor: '#fef2f2', border: '1px solid #fecaca', textDecoration: 'none', display: 'block',
                            }}>
                                <div style={{ fontSize: '13px', fontWeight: 600, color: '#991b1b', marginBottom: '4px' }}>Overdue Follow-Ups</div>
                                <div style={{ fontSize: '28px', fontWeight: 700, color: '#dc2626' }}>{overdueCount}</div>
                                <div style={{ fontSize: '12px', color: '#991b1b', marginTop: '4px' }}>Click to review →</div>
                            </a>
                        )}
                        {followUps.length > 0 && (
                            <a href="/follow-ups" style={{
                                flex: 1, minWidth: '200px', padding: '16px 20px', borderRadius: '12px',
                                backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', textDecoration: 'none', display: 'block',
                            }}>
                                <div style={{ fontSize: '13px', fontWeight: 600, color: '#5b21b6', marginBottom: '4px' }}>Pending Follow-Ups</div>
                                <div style={{ fontSize: '28px', fontWeight: 700, color: '#7c3aed' }}>{followUps.length}</div>
                                <div style={{ fontSize: '12px', color: '#5b21b6', marginTop: '4px' }}>AI-detected from case notes →</div>
                            </a>
                        )}
                        {clients.length === 0 && (
                            <a href="/clients/new" style={{
                                flex: 1, minWidth: '200px', padding: '16px 20px', borderRadius: '12px', display: 'block',
                                backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', textDecoration: 'none',
                            }}>
                                <div style={{ fontSize: '15px', fontWeight: 600, color: '#065f46', marginBottom: '4px' }}>Welcome to CaseManager!</div>
                                <div style={{ fontSize: '13px', color: '#059669' }}>Start by adding your first client →</div>
                            </a>
                        )}
                    </div>
                )}

                {/* Quick Actions + Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>

                    {/* Quick Actions */}
                    <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', marginBottom: '14px' }}>Quick Actions</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                            <a href="/clients/new" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #a7f3d0', backgroundColor: '#ecfdf5', color: '#059669', fontWeight: 600, fontSize: '13px', textDecoration: 'none', textAlign: 'center', display: 'block' }}>+ New Client</a>
                            <a href="/clients/scan" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd6fe', backgroundColor: '#f5f3ff', color: '#7c3aed', fontWeight: 600, fontSize: '13px', textDecoration: 'none', textAlign: 'center', display: 'block' }}>AI Scan Form</a>
                            <a href="/search" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd6fe', backgroundColor: '#f5f3ff', color: '#7c3aed', fontWeight: 600, fontSize: '13px', textDecoration: 'none', textAlign: 'center', display: 'block' }}>AI Search</a>
                            <a href="/reports" style={{ padding: '12px', borderRadius: '8px', border: '1px solid #a7f3d0', backgroundColor: '#ecfdf5', color: '#059669', fontWeight: 600, fontSize: '13px', textDecoration: 'none', textAlign: 'center', display: 'block' }}>View Reports</a>
                        </div>
                    </div>

                    {/* Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {[
                            { label: 'Total Clients', value: clients.length, bg: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', border: '#a7f3d0', color: '#065f46' },
                            { label: 'Languages', value: languages.length, bg: 'linear-gradient(135deg, #f5f3ff, #ede9fe)', border: '#ddd6fe', color: '#5b21b6' },
                            { label: 'Female', value: clients.filter(c => c.gender === 'Female').length, bg: 'linear-gradient(135deg, #fdf4ff, #fae8ff)', border: '#f0abfc', color: '#86198f' },
                            { label: 'Male', value: clients.filter(c => c.gender === 'Male').length, bg: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', border: '#a7f3d0', color: '#065f46' },
                        ].map(stat => (
                            <div key={stat.label} style={{ background: stat.bg, border: `1px solid ${stat.border}`, borderRadius: '12px', padding: '16px' }}>
                                <div style={{ fontSize: '11px', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{stat.label}</div>
                                <div style={{ fontSize: '28px', fontWeight: 700, color: stat.color }}>{stat.value}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Activity + Upcoming Follow-ups side by side */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
                    <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', marginBottom: '14px' }}>Recent Services</h3>
                        {recentServices.length === 0 ? (
                            <p style={{ fontSize: '13px', color: '#9ca3af' }}>No services logged yet.</p>
                        ) : recentServices.map((svc, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < recentServices.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                                <div>
                                    <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a' }}>{svc.service_type}</span>
                                    <span style={{ fontSize: '12px', color: '#9ca3af', marginLeft: '8px' }}>{(svc.clients as any)?.name}</span>
                                </div>
                                <span style={{ fontSize: '12px', color: '#9ca3af' }}>{svc.service_date}</span>
                            </div>
                        ))}
                    </div>
                    <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                            <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>Upcoming Follow-Ups</h3>
                            {followUps.length > 0 && <a href="/follow-ups" style={{ fontSize: '12px', color: '#7c3aed', textDecoration: 'none', fontWeight: 500 }}>View all →</a>}
                        </div>
                        {followUps.length === 0 ? (
                            <p style={{ fontSize: '13px', color: '#9ca3af' }}>No pending follow-ups. AI will detect them from your case notes.</p>
                        ) : followUps.map((fu, i) => (
                            <div key={fu.id} style={{ padding: '8px 0', borderBottom: i < followUps.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                                <div style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a', marginBottom: '2px' }}>{fu.action}</div>
                                <div style={{ fontSize: '12px', color: '#9ca3af' }}>
                                    {(fu.clients as any)?.name}{fu.due_date ? ` · Due ${fu.due_date}` : ''}
                                    {fu.due_date && new Date(fu.due_date) < new Date() && (
                                        <span style={{ color: '#dc2626', fontWeight: 600, marginLeft: '6px' }}>OVERDUE</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Client List Toggle */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <button onClick={() => setShowClients(!showClients)} style={{
                        fontSize: '16px', fontWeight: 600, color: '#0f172a', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                    }}>
                        Client Directory ({clients.length})
                        <span style={{ fontSize: '12px', color: '#9ca3af', transition: 'transform 0.2s', transform: showClients ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                    </button>
                    <button onClick={() => window.location.href = '/clients/new'} style={{
                        padding: '8px 16px', fontSize: '13px', fontWeight: 600, color: '#fff', backgroundColor: '#059669',
                        border: 'none', borderRadius: '8px', cursor: 'pointer',
                    }}>+ Add Client</button>
                </div>

                {showClients && (
                    <>
                        {/* Filters */}
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
                            <input placeholder="Search by name..." value={search} onChange={(e) => handleSearch(e.target.value)}
                                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fff', width: '220px', outline: 'none' }} />
                            <select value={filterLang} onChange={(e) => setFilterLang(e.target.value)}
                                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fff' }}>
                                <option value="">All Languages</option>
                                {languages.map(l => <option key={l} value={l}>{l}</option>)}
                            </select>
                            <select value={filterGender} onChange={(e) => setFilterGender(e.target.value)}
                                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fff' }}>
                                <option value="">All Genders</option>
                                {genders.map(g => <option key={g} value={g}>{g}</option>)}
                            </select>
                            <select value={`${sortField}-${sortAsc}`} onChange={(e) => { const [f, a] = e.target.value.split('-'); setSortField(f); setSortAsc(a === 'true') }}
                                style={{ padding: '8px 14px', fontSize: '13px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fff' }}>
                                <option value="created_at-false">Newest</option>
                                <option value="created_at-true">Oldest</option>
                                <option value="name-true">Name A-Z</option>
                                <option value="name-false">Name Z-A</option>
                            </select>
                        </div>

                        {/* Table */}
                        <div style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                <thead>
                                    <tr>
                                        {['Name', 'Age', 'Gender', 'Language', 'Phone', 'Household'].map(h => (
                                            <th key={h} style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 600, color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.75px', borderBottom: '2px solid #e2e8f0', backgroundColor: '#f8faf9' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {clients.map((client, i) => (
                                        <tr key={client.id} onClick={() => window.location.href = `/clients/${client.id}`}
                                            style={{ cursor: 'pointer', borderBottom: i < clients.length - 1 ? '1px solid #f1f5f9' : 'none', transition: 'background 0.1s' }}
                                            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8faf9'}
                                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                            <td style={{ padding: '12px 16px', fontWeight: 500, color: '#0f172a' }}>{client.name}</td>
                                            <td style={{ padding: '12px 16px', color: '#475569' }}>{calculateAge(client.date_of_birth)}</td>
                                            <td style={{ padding: '12px 16px', color: '#475569' }}>{client.gender || '—'}</td>
                                            <td style={{ padding: '12px 16px', color: '#475569' }}>{client.language}</td>
                                            <td style={{ padding: '12px 16px', color: '#475569' }}>{client.phone || '—'}</td>
                                            <td style={{ padding: '12px 16px', color: '#475569' }}>{client.household_size}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </AppLayout>
    )
}