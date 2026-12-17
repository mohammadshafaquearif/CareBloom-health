import { useEffect, useState } from 'react'
import { Brain, CheckCircle2, Clock, HeartHandshake, Play, RotateCcw, Smile, Volume2 } from 'lucide-react'
import { AGE_GROUPS, type AgeGroup } from '../lib/types'
import { YouthGames } from './games/YouthGames'
import { AdultGames } from './games/AdultGames'
import { SeniorGames } from './games/SeniorGames'

const WELLNESS_QUIZ = [
  {
    q: 'What is generally considered an ideal adult resting blood pressure range?',
    options: ['Around 120/80 mmHg', 'Around 160/100 mmHg', 'Around 70/40 mmHg'],
    answerIdx: 0,
    tip: 'Staying under 120/80 mmHg reduces long-term cardiovascular strain.',
  },
  {
    q: 'How can patients reduce dizziness before a fasting blood test?',
    options: ['Drink plain water unless told otherwise', 'Skip water for 24 hours', 'Sprint up the stairs'],
    answerIdx: 0,
    tip: 'Plain water keeps veins hydrated and is allowed for standard fasting blood panels.',
  },
  {
    q: 'What breathing rhythm quickly helps calm pre-consultation anxiety?',
    options: ['4-4-4-4 Box Breathing', 'Rapid shallow breaths', 'Holding breath indefinitely'],
    answerIdx: 0,
    tip: 'Slow 4-second inhales and exhales activate the parasympathetic nervous system.',
  },
]

function playGentleBell() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(528, ctx.currentTime)
    gain.gain.setValueAtTime(0.08, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 1.25)
  } catch {
    /* ignore */
  }
}

