// Vercel Serverless Function: Secure Gemini AI Gateway for CareBloom Health
// Keeps GEMINI_API_KEY strictly server-side (never bundled into client JS).

interface VercelRequestLike {
  method?: string
  body?: unknown
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike
  json: (data: unknown) => void
}

type AiTask = 'triage' | 'explain_report' | 'ops_summary' | 'concierge'

interface AiPayload {
  task?: AiTask
  symptoms?: string
  question?: string
  hospitalContext?: string
  lang?: 'en' | 'hi'
  record?: {
    doctorName?: string
    diagnosis?: string
    clinicalNotes?: string
    prescriptions?: Array<{ name: string; dosage: string; days: string }>
    labResults?: Array<{ test: string; value: string; range: string; status: string }>
  }
  ops?: {
    waiting: number
    triageCount: number
    inService: number
    slaBreaches: number
    avgWait: number | null
    deptBreakdown: Array<{ name: string; waiting: number; slaMinutes: number }>
  }
}

function buildPrompt(body: AiPayload): string {
  const langLabel = body.lang === 'hi' ? 'Hindi (Devanagari, simple everyday wording)' : 'English (clear, warm, non-jargon)'

  if (body.task === 'triage') {
    return `You are CareBloom's outpatient navigation assistant at an Indian multispecialty hospital.
Patient symptoms/query: "${body.symptoms ?? ''}"
Respond ONLY with valid JSON (no markdown fences) matching this exact shape:
{
  "departmentId": one of ["cardiac","neuro","oncology","ortho","gynae","imaging","lab","pharmacy"],
  "departmentName": string,
  "urgency": "routine" | "priority" | "emergency",
  "summary": "1-2 sentence explanation in ${langLabel}",
  "prepAdvice": "1 practical step before seeing the doctor in ${langLabel}"
}
Safety rule: Never diagnose disease. If symptoms mention severe chest pain, breathing trouble, sudden weakness/slurred speech, or severe bleeding, set urgency to "emergency".`
  }

  if (body.task === 'explain_report') {
    return `You are a patient-friendly clinical communicator explaining a hospital consultation & lab report in ${langLabel}.
Record: ${JSON.stringify(body.record ?? {})}
Return ONLY valid JSON (no markdown fences):
{
  "plainSummary": "2-3 sentences explaining the diagnosis & lab findings calmly in ${langLabel}",
  "abnormalHighlights": ["bullet 1", "bullet 2"],
  "questionsForDoctor": ["question 1", "question 2"]
}
Never change prescribed dosages or replace physician advice.`
  }

  if (body.task === 'concierge') {
    return `You are CareBloom Hospital Concierge, an administrative & hospital navigation assistant at CareBloom Super Specialty.
Approved Hospital Context: ${body.hospitalContext ?? ''}
User Question: "${body.question ?? ''}"
Respond ONLY with valid JSON (no markdown fences):
{
  "answer": "Helpful, concise 2-4 sentence answer in ${langLabel} grounded strictly in the hospital context above",
  "suggestedRoute": one of ["/check-in", "/doctors", "/specialties", "/navigate", "/my-visits", "/display", "/health-checks", "/impact"]
}
Strict Safety Rules:
- Never diagnose medical conditions, never prescribe or change medications, never override clinical triage priority, and never fabricate hospital facts.
- If the user describes severe chest pain, breathing distress, stroke symptoms, or heavy bleeding, tell them to immediately call 1800-309-0309 or go straight to 24x7 Emergency.`
  }

  return `You are an outpatient hospital operations co-pilot.
Metrics: ${JSON.stringify(body.ops ?? {})}
Return ONLY valid JSON (no markdown fences):
{
  "headline": "1 concise operational status sentence",
  "actions": ["action 1", "action 2", "action 3"]
}`
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {}) as AiPayload
  const apiKey = process.env.GEMINI_API_KEY?.trim()

  if (!apiKey) {
    res.status(200).json({ mode: 'fallback', reason: 'GEMINI_API_KEY not configured on server' })
    return
  }

  try {
    const prompt = buildPrompt(body)
    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite'
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.25,
            responseMimeType: 'application/json',
          },
        }),
      },
    )

    if (!resp.ok) {
      const errText = await resp.text()
      res.status(200).json({ mode: 'fallback', reason: `Gemini upstream ${resp.status}: ${errText.slice(0, 120)}` })
      return
    }

    const json = (await resp.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
    }
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}'
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()
    const parsed = JSON.parse(cleaned) as Record<string, unknown>
    res.status(200).json({ mode: 'gemini', model, data: parsed })
  } catch (err) {
    res.status(200).json({
      mode: 'fallback',
      reason: err instanceof Error ? err.message : 'AI request failed',
    })
  }
}
