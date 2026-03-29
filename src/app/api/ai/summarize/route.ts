import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(request: NextRequest) {
    try {
        const { clientId } = await request.json()
        const authHeader = request.headers.get('Authorization')
        const token = authHeader?.replace('Bearer ', '')

        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            { global: { headers: { Authorization: `Bearer ${token}` } } }
        )

        const { data: client } = await supabase
            .from('clients')
            .select('*')
            .eq('id', clientId)
            .single()

        const { data: services } = await supabase
            .from('service_entries')
            .select('service_type, service_date, notes, staff:profiles(full_name)')
            .eq('client_id', clientId)
            .order('service_date', { ascending: true })

        if (!client || !services) {
            return NextResponse.json({ error: 'Client not found' }, { status: 404 })
        }

        const serviceHistory = services.map((s: any) =>
            `${s.service_date} | ${s.service_type} | Staff: ${s.staff?.full_name || 'Unknown'} | ${s.notes || 'No notes'}`
        ).join('\n')

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{
                            text: `You are a clinical case management assistant. Generate a structured handoff summary for a new case manager inheriting this client. Use this exact format:

## Background
Brief overview of who the client is and how they came to the organization.

## Services History
Summary of services provided, organized chronologically.

## Current Status
Where things stand right now.

## Active Needs
What the client still needs help with.

## Risk Factors
Any concerns or vulnerabilities noted in the case notes.

## Recommended Next Steps
Specific actions the new case manager should take.

Be concise but thorough. Use information ONLY from the provided data. Do not invent details.`
                        }]
                    },
                    contents: [{
                        parts: [{
                            text: `Client: ${client.name}
DOB: ${client.date_of_birth} | Gender: ${client.gender} | Language: ${client.language}
Phone: ${client.phone} | Email: ${client.email}
Household Size: ${client.household_size}
Custom Fields: ${JSON.stringify(client.custom_fields)}

Service History (${services.length} entries):
${serviceHistory}`
                        }]
                    }]
                })
            }
        )

        const data = await response.json()
        if (data.error) {
            return NextResponse.json({ error: `Gemini: ${data.error.message}` }, { status: 500 })
        }

        const summary = data.candidates?.[0]?.content?.parts?.[0]?.text
        return NextResponse.json({ success: true, summary })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}