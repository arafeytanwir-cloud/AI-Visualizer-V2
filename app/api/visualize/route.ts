import { NextRequest, NextResponse } from 'next/server'
import { buildSystemPrompt, buildUserMessage } from '@/lib/prompt'
import { validateBlueprint } from '@/lib/validateBlueprint'

const GEMINI_MODEL = 'gemini-2.5-flash-lite'

function getGeminiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured')
  }
  return apiKey
}

async function callGemini(systemPrompt: string, userMessage: string, temperature: number): Promise<string> {
  const apiKey = getGeminiKey()
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`

  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\n${userMessage}` }],
      },
    ],
    generationConfig: {
      temperature,
      maxOutputTokens: 4000,
    },
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Gemini API error ${res.status}: ${errText}`)
  }

  const data = await res.json()

  // ─── DEBUG: Log the full raw response ──────────────────────
  console.log('=== GEMINI RAW RESPONSE ===')
  console.log(JSON.stringify(data, null, 2))
  console.log('===========================')

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
  
  // ─── DEBUG: Log extracted text ─────────────────────────────
  console.log('=== EXTRACTED TEXT ===')
  console.log(text)
  console.log('======================')

  return text
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { text, topic } = body as { text?: string; topic?: string }

    if (!text && !topic) {
      return NextResponse.json(
        { error: 'Either text or topic must be provided' },
        { status: 400 }
      )
    }

    const systemPrompt = buildSystemPrompt()
    const userMessage = buildUserMessage(text, topic)

    const raw = await callGemini(systemPrompt, userMessage, 0.3)

    try {
      const blueprint = validateBlueprint(raw)
      return NextResponse.json(blueprint)
    } catch (validationError) {
      console.log('First attempt failed validation, retrying...')

      const retryMessage = `${userMessage}\n\nIMPORTANT: Your previous response failed validation. Return ONLY raw JSON. No markdown fences, no code blocks, no explanation text. Start directly with { and end with }.`
      const retryRaw = await callGemini(systemPrompt, retryMessage, 0.2)

      const blueprint = validateBlueprint(retryRaw)
      return NextResponse.json(blueprint)
    }
  } catch (error) {
    console.error('POST handler error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Visualization generation failed' },
      { status: 500 }
    )
  }
}