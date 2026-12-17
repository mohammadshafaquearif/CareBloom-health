import { useState } from 'react'
import { CheckCircle2, Hash, RotateCcw } from 'lucide-react'

const PUZZLES = [
  {
    given: [1, 0, 0, 4, 0, 4, 1, 0, 2, 0, 4, 0, 0, 1, 0, 2],
    solution: [1, 2, 3, 4, 3, 4, 1, 2, 2, 3, 4, 1, 4, 1, 2, 3],
  },
  {
    given: [0, 2, 4, 0, 4, 0, 0, 2, 2, 0, 0, 4, 0, 4, 2, 0],
    solution: [1, 2, 4, 3, 4, 3, 1, 2, 2, 1, 3, 4, 3, 4, 2, 1],
  },
]

export function MiniSudoku() {
  const [pIdx, setPIdx] = useState(0)
  const puzzle = PUZZLES[pIdx]
  const [cells, setCells] = useState<number[]>(puzzle.given)
  const [selected, setSelected] = useState<number | null>(null)

  const solved = cells.every((v, i) => v === puzzle.solution[i])

  function enterDigit(num: number) {
    if (selected === null || puzzle.given[selected] !== 0) return
    setCells((prev) => prev.map((v, i) => (i === selected ? num : v)))
  }

  function nextBoard() {
    const next = (pIdx + 1) % PUZZLES.length
    setPIdx(next)
    setCells(PUZZLES[next].given)
    setSelected(null)
  }

  return (
    <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-sm font-extrabold text-navy-950">
          <Hash size={16} className="text-brand-600" /> 4x4 Mini Sudoku
        </p>
        <button type="button" onClick={nextBoard} className="text-xs font-semibold text-brand-600 hover:underline">
          New Grid
        </button>
      </div>
      <p className="mt-1 text-xs text-navy-500">Fill 1–4 in every row, column &amp; 2x2 box.</p>

      <div className="mx-auto mt-3 grid max-w-[220px] grid-cols-4 gap-1.5">
        {cells.map((val, idx) => {
          const isFixed = puzzle.given[idx] !== 0
          const isSel = selected === idx
          const isWrong = val !== 0 && val !== puzzle.solution[idx]
          return (
            <button
              key={idx}
              type="button"
              disabled={isFixed}
              onClick={() => setSelected(idx)}
              className={`grid aspect-square place-items-center rounded-lg text-sm font-extrabold transition ${
                isFixed
                  ? 'bg-navy-100 text-navy-950'
                  : isSel
                    ? 'bg-brand-600 text-white ring-2 ring-brand-600'
                    : isWrong
                      ? 'bg-crimson-50 text-crimson-600 ring-1 ring-crimson-500'
                      : 'bg-white text-brand-600 ring-1 ring-navy-100 hover:bg-brand-50'
              }`}
            >
              {val === 0 ? '' : val}
            </button>
          )
        })}
      </div>

      <div className="mx-auto mt-3 flex max-w-[220px] justify-between gap-1.5">
        {[1, 2, 3, 4].map((n) => (
          <button
            key={n}
            type="button"
            disabled={selected === null}
            onClick={() => enterDigit(n)}
            className="flex-1 rounded-lg bg-white py-2 text-sm font-extrabold text-navy-950 ring-1 ring-navy-100 hover:bg-brand-50 disabled:opacity-40"
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setCells(puzzle.given)
            setSelected(null)
          }}
          className="rounded-lg bg-white px-2.5 py-2 text-navy-600 ring-1 ring-navy-100 hover:bg-navy-100"
          aria-label="Reset Sudoku"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {solved && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700">
          <CheckCircle2 size={14} /> Sudoku solved!
        </p>
      )}
    </div>
  )
}
