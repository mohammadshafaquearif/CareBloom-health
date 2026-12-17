import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  Bot,
  MessageSquare,
  Mic,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react'
import { askHospitalConcierge } from '../lib/ai'
import { speakText } from '../lib/accessibility'
import { estimateWaitDetailed, getSavedTicket, ticketLabel, useHospitalStore } from '../lib/queue'
import type { Language } from '../lib/types'

interface ChatItem {
  id: string
  role: 'user' | 'assistant'
  text: string
  route?: string
  source?: 'gemini' | 'smart-rules'
}

export function AiConcierge() {
  const { hospital, departments, doctors, rows } = useHospitalStore()
  const [open, setOpen] = useState(false)
  const [lang, setLang] = useState<Language>('en')
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Hello! I am CareBloom Hospital Concierge. Ask me about doctors, appointment check-in, your live OPD token status, floor directions, or lab & pharmacy hours. (I never diagnose conditions.)',
      source: 'smart-rules',
    },
  ])

  const savedId = getSavedTicket()
  const activeTicket = useMemo(() => rows.find((r) => r.id === savedId), [rows, savedId])

  const contextSummary = useMemo(() => {
    const deptSummary = departments
      .filter((d) => d.active)
      .map((d) => `${d.name} (${d.floor}, ${d.defaultRoom})`)
      .join('; ')
    const docSummary = doctors
      .slice(0, 6)
      .map((d) => `${d.name} - ${d.qualification} (${d.room}, status ${d.status})`)
      .join('; ')
    let tokenContext = 'No active saved token on this device.'
    if (activeTicket) {
      const code = ticketLabel(activeTicket.id, activeTicket.departmentId, departments)
      const wait = estimateWaitDetailed(rows, activeTicket, departments, doctors)
      tokenContext = `Saved Token ${code}, status ${activeTicket.status}, ahead ${wait.ahead}, est wait ${wait.minMinutes}-${wait.maxMinutes} mins, room ${activeTicket.room ?? 'pending assignment'}.`
    }
    return `Hospital: ${hospital.name}, Branch: ${hospital.branch}, Helpline: ${hospital.helpline}, OPD Hours: 9 AM - 6 PM Mon-Sat, ER/Pharmacy/Lab: 24x7. Departments: ${deptSummary}. Doctors: ${docSummary}. User Token: ${tokenContext}`
  }, [hospital, departments, doctors, rows, activeTicket])

  async function submitQuestion(text?: string) {
    const q = (text ?? input).trim()
    if (!q || busy) return
    setInput('')
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }])

    // Direct live token status shortcut when patient asks about their saved token
    if (activeTicket && /(my token|my turn|status|wait|मेरा टोकन|नंबर)/.test(q.toLowerCase())) {
      const code = ticketLabel(activeTicket.id, activeTicket.departmentId, departments)
      const wait = estimateWaitDetailed(rows, activeTicket, departments, doctors)
      const dept = departments.find((d) => d.id === activeTicket.departmentId)
      const liveMsg =
        lang === 'hi'
          ? `आपका टोकन ${code} (${dept?.name ?? ''}) अभी "${activeTicket.status}" स्थिति में है। आगे ${wait.ahead} मरीज़ हैं (अनुमानित समय: ${wait.minMinutes}–${wait.maxMinutes} मिनट)।`
          : `Your live token ${code} (${dept?.name ?? ''}) is currently "${activeTicket.status}". Patients ahead: ${wait.ahead}. Estimated wait range: ${wait.minMinutes}–${wait.maxMinutes} minutes.`
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: liveMsg, route: `/track/${activeTicket.id}`, source: 'smart-rules' },
      ])
      return
    }

    setBusy(true)
    try {
      const reply = await askHospitalConcierge({ question: q, lang, hospitalContext: contextSummary })
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: reply.answer,
          route: reply.suggestedRoute,
          source: reply.source,
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  function startVoiceInput() {
    const w = window as unknown as {
      SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void }
      webkitSpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void }
    }
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition
    if (!Recognition) return
    const rec = new Recognition()
    rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    setListening(true)
    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript
      if (transcript) submitQuestion(transcript)
    }
    rec.onend = () => setListening(false)
    rec.start()
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Hospital Concierge"
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-xs font-extrabold text-white shadow-2xl ring-2 ring-white transition hover:bg-brand-700"
        >
          <MessageSquare size={16} />
          <span>Hospital Concierge</span>
        </button>
      ) : (
        <section
          aria-label="CareBloom AI Hospital Concierge"
          className="flex max-h-[540px] w-[min(92vw,370px)] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-navy-100"
        >
          <header className="flex items-center justify-between bg-brand-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot size={18} className="text-gold-400" />
              <div>
                <p className="text-xs font-extrabold">CareBloom AI Concierge</p>
                <p className="text-[10px] text-brand-100">Navigation, Queues &amp; Hospital Info</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
                className="rounded-lg bg-white/15 px-2 py-1 text-[10px] font-bold hover:bg-white/25"
              >
                {lang === 'en' ? 'हिंदी' : 'EN'}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close concierge"
                className="rounded-lg p-1 hover:bg-white/15"
              >
                <X size={16} />
              </button>
            </div>
          </header>

          <div className="bg-amber-50 px-3.5 py-1.5 text-[10px] font-semibold text-amber-900 ring-1 ring-amber-100">
            <span className="inline-flex items-center gap-1">
              <AlertTriangle size={11} /> Administrative help only — not for diagnosis. Emergency: {hospital.helpline}
            </span>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto bg-navy-50/40 p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl p-3 ${
                  m.role === 'user'
                    ? 'ml-8 bg-brand-600 text-white'
                    : 'mr-6 bg-white text-navy-900 shadow-sm ring-1 ring-navy-100'
                }`}
              >
                <p className="leading-relaxed">{m.text}</p>
                {m.role === 'assistant' && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold text-navy-400">
                      {m.source === 'gemini' ? 'Gemini AI' : 'Hospital Guide'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(m.text, lang)}
                        aria-label="Read aloud"
                        className="inline-flex items-center gap-1 font-bold text-navy-600 hover:text-brand-600"
                      >
                        <Volume2 size={11} /> Listen
                      </button>
                      {m.route && (
                        <Link
                          to={m.route}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2 py-0.5 font-extrabold text-brand-700 hover:bg-brand-100"
                        >
                          <Sparkles size={10} /> Open Page →
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="text-[11px] font-semibold text-navy-500">Checking hospital directory…</p>}
          </div>

          {/* Quick Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-navy-100 bg-white px-3 py-2 text-[11px]">
            {[
              activeTicket ? 'Check my token wait' : 'Check OPD hours',
              'Wheelchair route to Neuro',
              'Where is Blood Lab?',
              'Find a Cardiologist',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => submitQuestion(chip)}
                className="shrink-0 rounded-full bg-navy-50 px-2.5 py-1 font-semibold text-navy-700 ring-1 ring-navy-100 hover:bg-brand-50 hover:text-brand-700"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitQuestion()
            }}
            className="flex items-center gap-1.5 border-t border-navy-100 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'hi' ? 'अपना सवाल पूछें…' : 'Ask about doctors, wait time, floor…'}
              className="flex-1 rounded-xl bg-navy-50 px-3 py-2 text-xs text-navy-950 focus:outline-none focus:ring-2 focus:ring-brand-600"
            />
            <button
              type="button"
              onClick={startVoiceInput}
              aria-label="Voice input"
              className={`grid h-8 w-8 place-items-center rounded-xl ring-1 transition ${
                listening ? 'bg-crimson-500 text-white ring-crimson-500' : 'bg-navy-50 text-navy-600 ring-navy-100'
              }`}
            >
              <Mic size={14} />
            </button>
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Send message"
              className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white disabled:opacity-50"
            >
              <Send size={14} />
            </button>
          </form>
        </section>
      )}
    </div>
  )
}
