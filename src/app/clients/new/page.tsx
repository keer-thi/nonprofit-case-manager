'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { useRouter } from 'next/navigation'

export default function NewClientPage() {
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({ name: '', date_of_birth: '', phone: '', email: '', gender: '', language: 'English', household_size: 1 })
    const router = useRouter()

    function update(field: string, value: string | number) { setForm({ ...form, [field]: value }) }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault(); setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        const { data, error } = await supabase.from('clients').insert({
            name: form.name, date_of_birth: form.date_of_birth || null, phone: form.phone || null,
            email: form.email || null, gender: form.gender || null, language: form.language,
            household_size: form.household_size, created_by: user?.id,
        }).select()
        if (error) alert('Error: ' + error.message)
        else if (data && data[0]) router.push(`/clients/${data[0].id}`)
        setLoading(false)
    }

    return (
        <AppLayout>
            <div style={{ ...s.page, maxWidth: '700px' }}>
                <button style={s.backBtn} onClick={() => window.location.href = '/dashboard'}>← Back to Dashboard</button>
                <h1 style={s.pageTitle}>Register New Client</h1>
                <p style={s.pageSubtitle}>Enter the client's information below</p>

                <div style={s.card}>
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div><label style={s.label}>Full Name *</label><input style={s.input} value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Enter full name" required /></div>
                        <div style={s.grid(2)}>
                            <div><label style={s.label}>Date of Birth</label><input style={s.input} type="date" value={form.date_of_birth} onChange={(e) => update('date_of_birth', e.target.value)} /></div>
                            <div><label style={s.label}>Gender</label>
                                <select style={{ ...s.select, width: '100%' }} value={form.gender} onChange={(e) => update('gender', e.target.value)}>
                                    <option value="">Select...</option><option value="Male">Male</option><option value="Female">Female</option><option value="Non-binary">Non-binary</option><option value="Prefer not to say">Prefer not to say</option>
                                </select>
                            </div>
                        </div>
                        <div style={s.grid(2)}>
                            <div><label style={s.label}>Phone</label><input style={s.input} type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="602-555-0100" /></div>
                            <div><label style={s.label}>Email</label><input style={s.input} type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="client@email.com" /></div>
                        </div>
                        <div style={s.grid(2)}>
                            <div><label style={s.label}>Language</label>
                                <select style={{ ...s.select, width: '100%' }} value={form.language} onChange={(e) => update('language', e.target.value)}>
                                    <option value="English">English</option><option value="Spanish">Spanish</option><option value="Arabic">Arabic</option><option value="Other">Other</option>
                                </select>
                            </div>
                            <div><label style={s.label}>Household Size</label><input style={s.input} type="number" min="1" max="20" value={form.household_size} onChange={(e) => update('household_size', parseInt(e.target.value) || 1)} /></div>
                        </div>
                        <div style={{ ...s.flex(), paddingTop: '8px' }}>
                            <button type="submit" style={{ ...s.btn, opacity: loading ? 0.7 : 1 }} disabled={loading}>{loading ? 'Saving...' : 'Register Client'}</button>
                            <button type="button" style={s.btnOutline} onClick={() => window.location.href = '/dashboard'}>Cancel</button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    )
}