// Vercel Serverless Health Check Endpoint for CareBloom Health

interface VercelReq {
  method?: string
}

interface VercelRes {
  status: (code: number) => VercelRes
  json: (data: unknown) => void
}

export default function handler(_req: VercelReq, res: VercelRes) {
  res.status(200).json({
    status: 'ok',
    service: 'carebloom-health',
    tagline: 'Less Waiting. More Healing.',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    supabaseConfigured: Boolean(process.env.VITE_SUPABASE_URL?.trim()),
    timestamp: new Date().toISOString(),
  })
}
