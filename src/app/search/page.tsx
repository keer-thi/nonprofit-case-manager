'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { s, colors } from '@/lib/styles'
import AppLayout from '@/components/nav'
import { useRouter } from 'next/navigation'

interface SearchResult {
    id: string
    service_type: string
    service_date: string
    notes: string
    clients: { id: string; name: string } | null
    staff: { full_name: string } | null
}

export default function SearchPage() {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<SearchResult[]>([])
    const [searching, setSearching] = useState(false)
    const [searched, setSearched] = useState(false)
    const [totalSearched, setTotalSearched] = useState(0)
    const [error, setError] = useState('')
    const router = useRouter()

    async function handleSearch(e: React.FormEvent) {
        e.preventDefault()
        if (!query.trim()) return
        setSearching(true)
        setError('')
        setSearched(false)

        try {
            const { data: { session } } = await supabase.auth.getSession()
            const response = await fetch('/api/ai/search', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`,
                },
                body: JSON.stringify({ query }),
            })
            const data = await response.json()
            if (data.error) setError(data.error)
            else { setResults(data.results); setTotalSearched(data.total_searched); setSearched(true) }
        } catch {
            setError('Search failed. Please try again.')
        }
        setSearching(false)
    }

    const examples = [
        'Which clients need housing assistance?',
        'Who has been referred to food programs?',
        'Clients with children having school issues',
        'Anyone dealing with substance abuse?',
        'Families that speak Spanish',
        'Clients who need follow-up this month',
    ]

    return (
        <AppLayout>
            <div style={s.page}>
                <h1 style={s.pageTitle}>AI Search</h1>
                <p style={s.pageSubtitle}>Search across all case notes using natural language</p>

                <div style={s.card}>
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px' }}>
                        <input
                            style={{ ...s.input, flex: 1 }}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Ask a question about your clients..."
                        />
                        <button type="submit" style={{ ...s.btn, opacity: searching ? 0.7 : 1 }} disabled={searching}>
                            {searching ? 'Searching...' : 'Search'}
                        </button>
                    </form>
                </div>

                {!searched && !searching && (
                    <div>
                        <p style={{ fontSize: '13px', color: colors.textMuted, marginBottom: '12px' }}>Try these example queries:</p>
                        <div style={s.flex('8px')}>
                            {examples.map((eq, i) => (
                                <button key={i} onClick={() => setQuery(eq)} style={{
                                    ...s.btnSmall,
                                    fontSize: '12px',
                                    padding: '6px 14px',
                                }}>
                                    {eq}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {error && (
                    <div style={{ ...s.card, backgroundColor: colors.dangerBg, borderColor: colors.dangerBorder }}>
                        <p style={{ color: colors.danger, fontSize: '14px' }}>{error}</p>
                    </div>
                )}

                {searched && (
                    <div>
                        <p style={{ fontSize: '13px', color: colors.textMuted, marginBottom: '16px' }}>
                            Found {results.length} matching entries across {totalSearched} total case notes
                        </p>

                        {results.length === 0 ? (
                            <div style={s.emptyState}>
                                <p style={s.emptyTitle}>No matching results</p>
                                <p style={s.emptyText}>Try a different query.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {results.map((result) => (
                                    <div
                                        key={result.id}
                                        style={{ ...s.card, marginBottom: 0, cursor: 'pointer', transition: 'box-shadow 0.15s' }}
                                        onClick={() => window.location.href = `/clients/${result.clients?.id}`}
                                        onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)')}
                                        onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <span style={{ fontSize: '16px', fontWeight: 600, color: colors.text }}>{result.clients?.name || 'Unknown'}</span>
                                                <span style={s.badge('purple')}>{result.service_type}</span>
                                            </div>
                                            <span style={{ fontSize: '13px', color: colors.textMuted }}>{result.service_date}</span>
                                        </div>
                                        <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: '1.5' }}>{result.notes}</p>
                                        <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '8px' }}>Staff: {result.staff?.full_name || 'Unknown'}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    )
}