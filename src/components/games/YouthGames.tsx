import { useEffect, useRef, useState } from 'react'
import { Timer } from 'lucide-react'
import { TicTacToe } from './TicTacToe'
import { SlidingPuzzle } from './SlidingPuzzle'
import { WordGuess } from './WordGuess'

function ReactionTest() {
  const [state, setState] = useState<'idle' | 'wait' | 'go' | 'done' | 'early'>('idle')
  const [ms, setMs] = useState<number | null>(null)
  const startAt = useRef<number>(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const begin = () => {
    clearTimeout(timer.current)
    setState('wait')
    const delay = 1300 + Math.random() * 2000
    timer.current = setTimeout(() => {
      startAt.current = performance.now()
      setState('go')
    }, delay)
  }

  const tap = () => {
    if (state === 'idle' || state === 'done' || state === 'early') {
      begin()
      return
    }
    if (state === 'wait') {
      clearTimeout(timer.current)
      setState('early')
      return
    }
    if (state === 'go') {
      setMs(Math.round(performance.now() - startAt.current))
      setState('done')
    }
  }

  return (
    <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
      <p className="flex items-center gap-1.5 text-sm font-bold text-navy-950">
        <Timer size={16} className="text-brand-600" /> Reflex Speed Test
      </p>
      <button
        type="button"
        onClick={tap}
        className={`mt-3 grid h-24 w-full place-items-center rounded-xl text-center text-sm font-bold text-white transition ${
          state === 'go'
            ? 'bg-emerald-600'
            : state === 'wait'
              ? 'bg-amber-500'
              : state === 'early'
                ? 'bg-crimson-500'
                : 'bg-brand-600'
        }`}
      >
        {state === 'idle' && 'Tap to start'}
        {state === 'wait' && 'Wait for green…'}
        {state === 'go' && 'TAP NOW!'}
        {state === 'early' && 'Too soon! Tap to retry'}
        {state === 'done' && `${ms} ms — Tap to try again`}
      </button>
    </div>
  )
}

export function YouthGames() {
  return (
    <div className="space-y-4">
      <TicTacToe defaultMode="smart" />
      <SlidingPuzzle />
      <WordGuess />
      <ReactionTest />
    </div>
  )
}
