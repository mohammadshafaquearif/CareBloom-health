import { useEffect, useState } from 'react'
import { Cpu, RotateCcw } from 'lucide-react'

type Cell = 'X' | 'O' | null

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function checkWinner(board: Cell[]): { winner: 'X' | 'O' | 'draw' | null; line: number[] } {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line }
    }
  }
  if (board.every((c) => c !== null)) return { winner: 'draw', line: [] }
  return { winner: null, line: [] }
}

function minimax(board: Cell[], isMax: boolean, depth: number): number {
  const { winner } = checkWinner(board)
  if (winner === 'O') return 10 - depth
  if (winner === 'X') return depth - 10
  if (winner === 'draw') return 0

  let best = isMax ? -Infinity : Infinity
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) continue
    board[i] = isMax ? 'O' : 'X'
    const score = minimax(board, !isMax, depth + 1)
    board[i] = null
    best = isMax ? Math.max(best, score) : Math.min(best, score)
  }
  return best
}

function pickComputerMove(board: Cell[], mode: 'smart' | 'casual'): number {
  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1)
  if (!empty.length) return -1

  if (mode === 'casual' && Math.random() < 0.55) {
    return empty[Math.floor(Math.random() * empty.length)]
  }

  let bestScore = -Infinity
  let bestMove = empty[0]
  for (const idx of empty) {
    const copy = [...board]
    copy[idx] = 'O'
    const score = minimax(copy, false, 0)
    if (score > bestScore) {
      bestScore = score
      bestMove = idx
    }
  }
  return bestMove
}

export function TicTacToe({ large = false, defaultMode = 'smart' }: { large?: boolean; defaultMode?: 'smart' | 'casual' }) {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [mode, setMode] = useState<'smart' | 'casual'>(defaultMode)
  const [thinking, setThinking] = useState(false)
  const [scores, setScores] = useState({ you: 0, draw: 0, cpu: 0 })

  const { winner, line } = checkWinner(board)

  useEffect(() => {
    if (winner === 'X') setScores((s) => ({ ...s, you: s.you + 1 }))
    else if (winner === 'O') setScores((s) => ({ ...s, cpu: s.cpu + 1 }))
    else if (winner === 'draw') setScores((s) => ({ ...s, draw: s.draw + 1 }))
  }, [winner])

  function handleTap(i: number) {
    if (board[i] !== null || winner || thinking) return
    const afterPlayer = [...board]
    afterPlayer[i] = 'X'
    setBoard(afterPlayer)

    const playerCheck = checkWinner(afterPlayer)
    if (playerCheck.winner) return

    setThinking(true)
    setTimeout(() => {
      const cpuIdx = pickComputerMove(afterPlayer, mode)
      if (cpuIdx !== -1) {
        const afterCpu = [...afterPlayer]
        afterCpu[cpuIdx] = 'O'
        setBoard(afterCpu)
      }
      setThinking(false)
    }, 320)
  }

  function reset() {
    setBoard(Array(9).fill(null))
    setThinking(false)
  }

  return (
    <div className="rounded-2xl bg-navy-50 p-4 ring-1 ring-navy-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`flex items-center gap-1.5 font-extrabold text-navy-950 ${large ? 'text-base' : 'text-sm'}`}>
          <Cpu size={16} className="text-brand-600" /> Tic-Tac-Toe vs Computer
        </p>
        <div className="flex gap-1 rounded-lg bg-white p-0.5 ring-1 ring-navy-100">
          {(['casual', 'smart'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m)
                reset()
              }}
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                mode === m ? 'bg-brand-600 text-white' : 'text-navy-600'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Score Strip */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-white py-1.5 ring-1 ring-navy-100">
          <span className="text-navy-500">You (X)</span>
          <p className="font-extrabold text-brand-600">{scores.you}</p>
        </div>
        <div className="rounded-lg bg-white py-1.5 ring-1 ring-navy-100">
          <span className="text-navy-500">Draws</span>
          <p className="font-extrabold text-navy-900">{scores.draw}</p>
        </div>
        <div className="rounded-lg bg-white py-1.5 ring-1 ring-navy-100">
          <span className="text-navy-500">Computer (O)</span>
          <p className="font-extrabold text-crimson-500">{scores.cpu}</p>
        </div>
      </div>

      {/* 3x3 Board */}
      <div className="mx-auto mt-3 grid max-w-[260px] grid-cols-3 gap-2">
        {board.map((cell, i) => {
          const isWinCell = line.includes(i)
          return (
            <button
              key={i}
              type="button"
              disabled={cell !== null || Boolean(winner) || thinking}
              onClick={() => handleTap(i)}
              aria-label={`Square ${i + 1}`}
              className={`grid aspect-square place-items-center rounded-xl font-extrabold transition ${
                large ? 'text-3xl' : 'text-2xl'
              } ${
                isWinCell
                  ? 'bg-brand-600 text-white shadow-sm'
                  : cell === 'X'
                    ? 'bg-white text-brand-600 ring-1 ring-brand-200'
                    : cell === 'O'
                      ? 'bg-white text-crimson-500 ring-1 ring-crimson-100'
                      : 'bg-white text-navy-900 ring-1 ring-navy-100 hover:bg-brand-50'
              }`}
            >
              {cell ?? ''}
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-navy-700">
          {winner === 'X'
            ? 'You won this round!'
            : winner === 'O'
              ? 'Computer won — try again!'
              : winner === 'draw'
                ? "It's a draw!"
                : thinking
                  ? 'Computer is thinking…'
                  : 'Your move (X)'}
        </p>
        <button type="button" onClick={reset} className="btn-secondary !px-3 !py-1.5 text-xs">
          <RotateCcw size={13} /> New Round
        </button>
      </div>
    </div>
  )
}
