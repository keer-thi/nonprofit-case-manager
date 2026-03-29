'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { useRouter } from 'next/navigation'

interface FollowUp {
    id: string; action: string; due_date: string | null; urgency: string; category: string;
    is_completed: boolean; created_at: string; clients: { id: string; name: string } | null
}

export default function FollowUpsPage() {
    const [followUps, setFollowUps] = useState<FollowUp[]>([])
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    useEffect(() => { loadFollowUps() }, [])

    async function loadFollowUps() {
        const { data } = await supabase.from('follow_ups').select('*, clients(id, name)')
            .eq('is_completed', false).order('due_date', { ascending: true, nullsFirst: false })
        if (data) setFollowUps(data as FollowUp[])
        setLoading(false)
    }

    async function markComplete(id: string) {
        await supabase.from('follow_ups').update({ is_completed: true }).eq('id', id)
        setFollowUps(followUps.filter(f => f.id !== id))
    }

    function isOverdue(date: string | null) { return date ? new Date(date) < new Date() : false }

    const urgencyColor = (u: string) => {
        const map: Record<string, 'red' | 'yellow' | 'blue' | 'green'> = { urgent: 'red', high: 'yellow', normal: 'blue', low: 'green' }
        return map[u] || 'gray'
    }

    return (
        <AppLayout>
            <div style={s.page}>
                <h1 style={s.pageTitle}>Follow-Ups</h1>
                <p style={s.pageSubtitle}>AI-detected action items from case notes</p>

                {loading ? <p style={{ color: colors.textMuted }}>Loading...</p> : followUps.length === 0 ? (
                    <div style={s.emptyState}>
                        <p style={s.emptyTitle}>No pending follow-ups</p>
                        <p style={s.emptyText}>Follow-ups are automatically detected when you log service notes.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {followUps.map((fu) => (
                            <div key={fu.id} style={{ ...s.card, marginBottom: 0, borderColor: isOverdue(fu.due_date) ? colors.danger : colors.border }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ ...s.flex('8px'), marginBottom: '8px' }}>
                                            <span style={s.badge(urgencyColor(fu.urgency) as any)}>{fu.urgency}</span>
                                            {fu.category && <span style={s.badge('gray')}>{fu.category}</span>}
                                            {isOverdue(fu.due_date) && <span style={s.badge('red')}>OVERDUE</span>}
                                        </div>
                                        <p style={{ fontSize: '15px', fontWeight: 500, color: colors.text, marginBottom: '6px' }}>{fu.action}</p>
                                        <p style={{ fontSize: '13px', color: colors.textSecondary }}>
                                            Client: <span style={{ ...s.link }} onClick={() => window.location.href = `/clients/${fu.clients?.id}`}>{fu.clients?.name}</span>
                                            {fu.due_date && ` · Due: ${fu.due_date}`}
                                        </p>
                                    </div>
                                    <button style={s.btnSmall} onClick={() => markComplete(fu.id)}>Mark Done</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    )
}