export function AgePlayHub({
  initialAge,
  title,
  seniorBadge,
  almostReadyHint,
  isAlmostReady,
  estimatedWaitMinutes,
}: {
  initialAge: AgeGroup
  title: string
  seniorBadge: string
  almostReadyHint: string
  isAlmostReady: boolean
  estimatedWaitMinutes?: number
}) {
  const [age, setAge] = useState<AgeGroup>(initialAge)
  const [wellnessTab, setWellnessTab] = useState<'games' | 'meditation' | 'quiz'>('games')
  const [mood, setMood] = useState<string | null>(null)
  const [medDuration, setMedDuration] = useState<120 | 300>(120)
  const [medRemaining, setMedRemaining] = useState(120)
  const [medRunning, setMedRunning] = useState(false)
  const [quizIdx, setQuizIdx] = useState(0)
  const [quizPicked, setQuizPicked] = useState<number | null>(null)

  useEffect(() => {
    if (!medRunning) return
    const t = window.setInterval(() => {
      setMedRemaining((s) => {
        if (s <= 1) {
          setMedRunning(false)
          playGentleBell()
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => window.clearInterval(t)
  }, [medRunning])

  const waitRecommendation =
    estimatedWaitMinutes !== undefined && estimatedWaitMinutes <= 8
      ? 'Short wait (~under 8 min): Try our 2-Minute Calm Breathing Reset so you stay ready for your call.'
      : 'Longer wait ahead (~10+ min): Ideal time for the 5-Minute Meditation Timer, Mini Sudoku, or Wellness Quiz.'

  const currentQ = WELLNESS_QUIZ[quizIdx]

  return (
    <section className="card animate-rise space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-navy-950">{title}</h2>
          <p className="mt-0.5 text-xs font-medium text-brand-700">{waitRecommendation}</p>
        </div>

        {/* Optional Calm Mood Check-in */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="flex items-center gap-1 font-bold text-navy-500">
            <Smile size={13} /> Mood:
          </span>
          {['Calm', 'Anxious', 'Tired'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMood(m)}
              className={`rounded-full px-2.5 py-0.5 font-bold ring-1 transition ${
                mood === m ? 'bg-brand-600 text-white ring-brand-600' : 'bg-navy-50 text-navy-700 ring-navy-100'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Tabs: Games vs Meditation Timer vs Health Quiz */}
      <div className="flex flex-wrap gap-2 border-b border-navy-100 pb-3 text-xs font-bold">
        {[
          { id: 'games' as const, label: 'Age-Tailored Brain Games' },
          { id: 'meditation' as const, label: '2m / 5m Meditation Reset' },
          { id: 'quiz' as const, label: 'Health Awareness Quiz' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setWellnessTab(t.id)}
            className={`rounded-xl px-3 py-1.5 transition ${
              wellnessTab === t.id ? 'bg-navy-950 text-white' : 'bg-navy-50 text-navy-700 hover:bg-brand-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {wellnessTab === 'games' && (
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(AGE_GROUPS) as AgeGroup[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setAge(g)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                age === g
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-navy-50 text-navy-700 ring-1 ring-navy-100 hover:bg-brand-50'
              }`}
            >
              {AGE_GROUPS[g].label}
            </button>
          ))}
        </div>
      )}

      {age === 'senior' && wellnessTab === 'games' && (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
          <HeartHandshake size={14} className="text-amber-700" />
          <span>{seniorBadge}</span>
        </div>
      )}

      {isAlmostReady && (
        <div className="rounded-xl bg-brand-50 px-4 py-2.5 text-center text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
          {almostReadyHint}
        </div>
      )}

      {wellnessTab === 'games' && (
        <>
          {age === 'youth' && <YouthGames />}
          {age === 'adult' && <AdultGames />}
          {age === 'senior' && <SeniorGames />}
        </>
      )}

      {wellnessTab === 'meditation' && (
        <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-emerald-50/70 p-6 text-center ring-1 ring-brand-100">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
            <Clock size={14} /> Guided Relaxation Timer (Non-Clinical)
          </p>
          <p className="mt-2 text-4xl font-extrabold text-navy-950">
            {String(Math.floor(medRemaining / 60)).padStart(2, '0')}:{String(medRemaining % 60).padStart(2, '0')}
          </p>
          <p className="mt-1 text-xs text-navy-600">
            {medRunning
              ? 'Inhale gently for 4 seconds… hold… exhale slowly for 6 seconds.'
              : 'Select 2 or 5 minutes and relax. Audio chime sounds gently when complete.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {[
              { label: '2-Min Reset', sec: 120 as const },
              { label: '5-Min Deep Calm', sec: 300 as const },
            ].map((opt) => (
              <button
                key={opt.sec}
                type="button"
                onClick={() => {
                  setMedRunning(false)
                  setMedDuration(opt.sec)
                  setMedRemaining(opt.sec)
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold ring-1 ${
                  medDuration === opt.sec ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-navy-700 ring-navy-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!medRunning && medRemaining === 0) setMedRemaining(medDuration)
                setMedRunning((r) => !r)
              }}
              className="btn-primary !py-2 text-xs"
            >
              <Play size={14} /> {medRunning ? 'Pause' : 'Start Timer'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMedRunning(false)
                setMedRemaining(medDuration)
              }}
              className="btn-secondary !py-2 text-xs"
            >
              <RotateCcw size={14} /> Reset
            </button>
            <button
              type="button"
              onClick={playGentleBell}
              className="btn-secondary !py-2 text-xs"
            >
              <Volume2 size={14} /> Chime
            </button>
          </div>
        </div>
      )}

      {wellnessTab === 'quiz' && (
        <div className="rounded-2xl bg-navy-50/70 p-5 ring-1 ring-navy-100">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
            <Brain size={14} /> Patient Health Awareness ({quizIdx + 1}/{WELLNESS_QUIZ.length})
          </p>
          <p className="mt-2 text-sm font-bold text-navy-950">{currentQ.q}</p>
          <div className="mt-3 space-y-2">
            {currentQ.options.map((opt, idx) => {
              const picked = quizPicked === idx
              const right = idx === currentQ.answerIdx
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setQuizPicked(idx)}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold ring-1 transition ${
                    quizPicked === null
                      ? 'bg-white text-navy-800 ring-navy-100 hover:bg-brand-50'
                      : right
                        ? 'bg-emerald-50 text-emerald-800 ring-emerald-300'
                        : picked
                          ? 'bg-crimson-50 text-crimson-700 ring-crimson-200'
                          : 'bg-white text-navy-500 ring-navy-100'
                  }`}
                >
                  <span>{opt}</span>
                  {quizPicked !== null && right && <CheckCircle2 size={14} className="text-emerald-600" />}
                </button>
              )
            })}
          </div>
          {quizPicked !== null && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs ring-1 ring-navy-100">
              <span className="text-navy-700">{currentQ.tip}</span>
              <button
                type="button"
                onClick={() => {
                  setQuizPicked(null)
                  setQuizIdx((i) => (i + 1) % WELLNESS_QUIZ.length)
                }}
                className="font-extrabold text-brand-600 hover:underline"
              >
                Next Question →
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

