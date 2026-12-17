import { useEffect, useState } from 'react'
import { Play as PlayIcon, Square, Wind } from 'lucide-react'
import { TicTacToe } from './TicTacToe'
import { MiniSudoku } from './MiniSudoku'
import { WordGuess } from './WordGuess'

function ZenZone() {
  const [on, setOn] = useState(false)
  const [phase, setPhase] = useState<'Breathe in' | 'Hold' | 'Breathe out'>('Breathe in')

  useEffect(() => {
    if (!on) return
    const steps: Array<'Breathe in' | 'Hold' | 'Breathe out'> = ['Breathe in', 'Hold', 'Breathe out']
    let idx = 0
    setPhase(steps[0])
    const i = setInterval(() => {
      idx = (idx + 1) % steps.length
      setPhase(steps[idx])
    }, 3500)
    return () => clearInterval(i)
  }, [on])

  return (
    <div className="rounded-2xl bg-navy-50 p-4 text-center ring-1 ring-navy-100">
      <p className="flex items-center justify-center gap-2 text-sm font-bold text-navy-950">
        <Wind size={17} className="text-brand-600" /> Guided Box Breathing
      </p>
      <div className="grid h-36 place-items-center">
        <div
          className={`grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-brand-500 text-xs font-semibold text-white transition-transform duration-1000 ${
            on ? 'animate-breathe' : 'scale-75'
          }`}
          aria-live="polite"
        >
          {on ? phase : 'Ready'}
        </div>
      </div>
      <button type="button" className={on ? 'btn-secondary !py-2' : 'btn-primary !py-2'} onClick={() => setOn(!on)}>
        {on ? (
          <>
            <Square size={14} /> Stop
          </>
        ) : (
          <>
            <PlayIcon size={14} /> Start Breathing
          </>
        )}
      </button>
    </div>
  )
}

export function AdultGames() {
  return (
    <div className="space-y-4">
      <TicTacToe defaultMode="smart" />
      <MiniSudoku />
      <WordGuess />
      <ZenZone />
    </div>
  )
}
