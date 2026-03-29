'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { useRouter } from 'next/navigation'

interface Client {
    id: string; name: string; date_of_birth: string; phone: string; email: string;
    gender: string; language: string; household_size: number; custom_fields: Record<string, string>; created_at: string
}

interface ServiceEntry {
    id: string; service_type: string; service_date: string; notes: string; created_at: string;
    staff: { full_name: string } | null
}

interface ServiceType { name: string }

export default function ClientProfilePage() {
    const params = useParams()
    const clientId = params.id as string

    const [client, setClient] = useState<Client | null>(null)
    const [services, setServices] = useState<ServiceEntry[]>([])
    const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [newService, setNewService] = useState({ service_type: '', service_date: new Date().toISOString().split('T')[0], notes: '' })
    const [saving, setSaving] = useState(false)
    const [summary, setSummary] = useState<string | null>(null)
    const [summarizing, setSummarizing] = useState(false)
    const [editing, setEditing] = useState(false)
    const [editForm, setEditForm] = useState({ name: '', date_of_birth: '', phone: '', email: '', gender: '', language: '', household_size: 1 })
    const router = useRouter()

    useEffect(() => { loadClientData(); loadServiceTypes() }, [clientId])

    async function loadClientData() {
        setLoading(true)
        const { data: clientData } = await supabase.from('clients').select('*').eq('id', clientId).single()
        setClient(clientData)
        const { data: serviceData } = await supabase.from('service_entries')
            .select('id, service_type, service_date, notes, created_at, staff:profiles(full_name)')
            .eq('client_id', clientId).order('service_date', { ascending: false })
        if (serviceData) setServices(serviceData as ServiceEntry[])
        setLoading(false)
    }

    async function loadServiceTypes() {
        const { data } = await supabase.from('service_types').select('name').eq('is_active', true).order('name')
        if (data) setServiceTypes(data)
    }

    async function handleAddService(e: React.FormEvent) {
        e.preventDefault(); setSaving(true)
        const { data: { user } } = await supabase.auth.getUser()
        const { data: { session } } = await supabase.auth.getSession()
        const { data, error } = await supabase.from('service_entries').insert({
            client_id: clientId, service_type: newService.service_type, service_date: newService.service_date,
            notes: newService.notes, staff_id: user?.id,
        }).select()

        if (!error && data && data[0]) {
            if (newService.notes && newService.notes.length > 10) {
                fetch('/api/ai/detect-followups', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
                    body: JSON.stringify({ clientId, serviceEntryId: data[0].id, notes: newService.notes }),
                })
            }
            setNewService({ service_type: '', service_date: new Date().toISOString().split('T')[0], notes: '' })
            setShowForm(false); await loadClientData()
        }
        setSaving(false)
    }

    async function handleDeleteClient() {
        if (!window.confirm(`Delete ${client?.name}? This cannot be undone.`)) return
        const { error } = await supabase.from('clients').delete().eq('id', clientId)
        if (error) alert('Error: ' + error.message)
        else window.location.href = '/dashboard'
    }

    async function handleSummarize() {
        setSummarizing(true)
        const { data: { session } } = await supabase.auth.getSession()
        try {
            const response = await fetch('/api/ai/summarize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
                body: JSON.stringify({ clientId }),
            })
            const data = await response.json()
            setSummary(data.summary || 'Error: ' + (data.error || 'Failed'))
        } catch { setSummary('Error generating summary') }
        setSummarizing(false)
    }

    function startEditing() {
        if (!client) return
        setEditForm({
            name: client.name || '', date_of_birth: client.date_of_birth || '', phone: client.phone || '',
            email: client.email || '', gender: client.gender || '', language: client.language || 'English', household_size: client.household_size || 1
        })
        setEditing(true)
    }

    async function handleSaveEdit(e: React.FormEvent) {
        e.preventDefault(); setSaving(true)
        const { error } = await supabase.from('clients').update({
            name: editForm.name, date_of_birth: editForm.date_of_birth || null, phone: editForm.phone || null,
            email: editForm.email || null, gender: editForm.gender || null, language: editForm.language, household_size: editForm.household_size,
        }).eq('id', clientId)
        if (error) alert('Error: ' + error.message)
        else { setEditing(false); await loadClientData() }
        setSaving(false)
    }

    function calculateAge(dob: string) {
        if (!dob) return '—'
        const birth = new Date(dob); const now = new Date()
        let age = now.getFullYear() - birth.getFullYear()
        const m = now.getMonth() - birth.getMonth()
        if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
        return age
    }

    if (loading) return <AppLayout><div style={s.page}><p style={{ color: colors.textMuted }}>Loading...</p></div></AppLayout>
    if (!client) return <AppLayout><div style={s.page}><p>Client not found.</p></div></AppLayout>

    return (
        <AppLayout>
            <div style={{ ...s.page, maxWidth: '950px' }}>
                <button style={s.backBtn} onClick={() => window.location.href = '/dashboard'}>← Back to Dashboard</button>

                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h1 style={{ fontSize: '26px', fontWeight: 700, color: colors.text }}>{client.name}</h1>
                    <div style={s.flex('8px')}>
                        <button style={{ ...s.btn, opacity: summarizing ? 0.7 : 1 }} onClick={handleSummarize} disabled={summarizing}>
                            {summarizing ? 'Generating...' : 'AI Summary'}
                        </button>
                        <button style={s.btnDanger} onClick={handleDeleteClient}>Delete</button>
                    </div>
                </div>

                {/* AI Summary */}
                {summary && (
                    <div style={{ ...s.card, backgroundColor: '#f0f4ff', borderColor: '#bfdbfe' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text }}>AI Handoff Summary</h3>
                            <button style={s.btnSmall} onClick={() => setSummary(null)}>Close</button>
                        </div>
                        <div style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>{summary}</div>
                    </div>
                )}

                {/* Client Info */}
                <div style={s.card}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.text }}>Client Information</h3>
                        {!editing && <button style={s.btnSmall} onClick={startEditing}>Edit</button>}
                    </div>

                    {editing ? (
                        <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div style={s.grid(2)}>
                                <div><label style={s.label}>Full Name</label><input style={s.input} value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required /></div>
                                <div><label style={s.label}>Date of Birth</label><input style={s.input} type="date" value={editForm.date_of_birth} onChange={(e) => setEditForm({ ...editForm, date_of_birth: e.target.value })} /></div>
                            </div>
                            <div style={s.grid(2)}>
                                <div><label style={s.label}>Gender</label>
                                    <select style={{ ...s.select, width: '100%' }} value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}>
                                        <option value="">Select...</option><option value="Male">Male</option><option value="Female">Female</option><option value="Non-binary">Non-binary</option>
                                    </select></div>
                                <div><label style={s.label}>Language</label>
                                    <select style={{ ...s.select, width: '100%' }} value={editForm.language} onChange={(e) => setEditForm({ ...editForm, language: e.target.value })}>
                                        <option value="English">English</option><option value="Spanish">Spanish</option><option value="Arabic">Arabic</option><option value="Other">Other</option>
                                    </select></div>
                            </div>
                            <div style={s.grid(2)}>
                                <div><label style={s.label}>Phone</label><input style={s.input} value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} /></div>
                                <div><label style={s.label}>Email</label><input style={s.input} value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} /></div>
                            </div>
                            <div><label style={s.label}>Household Size</label><input style={s.input} type="number" min="1" value={editForm.household_size} onChange={(e) => setEditForm({ ...editForm, household_size: parseInt(e.target.value) || 1 })} /></div>
                            <div style={s.flex()}>
                                <button type="submit" style={{ ...s.btn, opacity: saving ? 0.7 : 1 }} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
                                <button type="button" style={s.btnOutline} onClick={() => setEditing(false)}>Cancel</button>
                            </div>
                        </form>
                    ) : (
                        <div style={s.grid(4, '20px')}>
                            {[
                                { label: 'Date of Birth', value: `${client.date_of_birth || '—'} (Age ${calculateAge(client.date_of_birth)})` },
                                { label: 'Gender', value: client.gender || '—' },
                                { label: 'Language', value: client.language },
                                { label: 'Household Size', value: client.household_size },
                                { label: 'Phone', value: client.phone || '—' },
                                { label: 'Email', value: client.email || '—' },
                                ...Object.entries(client.custom_fields || {}).map(([k, v]) => ({ label: k.replace(/_/g, ' '), value: v })),
                            ].map((item, i) => (
                                <div key={i}>
                                    <div style={{ fontSize: '12px', color: colors.textMuted, marginBottom: '4px', textTransform: 'capitalize' }}>{item.label}</div>
                                    <div style={{ fontSize: '14px', fontWeight: 500, color: colors.text }}>{item.value}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Service History Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.text }}>Service History ({services.length} entries)</h2>
                    <button style={showForm ? s.btnOutline : s.btn} onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Cancel' : '+ Log Service'}
                    </button>
                </div>

                {/* Add Service Form */}
                {showForm && (
                    <div style={s.card}>
                        <form onSubmit={handleAddService} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            <div style={s.grid(2)}>
                                <div>
                                    <label style={s.label}>Service Type</label>
                                    <select style={{ ...s.select, width: '100%' }} value={newService.service_type} onChange={(e) => setNewService({ ...newService, service_type: e.target.value })} required>
                                        <option value="">Select a service type...</option>
                                        {serviceTypes.map((st) => <option key={st.name} value={st.name}>{st.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label style={s.label}>Date</label>
                                    <input style={s.input} type="date" value={newService.service_date} onChange={(e) => setNewService({ ...newService, service_date: e.target.value })} required />
                                </div>
                            </div>
                            <div>
                                <label style={s.label}>Notes</label>
                                <textarea style={s.textarea} rows={4} value={newService.notes} onChange={(e) => setNewService({ ...newService, notes: e.target.value })}
                                    placeholder="Describe the service provided, observations, follow-up actions..." />
                            </div>
                            <button type="submit" style={{ ...s.btn, alignSelf: 'flex-start', opacity: saving ? 0.7 : 1 }} disabled={saving}>
                                {saving ? 'Saving...' : 'Save Service Entry'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Service List */}
                {services.length === 0 ? (
                    <div style={s.emptyState}>
                        <p style={s.emptyTitle}>No services recorded yet</p>
                        <p style={s.emptyText}>Click &quot;+ Log Service&quot; to add the first entry.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {services.map((entry) => (
                            <div key={entry.id} style={{ ...s.card, marginBottom: 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <span style={s.badge('purple')}>{entry.service_type}</span>
                                        <span style={{ fontSize: '13px', color: colors.textMuted }}>by {entry.staff?.full_name || 'Unknown'}</span>
                                    </div>
                                    <span style={{ fontSize: '13px', color: colors.textMuted }}>{entry.service_date}</span>
                                </div>
                                {entry.notes && <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.6' }}>{entry.notes}</p>}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    )
}