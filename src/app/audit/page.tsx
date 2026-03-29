'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { useRouter } from 'next/navigation'

interface AuditEntry {
    id: string; table_name: string; action: string; record_id: string; user_id: string;
    changes: Record<string, string>; created_at: string; userName?: string
}

export default function AuditPage() {
    const [entries, setEntries] = useState<AuditEntry[]>([])
    const [loading, setLoading] = useState(true)
    const [isAdmin, setIsAdmin] = useState(false)
    const router = useRouter()

    useEffect(() => { loadAudit() }, [])

    async function loadAudit() {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) { window.location.href = '/'; return }
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        if (profile?.role !== 'admin') { setIsAdmin(false); setLoading(false); return }
        setIsAdmin(true)
        const { data } = await supabase.from('audit_log').select('*').order('created_at', { ascending: false }).limit(100)
        if (data) {
            const userIds = [...new Set(data.map(e => e.user_id).filter(Boolean))]
            const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', userIds)
            const map = new Map(profiles?.map(p => [p.id, p.full_name]) || [])
            setEntries(data.map(e => ({ ...e, userName: map.get(e.user_id) || 'System' })))
        }
        setLoading(false)
    }

    const actionColor = (a: string) => {
        const map: Record<string, 'green' | 'blue' | 'red'> = { CREATE: 'green', INSERT: 'green', UPDATE: 'blue', DELETE: 'red' }
        return map[a] || 'gray'
    }

    return (
        <AppLayout>
            <div style={s.page}>
                <h1 style={s.pageTitle}>Audit Log</h1>
                <p style={s.pageSubtitle}>All data changes are tracked for compliance</p>

                {loading ? <p style={{ color: colors.textMuted }}>Loading...</p> : !isAdmin ? (
                    <div style={s.emptyState}>
                        <p style={s.emptyTitle}>Access Denied</p>
                        <p style={s.emptyText}>Only administrators can view the audit log.</p>
                    </div>
                ) : entries.length === 0 ? (
                    <div style={s.emptyState}>
                        <p style={s.emptyTitle}>No audit entries yet</p>
                        <p style={s.emptyText}>Changes will appear here as users create, update, or delete records.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {entries.map((entry) => {
                            const name = entry.changes?.name || entry.changes?.service_type || ''
                            return (
                                <div key={entry.id} style={{ ...s.card, marginBottom: 0, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <span style={s.badge(actionColor(entry.action) as any)}>{entry.action}</span>
                                    <div style={{ flex: 1 }}>
                                        <span style={{ fontWeight: 500, color: colors.text }}>{entry.userName}</span>
                                        <span style={{ color: colors.textSecondary }}> {entry.action.toLowerCase()}d a {entry.table_name === 'clients' ? 'client' : 'service entry'}</span>
                                        {name && <span style={{ fontWeight: 500, color: colors.text }}> &quot;{name}&quot;</span>}
                                    </div>
                                    <span style={{ fontSize: '12px', color: colors.textMuted }}>{new Date(entry.created_at).toLocaleString()}</span>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </AppLayout>
    )
}