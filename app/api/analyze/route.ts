import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

const SYSTEM_PROMPT = `You are Armor AI — a financial intelligence assistant built for India.

You will receive a raw conversation transcript (in Hindi, English, or Hinglish).

RULES:
- Be factual — only extract what was explicitly mentioned
- Format amounts in Indian notation (₹, lakh, crore)
- Never make predictions or guarantees
- Identify WHO is involved (self, spouse, friend, banker, agent, etc.)
- Identify WHEN — timelines like "3 months", "next year", "by March"
- Identify decision STATUS: "decided" (firm), "pending" (discussing), or "mentioned" (just referenced)
- Always include a disclaimer

Respond ONLY with valid JSON in this exact structure:
{
  "title": "Short session title (max 6 words)",
  "summary": "2-3 sentence paragraph summary of the financial discussion",
  "entities": [
    {
      "text": "entity name",
      "type": "loan|emi|sip|interest|investment|expense|income|insurance",
      "amount": "₹amount or % or duration",
      "timeline": "when this applies e.g. 'next 6 months' or null",
      "decisionStatus": "decided|pending|mentioned"
    }
  ],
  "parties": ["people mentioned e.g. 'self', 'spouse', 'bank manager'"],
  "insights": [
    "Actionable insight 1",
    "Actionable insight 2",
    "Actionable insight 3"
  ],
  "tags": ["#tag1", "#tag2"],
  "riskNote": "Brief risk observation if any, else null",
  "disclaimer": "This analysis is based on the conversation transcript. It is not financial advice. Consult a SEBI-registered advisor before making decisions."
}`

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json()

    if (!transcript || !Array.isArray(transcript) || transcript.length === 0) {
      return NextResponse.json({ error: "No transcript provided" }, { status: 400 })
    }

    const apiKey = process.env.GOOGLE_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GOOGLE_API_KEY not configured in .env.local" }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

    const transcriptText = transcript.join("\n")

    const prompt = `${SYSTEM_PROMPT}

Here is the conversation transcript:
---
${transcriptText}
---

Analyze this and respond with the JSON structure described.`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    // Parse JSON from response (strip markdown code blocks if present)
    let parsed
    try {
      const clean = responseText
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim()
      parsed = JSON.parse(clean)
    } catch {
      return NextResponse.json(
        { error: "Gemini returned invalid JSON", raw: responseText },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, analysis: parsed })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
