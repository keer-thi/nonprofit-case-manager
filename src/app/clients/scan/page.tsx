'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { useRouter } from 'next/navigation'

interface ExtractedData {
    name: string
    date_of_birth: string | null
    phone: string | null
    email: string | null
    gender: string | null
    language: string
    household_size: number
    notes: string | null
    services_requested: string[]
}

export default function ScanIntakePage() {
    const [imagePreview, setImagePreview] = useState<string | null>(null)
    const [extracting, setExtracting] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [form, setForm] = useState<ExtractedData | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const router = useRouter()


    function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onloadend = () => { setImagePreview(reader.result as string); setForm(null); setError('') }
        reader.readAsDataURL(file)
    }

    async function handleExtract() {
        if (!imagePreview) return
        setExtracting(true)
        setError('')
        try {
            const response = await fetch('/api/ai/extract-intake', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ image: imagePreview }),
            })
            const result = await response.json()
            if (result.error) setError(result.error)
            else setForm(result.data)
        } catch { setError('Failed to process image.') }
        setExtracting(false)
    }

    function updateForm(field: string, value: string | number) {
        if (!form) return
        setForm({ ...form, [field]: value })
    }

    async function handleSave() {
        if (!form) return
        setSaving(true)
        const { data: { user } } = await supabase.auth.getUser()
        const { data: { session } } = await supabase.auth.getSession()
        const { data, error: dbError } = await supabase.from('clients').insert({
            name: form.name, date_of_birth: form.date_of_birth || null, phone: form.phone || null,
            email: form.email || null, gender: form.gender || null, language: form.language || 'English',
            household_size: form.household_size || 1, created_by: user?.id,
        }).select()

        if (dbError) { setError('Error saving: ' + dbError.message); setSaving(false); return }

        if (data && data[0] && form.services_requested && form.services_requested.length > 0) {
            const serviceEntries = form.services_requested.map((service: string) => ({
                client_id: data[0].id, service_type: service,
                service_date: new Date().toISOString().split('T')[0],
                staff_id: user?.id, notes: 'Auto-created from AI intake scan',
            }))
            await supabase.from('service_entries').insert(serviceEntries)
        }

        if (data && data[0]) router.push(`/clients/${data[0].id}`)
        setSaving(false)
    }

    return (
        <AppLayout>
            <div style={s.page}>
                <button style={s.backBtn} onClick={() => router.push('/dashboard')}>← Back to Dashboard</button>
                <h1 style={s.pageTitle}>AI Scan Intake</h1>
                <p style={s.pageSubtitle}>Photograph a paper form, AI extracts the data</p>

                <div style={s.card}>
                    <h3 style={s.cardTitle}>Step 1: Upload or photograph an intake form</h3>
                    <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageSelect} style={{ display: 'none' }} />
                    <div style={s.flex()}>
                        <button style={s.btnOutline} onClick={() => fileInputRef.current?.click()}>Choose Photo</button>
                        {imagePreview && !form && (
                            <button style={{ ...s.btn, opacity: extracting ? 0.7 : 1 }} onClick={handleExtract} disabled={extracting}>
                                {extracting ? 'AI is reading the form...' : 'Extract Data with AI'}
                            </button>
                        )}
                    </div>
                    {imagePreview && (
                        <div style={{ marginTop: '16px', maxWidth: '500px', border: `1px solid ${colors.border}`, borderRadius: '8px', overflow: 'hidden' }}>
                            <img src={imagePreview} alt="Intake form" style={{ width: '100%', display: 'block' }} />
                        </div>
                    )}
                </div>

                {error && (
                    <div style={{ ...s.card, backgroundColor: colors.dangerBg, borderColor: colors.dangerBorder }}>
                        <p style={{ color: colors.danger, fontSize: '14px' }}>{error}</p>
                    </div>
                )}

                {form && (
                    <div style={s.card}>
                        <h3 style={s.cardTitle}>Step 2: Review and correct the extracted data</h3>
                        <p style={{ fontSize: '13px', color: colors.textSecondary, marginBottom: '20px' }}>AI has pre-filled these fields. Please review before saving.</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={s.label}>Full Name *</label>
                                <input style={s.input} value={form.name || ''} onChange={(e) => updateForm('name', e.target.value)} required />
                            </div>
                            <div style={s.grid(2)}>
                                <div><label style={s.label}>Date of Birth</label><input style={s.input} type="date" value={form.date_of_birth || ''} onChange={(e) => updateForm('date_of_birth', e.target.value)} /></div>
                                <div><label style={s.label}>Gender</label>
                                    <select style={s.select} value={form.gender || ''} onChange={(e) => updateForm('gender', e.target.value)}>
                                        <option value="">Select...</option><option value="Male">Male</option><option value="Female">Female</option><option value="Non-binary">Non-binary</option>
                                    </select>
                                </div>
                            </div>
                            <div style={s.grid(2)}>
                                <div><label style={s.label}>Phone</label><input style={s.input} value={form.phone || ''} onChange={(e) => updateForm('phone', e.target.value)} /></div>
                                <div><label style={s.label}>Email</label><input style={s.input} value={form.email || ''} onChange={(e) => updateForm('email', e.target.value)} /></div>
                            </div>
                            <div style={s.grid(2)}>
                                <div><label style={s.label}>Language</label><input style={s.input} value={form.language || 'English'} onChange={(e) => updateForm('language', e.target.value)} /></div>
                                <div><label style={s.label}>Household Size</label><input style={s.input} type="number" min="1" value={form.household_size || 1} onChange={(e) => updateForm('household_size', parseInt(e.target.value) || 1)} /></div>
                            </div>
                            {form.notes && (
                                <div><label style={s.label}>Additional Notes (extracted by AI)</label>
                                    <div style={{ padding: '12px', backgroundColor: colors.borderLight, borderRadius: '8px', fontSize: '14px', color: colors.textSecondary }}>{form.notes}</div>
                                </div>
                            )}
                            {form.services_requested && form.services_requested.length > 0 && (
                                <div><label style={s.label}>Services Detected by AI</label>
                                    <div style={s.flex('8px')}>
                                        {form.services_requested.map((svc: string, i: number) => (<span key={i} style={s.badge('purple')}>{svc}</span>))}
                                    </div>
                                    <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '8px' }}>These will be logged as service entries when you save.</p>
                                </div>
                            )}
                            <div style={s.flex()}>
                                <button style={{ ...s.btn, opacity: saving ? 0.7 : 1 }} onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Client'}</button>
                                <button style={s.btnOutline} onClick={() => { setForm(null); setImagePreview(null) }}>Start Over</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    )
}