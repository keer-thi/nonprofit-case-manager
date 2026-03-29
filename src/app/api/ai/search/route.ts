import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
    try {
        const { query } = await request.json()

        if (!query) {
            return NextResponse.json({ error: 'No query provided' }, { status: 400 })
        }

        const authHeader = request.headers.get('Authorization')
        const token = authHeader?.replace('Bearer ', '')

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { global: { headers: { Authorization: `Bearer ${token}` } } }
        )

        const { data: entries, error } = await supabase
            .from('service_entries')
            .select(`
        id, service_type, service_date, notes,
        clients(id, name),
        staff:profiles(full_name)
      `)
            .order('service_date', { ascending: false })

        if (error || !entries) {
            return NextResponse.json({ error: 'Failed to fetch entries: ' + error?.message }, { status: 500 })
        }

        const notesContext = entries.map((e: any, i: number) =>
            `[${i}] Client: ${e.clients?.name || 'Unknown'} | Service: ${e.service_type} | Date: ${e.service_date} | Notes: ${e.notes || 'No notes'}`
        ).join('\n')

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: `You are a search assistant for a nonprofit case management system. 
Given a natural language query and a list of case notes, find ALL entries that are relevant to the query.
Match based on MEANING, not just keywords. For example:
- "housing" should match notes about "Section 8", "Habitat", "shelter", "rent assistance", "apartment"
- "food" should match "SNAP", "food bank", "meals", "grocery", "WIC", "nutrition"
- "mental health" should match "therapy", "counseling", "anxiety", "depression", "crisis"

Return ONLY a JSON array of the index numbers of matching entries, e.g. [0, 3, 7, 12].
If no entries match, return an empty array [].
No explanation, no markdown, just the JSON array.`
                        }]
                    },
                    contents: [{
                        parts: [{
                            text: `Query: "${query}"\n\nCase notes:\n${notesContext}`
                        }]
                    }]
                })
            }
        )

        const data = await response.json()

        if (data.error) {
            return NextResponse.json({ error: `Gemini: ${data.error.message}` }, { status: 500 })
        }

        const content = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (!content) {
            return NextResponse.json({ error: 'No response from Gemini' }, { status: 500 })
        }

        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
        const matchingIndices = JSON.parse(cleaned)

        const results = matchingIndices
            .filter((i: number) => i >= 0 && i < entries.length)
            .map((i: number) => entries[i])

        return NextResponse.json({ success: true, results, total_searched: entries.length })
    } catch (error: any) {
        console.error('Search Error:', error)
        return NextResponse.json({ error: error.message || 'Search failed' }, { status: 500 })
    }
}