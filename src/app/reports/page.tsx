'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2', '#65a30d', '#e11d48']

interface Stats {
    total_clients: number; total_services: number; services_this_month: number;
    services_by_type: { service_type: string; count: number }[];
    services_by_month: { month: string; count: number }[];
    clients_by_language: { language: string; count: number }[];
    clients_by_gender: { gender: string; count: number }[];
    recent_services: { service_type: string; service_date: string; client_name: string }[];
}

export default function ReportsPage() {
    const [stats, setStats] = useState<Stats | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        supabase.rpc('get_dashboard_stats').then(({ data }) => { if (data) setStats(data); setLoading(false) })
    }, [])

    if (loading) return <AppLayout><div style={s.page}><p style={{ color: colors.textMuted }}>Loading reports...</p></div></AppLayout>
    if (!stats) return <AppLayout><div style={s.page}><p>Error loading reports.</p></div></AppLayout>

    return (
        <AppLayout>
            <div style={{ ...s.page, maxWidth: '1200px' }}>
                <h1 style={s.pageTitle}>Reports & Analytics</h1>
                <p style={s.pageSubtitle}>Overview of client and service data</p>

                <div style={s.grid(3)}>
                    {[
                        { label: 'Total Clients', value: stats.total_clients },
                        { label: 'Total Services', value: stats.total_services },
                        { label: 'Services This Month', value: stats.services_this_month },
                    ].map((stat) => (
                        <div key={stat.label} style={s.statCard}>
                            <div style={s.statLabel}>{stat.label}</div>
                            <div style={s.statValue}>{stat.value}</div>
                        </div>
                    ))}
                </div>

                <div style={{ ...s.card, marginTop: '20px' }}>
                    <h3 style={s.cardTitle}>Services by Type</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stats.services_by_type}>
                            <XAxis dataKey="service_type" tick={{ fontSize: 11 }} angle={-20} textAnchor="end" height={80} />
                            <YAxis tick={{ fontSize: 12 }} /><Tooltip />
                            <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div style={{ ...s.grid(2), marginTop: '20px' }}>
                    <div style={s.card}>
                        <h3 style={s.cardTitle}>Services Over Time</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={stats.services_by_month}>
                                <XAxis dataKey="month" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 12 }} /><Tooltip />
                                <Line type="monotone" dataKey="count" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={s.card}>
                        <h3 style={s.cardTitle}>Clients by Language</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={stats.clients_by_language} dataKey="count" nameKey="language" cx="50%" cy="50%" outerRadius={80}
                                    label={({ language, count }) => `${language} (${count})`}>
                                    {stats.clients_by_language?.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                                </Pie><Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div style={{ ...s.card, marginTop: '20px' }}>
                    <h3 style={s.cardTitle}>Clients by Gender</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={stats.clients_by_gender} layout="vertical">
                            <XAxis type="number" tick={{ fontSize: 12 }} /><YAxis dataKey="gender" type="category" width={100} tick={{ fontSize: 13 }} /><Tooltip />
                            <Bar dataKey="count" fill="#d97706" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div style={{ ...s.card, marginTop: '20px' }}>
                    <h3 style={s.cardTitle}>Recent Activity</h3>
                    {stats.recent_services?.map((svc, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < stats.recent_services.length - 1 ? `1px solid ${colors.borderLight}` : 'none' }}>
                            <div><span style={{ fontWeight: 500, color: colors.text }}>{svc.service_type}</span>
                                <span style={{ fontSize: '13px', color: colors.textSecondary, marginLeft: '8px' }}>for {svc.client_name}</span></div>
                            <span style={{ fontSize: '13px', color: colors.textMuted }}>{svc.service_date}</span>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    )
}