'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import Papa from 'papaparse'

interface ImportResult { success: number; failed: number; errors: string[] }

export default function ImportExportPage() {
    const [importing, setImporting] = useState(false)
    const [exporting, setExporting] = useState(false)
    const [result, setResult] = useState<ImportResult | null>(null)
    const [preview, setPreview] = useState<Record<string, string>[]>([])
    const fileInputRef = useRef<HTMLInputElement>(null)

    function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        Papa.parse(file, { header: true, skipEmptyLines: true, complete: (r) => { setPreview(r.data as Record<string, string>[]); setResult(null) } })
    }

    async function handleImport() {
        if (preview.length === 0) return
        setImporting(true)
        const { data: { user } } = await supabase.auth.getUser()
        let success = 0, failed = 0; const errors: string[] = []
        const clients = preview.map((row) => ({
            name: row['name'] || row['Name'] || row['full_name'] || row['Full Name'] || '',
            date_of_birth: row['date_of_birth'] || row['DOB'] || row['dob'] || null,
            phone: row['phone'] || row['Phone'] || null, email: row['email'] || row['Email'] || null,
            gender: row['gender'] || row['Gender'] || null, language: row['language'] || row['Language'] || 'English',
            household_size: parseInt(row['household_size'] || row['Household Size'] || '1') || 1, created_by: user?.id,
        }))
        const valid = clients.filter((c, i) => { if (!c.name) { errors.push(`Row ${i + 1}: missing name`); failed++; return false } return true })
        const { data, error } = await supabase.from('clients').insert(valid).select()
        if (error) { errors.push(error.message); failed += valid.length } else success = data?.length || 0
        setResult({ success, failed, errors }); setImporting(false)
    }

    async function exportClients() {
        setExporting(true)
        const { data } = await supabase.from('clients').select('name, date_of_birth, phone, email, gender, language, household_size, created_at').order('name')
        if (data) downloadCSV(Papa.unparse(data), 'clients_export.csv')
        setExporting(false)
    }

    async function exportServices() {
        setExporting(true)
        const { data } = await supabase.from('service_entries').select('service_type, service_date, notes, created_at, clients(name), staff:profiles(full_name)').order('service_date', { ascending: false })
        if (data) {
            const flat = data.map((r: any) => ({ client_name: r.clients?.name || '', service_type: r.service_type, service_date: r.service_date, staff_name: r.staff?.full_name || '', notes: r.notes || '' }))
            downloadCSV(Papa.unparse(flat), 'services_export.csv')
        }
        setExporting(false)
    }

    function downloadCSV(csv: string, filename: string) {
        const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob)
        const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url)
    }

    return (
        <AppLayout>
            <div style={s.page}>
                <button style={s.backBtn} onClick={() => router.push('/dashboard')}>← Back to Dashboard</button>
                <h1 style={s.pageTitle}>Import / Export</h1>
                <p style={s.pageSubtitle}>Upload CSV files to import clients or download your data</p>

                <div style={s.card}>
                    <h3 style={s.cardTitle}>Import Clients from CSV</h3>
                    <p style={{ fontSize: '13px', color: colors.textSecondary, marginBottom: '16px' }}>CSV should have columns: name, date_of_birth, phone, email, gender, language, household_size. Name is required.</p>
                    <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileSelect} style={{ display: 'none' }} />
                    <div style={s.flex()}>
                        <button style={s.btnOutline} onClick={() => fileInputRef.current?.click()}>Choose CSV File</button>
                        {preview.length > 0 && <span style={{ fontSize: '13px', color: colors.textSecondary }}>{preview.length} rows found</span>}
                        {preview.length > 0 && <button style={{ ...s.btn, opacity: importing ? 0.7 : 1 }} onClick={handleImport} disabled={importing}>{importing ? 'Importing...' : `Import ${preview.length} clients`}</button>}
                    </div>

                    {preview.length > 0 && (
                        <div style={{ marginTop: '16px', border: `1px solid ${colors.border}`, borderRadius: '8px', overflow: 'auto', maxHeight: '250px' }}>
                            <table style={s.table}>
                                <thead><tr>{Object.keys(preview[0]).map(col => <th key={col} style={s.th}>{col}</th>)}</tr></thead>
                                <tbody>{preview.slice(0, 5).map((row, i) => <tr key={i}>{Object.values(row).map((val, j) => <td key={j} style={s.td}>{val}</td>)}</tr>)}</tbody>
                            </table>
                            {preview.length > 5 && <p style={{ padding: '8px 16px', fontSize: '12px', color: colors.textMuted }}>...and {preview.length - 5} more</p>}
                        </div>
                    )}

                    {result && (
                        <div style={{ marginTop: '16px', padding: '12px 16px', borderRadius: '8px', backgroundColor: result.failed > 0 ? colors.dangerBg : colors.successBg, border: `1px solid ${result.failed > 0 ? colors.dangerBorder : colors.successBorder}` }}>
                            <p style={{ fontWeight: 500, fontSize: '14px', color: result.failed > 0 ? colors.danger : colors.success }}>Imported {result.success} clients.{result.failed > 0 && ` ${result.failed} failed.`}</p>
                            {result.errors.map((err, i) => <p key={i} style={{ fontSize: '13px', color: colors.danger, marginTop: '4px' }}>{err}</p>)}
                        </div>
                    )}
                </div>

                <div style={s.card}>
                    <h3 style={s.cardTitle}>Export Data to CSV</h3>
                    <p style={{ fontSize: '13px', color: colors.textSecondary, marginBottom: '16px' }}>Download data as CSV files for Excel or Google Sheets.</p>
                    <div style={s.flex()}>
                        <button style={{ ...s.btn, opacity: exporting ? 0.7 : 1 }} onClick={exportClients} disabled={exporting}>Export All Clients</button>
                        <button style={{ ...s.btnOutline, opacity: exporting ? 0.7 : 1 }} onClick={exportServices} disabled={exporting}>Export All Services</button>
                    </div>
                </div>
            </div>
        </AppLayout>
    )
}