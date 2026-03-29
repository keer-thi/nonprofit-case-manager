import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const { image } = await request.json()

        if (!image) {
            return NextResponse.json({ error: 'No image provided' }, { status: 400 })
        }

        const matches = image.match(/^data:(.+);base64,(.+)$/)
        if (!matches) {
            return NextResponse.json({ error: 'Invalid image format' }, { status: 400 })
        }

        const mimeType = matches[1]
        const base64Data = matches[2]

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [
                            {
                                text: `You are a form data extraction assistant for a nonprofit case management system. 
Extract all client information from the intake form image. 
Return ONLY valid JSON with these exact fields (use null for missing fields):
{
  "name": "full name",
  "date_of_birth": "YYYY-MM-DD format or null",
  "phone": "phone number or null",
  "email": "email or null",
  "gender": "Male, Female, Non-binary, or null",
  "language": "primary language or English",
  "household_size": number or 1,
  "notes": "any additional information from the form",
  "services_requested": ["list of services checked or requested on the form"]
}
Do not include any text outside the JSON object. No markdown, no explanation.`,
                            },
                        ],
                    },
                    contents: [
                        {
                            parts: [
                                {
                                    text: 'Extract all client information from this intake form:',
                                },
                                {
                                    inlineData: {
                                        mimeType: mimeType,
                                        data: base64Data,
                                    },
                                },
                            ],
                        },
                    ],
                }),
            }
        )

        const data = await response.json()

        if (data.error) {
            console.error('Gemini Error:', data.error)
            return NextResponse.json({ error: `Gemini: ${data.error.message}` }, { status: 500 })
        }

        const content = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (!content) {
            return NextResponse.json({ error: 'No response from Gemini' }, { status: 500 })
        }

        const cleaned = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
        const extracted = JSON.parse(cleaned)

        return NextResponse.json({ success: true, data: extracted })
    } catch (error: any) {
        console.error('AI Extract Error:', error)
        return NextResponse.json({ error: error.message || 'Failed to process image' }, { status: 500 })
    }
}