import { useMemo, useState } from 'react'

const ROWS = 6
const COLS = 7
type Cell = 0 | 1 | 2

function emptyBoard(): Cell[] {
  return Array.from({ length: ROWS * COLS }, () => 0)
}

function index(row: number, col: number) {
  return row * COLS + col
}

function drop(board: Cell[], col: number, player: 1 | 2): number | null {
  for (let row = ROWS - 1; row >= 0; row--) {
    const i = index(row, col)
    if (board[i] === 0) {
      board[i] = player
      return i
    }
  }
  return null
}

function winner(board: Cell[]): 0 | 1 | 2 {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ]
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const start = board[index(r, c)]
      if (!start) continue
      for (const [dr, dc] of dirs) {
        let count = 1
        for (let k = 1; k < 4; k++) {
          const rr = r + dr * k
          const cc = c + dc * k
          if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) break
          if (board[index(rr, cc)] !== start) break
          count++
        }
        if (count === 4) return start
      }
    }
  }
  return 0
}

function computerMove(board: Cell[]): number {
  const open = Array.from({ length: COLS }, (_, c) => c).filter((c) => board[index(0, c)] === 0)
  // Prefer center, then win/block simple
  for (const player of [2, 1] as const) {
    for (const col of open) {
      const trial = [...board]
      drop(trial, col, player)
      if (winner(trial) === player) return col
    }
  }
  const preferred = [3, 2, 4, 1, 5, 0, 6].filter((c) => open.includes(c))
  return preferred[0] ?? open[0]
}

export function Connect4Game() {
  const [board, setBoard] = useState<Cell[]>(() => emptyBoard())
  const [status, setStatus] = useState<'play' | 'win' | 'lose' | 'draw'>('play')

  const filled = useMemo(() => board.every((c) => c !== 0), [board])

  function reset() {
    setBoard(emptyBoard())
    setStatus('play')
  }

  function play(col: number) {
    if (status !== 'play') return
    if (board[index(0, col)] !== 0) return

    const next = [...board]
    drop(next, col, 1)
    const humanWin = winner(next)
    if (humanWin === 1) {
      setBoard(next)
      setStatus('win')
      return
    }
    if (next.every((c) => c !== 0)) {
      setBoard(next)
      setStatus('draw')
      return
    }

    const aiCol = computerMove(next)
    drop(next, aiCol, 2)
    const aiWin = winner(next)
    setBoard(next)
    if (aiWin === 2) setStatus('lose')
    else if (next.every((c) => c !== 0)) setStatus('draw')
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">
          {status === 'play' && 'Du bist dran (rosa)'}
          {status === 'win' && 'Du gewinnst!'}
          {status === 'lose' && 'Computer gewinnt'}
          {status === 'draw' && 'Unentschieden'}
        </span>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          Neu
        </button>
      </div>
      <div className="game-stage">
        <div className="connect4-board">
          {board.map((cell, i) => {
            const col = i % COLS
            return (
              <button
                key={i}
                type="button"
                className={`connect4-cell${cell === 1 ? ' connect4-cell--p' : ''}${
                  cell === 2 ? ' connect4-cell--c' : ''
                }`}
                onClick={() => play(col)}
                aria-label={`Spalte ${col + 1}`}
                disabled={status !== 'play' || filled}
              />
            )
          })}
        </div>
      </div>
      <p className="game-hint">Tippe eine Spalte an – vier in einer Reihe gewinnen.</p>
    </div>
  )
}
