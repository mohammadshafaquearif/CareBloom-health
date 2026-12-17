import { useEffect, useState } from 'react'
import { Coffee, Flower2, Sun, Wind } from 'lucide-react'
import { TicTacToe } from './TicTacToe'

const SENIOR_PAIRS = [
  { id: 'sun', Icon: Sun, cls: 'text-amber-500' },
  { id: 'coffee', Icon: Coffee, cls: 'text-brand-600' },
  { id: 'flower', Icon: Flower2, cls: 'text-crimson-500' },
]

const dealSenior = () =>
  [...SENIOR_PAIRS, ...SENIOR_PAIRS].map((item, i) => ({ ...item, k: i })).sort(() => Math.random() - 0.5)

function LargeTileMatch() {
  const [cards, setCards] = useState(dealSenior)
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const won = matched.length === SENIOR_PAIRS.length

  function flip(i: number) {
    if (open.length === 2 || open.includes(i) || matched.includes(cards[i].id)) return
    const next = [...open, i]
    setOpen(next)
    if (next.length === 2) {
      if (cards[next[0]].id === cards[next[1]].id) {
        setMatched((m) => [...m, cards[next[0]].id])
        setOpen([])
      } else {
        setTimeout(() => setOpen([]), 900)
      }
    }
  }

  return (
    <div className="rounded-2xl bg-navy-50 p-5 ring-2 ring-brand-200">
      <p className="flex items-center gap-2 text-lg font-extrabold text-navy-950">
        <Sun size={20} className="text-brand-600" /> Easy Pair Match
      </p>
      <p className="mt-1 text-sm text-navy-700">Tap two large tiles to find matching pairs — no timer.</p>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {cards.map((c, i) => {
          const show = open.includes(i) || matched.includes(c.id)
          const Icon = c.Icon
          return (
            <button
              key={c.k}
              type="button"
              onClick={() => flip(i)}
              aria-label={show ? c.id : 'Hidden tile'}
              className={`grid h-20 place-items-center rounded-2xl text-2xl font-bold transition ${
                show ? 'bg-white shadow-sm ring-2 ring-brand-600' : 'bg-brand-600 text-white hover:bg-brand-700'
              }`}
            >
              {show ? <Icon size={32} className={c.cls} /> : '?'}
            </button>
          )
        })}
      </div>
      {won && (
        <p role="status" className="mt-4 text-center text-base font-bold text-brand-700">
          Well done! All pairs matched.
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          setCards(dealSenior())
          setOpen([])
          setMatched([])
        }}
        className="btn-secondary mt-4 w-full py-3 text-base"
      >
        Start New Board
      </button>
    </div>
  )
}

function GentleBreathing() {
  const [on, setOn] = useState(false)
  const [inhale, setInhale] = useState(true)

  useEffect(() => {
    if (!on) return
    setInhale(true)
    const i = setInterval(() => setInhale((v) => !v), 5000)
    return () => clearInterval(i)
  }, [on])

  return (
    <div className="rounded-2xl bg-brand-50 p-5 text-center ring-2 ring-brand-200">
      <p className="flex items-center justify-center gap-2 text-lg font-extrabold text-navy-950">
        <Wind size={20} className="text-brand-600" /> Calm Breathing (Slow Pace)
      </p>
      <p className="mt-2 text-xl font-extrabold text-brand-700" aria-live="polite">
        {on ? (inhale ? 'Breathe in slowly…' : 'Breathe out gently…') : 'Take a calm breath'}
      </p>
      <button type="button" onClick={() => setOn(!on)} className="btn-primary mt-4 w-full py-3 text-base">
        {on ? 'Pause Breathing' : 'Begin Calm Breathing'}
      </button>
    </div>
  )
}

export function SeniorGames() {
  return (
    <div className="space-y-4">
      <TicTacToe large defaultMode="casual" />
      <GentleBreathing />
      <LargeTileMatch />
    </div>
  )
}
