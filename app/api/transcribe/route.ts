import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(req: NextRequest) {
  try {
    const { audio, mimeType } = await req.json()

    if (!audio) {
      return NextResponse.json({ error: "No audio provided" }, { status: 400 })
    }

    const apiKey = process.env.GOOGLE_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "GOOGLE_API_KEY not set in .env.local" }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })

    const result = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType || "audio/webm",
          data: audio,
        },
      },
      {
        text: `Transcribe this audio exactly as spoken. 
The speaker may mix Hindi and English (Hinglish). 
Return ONLY the transcribed text — no labels, no timestamps, no explanation.
If nothing was said or audio is silent, return empty string.`,
      },
    ])

    const text = result.response.text().trim()
    return NextResponse.json({ text })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error"
    if (message.includes("429") || message.includes("Too Many Requests") || message.includes("quota")) {
      return NextResponse.json({
        error: "API quota exceeded. Free tier limit reached. Please wait ~1 minute and try again, or enable billing at https://ai.google.dev"
      }, { status: 429 })
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
