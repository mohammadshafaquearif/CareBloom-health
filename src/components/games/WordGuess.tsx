import { useState } from 'react'
import { Sparkles } from 'lucide-react'

const WORDS = ['PULSE', 'HEART', 'SMILE', 'CALM', 'WATER', 'NURSE', 'BLOOM', 'HAPPY', 'SLEEP', 'GREEN']
  .filter((w) => w.length === 5)

export function WordGuess() {
  const [target, setTarget] = useState(() => WORDS[Math.floor(Math.random() * WORDS.length)])
  const [guesses, setGuesses] = useState<string[]>([])
  const [input, setInput] = useState('')

  const won = guesses.includes(target)
  const lost = !won && guesses.length >= 5

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const clean = input.trim().toUpperCase()
    if (clean.length !== 5 || won || lost) return
    setGuesses((g) => [...g, clean])
    setInput('')
  }

  function reset() {
    setTarget(WORDS[Math.floor(Math.random() * WORDS.length)])
    setGuesses([])
    setInput('')
  }

  return (
    <div className="rounded-2xl bg-slate-50 p-5 ring-1 ring-navy-100">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 font-bold text-navy-950">
          <Sparkles size={16} className="text-brand-600" /> 5-Letter Wellness Word
        </p>
        <span className="text-xs font-semibold text-navy-500">{guesses.length}/5 tries</span>
      </div>

      <div className="mt-3 space-y-1.5">
        {guesses.map((g, gi) => (
          <div key={gi} className="grid grid-cols-5 gap-1.5">
            {g.split('').map((ch, ci) => {
              const exact = target[ci] === ch
              const present = !exact && target.includes(ch)
              return (
                <div
                  key={ci}
                  className={`grid h-10 place-items-center rounded-lg text-sm font-extrabold text-white ${
                    exact ? 'bg-emerald-500' : present ? 'bg-amber-500' : 'bg-navy-500'
                  }`}
                >
                  {ch}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {!won && !lost && (
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input
            type="text"
            maxLength={5}
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/[^a-zA-Z]/g, ''))}
            placeholder="5-letter word (e.g. HEART)"
            className="flex-1 rounded-xl border-0 bg-white px-3 py-2 text-sm font-bold uppercase tracking-widest ring-1 ring-navy-100 focus:ring-2 focus:ring-brand-600"
          />
          <button type="submit" disabled={input.trim().length !== 5} className="btn-primary !px-4 !py-2">
            Try
          </button>
        </form>
      )}

      {(won || lost) && (
        <div className="mt-3 text-center">
          <p className={`text-sm font-bold ${won ? 'text-emerald-700' : 'text-navy-700'}`}>
            {won ? `Nice! You solved "${target}"!` : `Word was "${target}".`}
          </p>
          <button type="button" onClick={reset} className="btn-secondary mt-2 w-full !py-2">
            New Word
          </button>
        </div>
      )}
    </div>
  )
}
