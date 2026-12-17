import { useState } from 'react'
import { Grid3X3, RotateCcw } from 'lucide-react'

const SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0]

function createSolvableBoard(): number[] {
  const arr = [...SOLVED]
  let empty = 8
  for (let step = 0; step < 60; step++) {
    const r = Math.floor(empty / 3)
    const c = empty % 3
    const neighbors: number[] = []
    if (r > 0) neighbors.push(empty - 3)
    if (r < 2) neighbors.push(empty + 3)
    if (c > 0) neighbors.push(empty - 1)
    if (c < 2) neighbors.push(empty + 1)
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)]
    arr[empty] = arr[pick]
    arr[pick] = 0
    empty = pick
  }
  return arr
}

export function SlidingPuzzle() {
  const [tiles, setTiles] = useState<number[]>(createSolvableBoard)
  const [moves, setMoves] = useState(0)

  const won = tiles.every((v, i) => v === SOLVED[i])

  function tap(idx: number) {
    if (won) return
    const empty = tiles.indexOf(0)
    const r1 = Math.floor(idx / 3)
    const c1 = idx % 3
    const r2 = Math.floor(empty / 3)
    const c2 = empty % 3
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return

    const next = [...tiles]
    next[empty] = next[idx]
    next[idx] = 0
    setTiles(next)
    setMoves((m) => m + 1)
  }

  function shuffle() {
    setTiles(createSolvableBoard())
    setMoves(0)
  }

  return (
    <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-sm font-extrabold text-navy-950">
          <Grid3X3 size={16} className="text-brand-600" /> Number Slide (1–8)
        </p>
        <span className="text-xs font-semibold text-navy-500">
          Moves: <b>{moves}</b>
        </span>
      </div>

      <div className="mx-auto mt-3 grid max-w-[230px] grid-cols-3 gap-2">
        {tiles.map((val, idx) => (
          <button
            key={idx}
            type="button"
            disabled={val === 0}
            onClick={() => tap(idx)}
            className={`grid aspect-square place-items-center rounded-xl text-lg font-extrabold transition ${
              val === 0
                ? 'bg-navy-100/60'
                : val === idx + 1
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white text-navy-950 ring-1 ring-navy-100 hover:bg-brand-50'
            }`}
          >
            {val === 0 ? '' : val}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs font-semibold text-navy-600">
          {won ? `Solved in ${moves} moves!` : 'Arrange 1 to 8 in order'}
        </p>
        <button type="button" onClick={shuffle} className="btn-secondary !px-3 !py-1.5 text-xs">
          <RotateCcw size={13} /> Shuffle
        </button>
      </div>
    </div>
  )
}
