import { NextRequest, NextResponse } from 'next/server'
import { QUESTIONS } from '@/lib/questions'

export async function POST(req: NextRequest) {
  const { answers } = await req.json()

  const summary = QUESTIONS.map(q => {
    const a = answers[q.id]
    if (!a) return null
    const val = Array.isArray(a) ? a.join(', ') : typeof a === 'object' ? JSON.stringify(a) : a
    return `${q.text}: ${val}`
  }).filter(Boolean).join('\n')

  const prompt = `You are a friendly denim fit expert at Jackie Jeans. Based on these customer fit quiz answers, write a short warm personalized fit recommendation.

Customer answers:
${summary}

Write:
1. A one-line personalized summary
2. 2-3 sentences about what styles will work best
3. One specific tip

Under 80 words total. Warm, confident, specific. No bullet points — write naturally like a stylish friend.`

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 200 },
        }),
      }
    )
    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    return NextResponse.json({ recommendation: text })
  } catch {
    return NextResponse.json({
      recommendation: "Based on your measurements, you're all set for a great fit. Head to Jackie Jeans to find your perfect pair!"
    })
  }
}
