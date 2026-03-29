import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
    try {
        const { clientId, serviceEntryId, notes } = await request.json()
        const authHeader = request.headers.get('Authorization')
        const token = authHeader?.replace('Bearer ', '')

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { global: { headers: { Authorization: `Bearer ${token}` } } }
        )

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: `You extract follow-up actions from case manager notes. Today's date is ${new Date().toISOString().split('T')[0]}.
Return ONLY a JSON array of follow-up items found in the notes. Each item:
{
  "action": "what needs to be done",
  "due_date": "YYYY-MM-DD or null if unclear",
  "urgency": "low|normal|high|urgent",
  "category": "housing|food|medical|legal|employment|mental_health|education|other"
}
If no follow-ups are found, return [].
No markdown, no explanation, just the JSON array.`
                        }]
                    },
                    contents: [{
                        parts: [{ text: `Case notes:\n${notes}` }]
                    }]
                })
            }
        )

        const data = await response.json()
        if (data.error) {
            return NextResponse.json({ error: data.error.message }, { status: 500 })
        }

        const content = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (!content) {
            return NextResponse.json({ success: true, followUps: [] })
        }

        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
        const followUps = JSON.parse(cleaned)

        if (followUps.length > 0) {
            const rows = followUps.map((f: any) => ({
                client_id: clientId,
                service_entry_id: serviceEntryId,
                action: f.action,
                due_date: f.due_date || null,
                urgency: f.urgency || 'normal',
                category: f.category || 'other',
            }))

            await supabase.from('follow_ups').insert(rows)
        }

        return NextResponse.json({ success: true, followUps })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}