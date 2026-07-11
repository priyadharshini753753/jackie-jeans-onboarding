import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { transcript, questionId, questionText, options, selectedBrands } = await req.json()

  const prompt = `You are a helpful assistant for Jackie Jeans, a denim brand. Interpret the user's spoken answer to a fit quiz question and map it to the correct structured value.

Return ONLY a JSON object with these fields:
- "value": the mapped answer (string, array of strings, or object for brand sizes)
- "confirmation": a short, warm, friendly confirmation sentence (1 sentence max)
- "unclear": boolean - true if answer was too unclear to map
- "skip": boolean - true if user wants to skip

Rules:
- For height: map "five six", "5'6", "five foot six" → "5'6\""
- For measurements: map "about thirty", "thirty inches", "30" → "30\""
- For single-select: map spoken answer to closest valid option from the list
- For multi-select: extract all mentioned items from the options list
- For brand sizes: return an object like {"Levi's": "32x30", "Gap": "31"}
- If unclear, set unclear: true
- Keep confirmation short and warm: "Perfect, 5'6\" it is!" or "Got it — relaxed fit."

Question ID: ${questionId}
Question: "${questionText}"
${options ? `Valid options: ${JSON.stringify(options)}` : ''}
${selectedBrands ? `Selected brands from Q8: ${JSON.stringify(selectedBrands)}` : ''}
User said: "${transcript}"

Return only the JSON object, no markdown, no explanation.`

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 300 },
        }),
      }
    )
    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    const clean = text.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(clean)
    return NextResponse.json(parsed)
  } catch {
    return NextResponse.json({
      unclear: true,
      confirmation: "Sorry, I didn't catch that. Could you say that again?",
      value: null,
    })
  }
}
