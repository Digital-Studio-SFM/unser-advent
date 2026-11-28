import { useState } from 'react'

type Dir = 'left' | 'right' | 'up' | 'down'

function emptyBoard(): number[] {
  return Array(16).fill(0)
}

function spawn(board: number[]): number[] {
  const open = board.map((n, i) => (n === 0 ? i : -1)).filter((i) => i >= 0)
  if (!open.length) return board
  const at = open[Math.floor(Math.random() * open.length)]
  const next = [...board]
  next[at] = Math.random() < 0.9 ? 2 : 4
  return next
}

function slide(line: number[]): { line: number[]; gained: number } {
  const tiles = line.filter((n) => n > 0)
  const out: number[] = []
  let gained = 0
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      const value = tiles[i] * 2
      out.push(value)
      gained += value
      i++
    } else {
      out.push(tiles[i])
    }
  }
  while (out.length < 4) out.push(0)
  return { line: out, gained }
}

function move(board: number[], dir: Dir): { board: number[]; gained: number } {
  let gained = 0
  const next = emptyBoard()
  for (let i = 0; i < 4; i++) {
    const line: number[] = []
    for (let j = 0; j < 4; j++) {
      const index =
        dir === 'left'
          ? i * 4 + j
          : dir === 'right'
            ? i * 4 + (3 - j)
            : dir === 'up'
              ? j * 4 + i
              : (3 - j) * 4 + i
      line.push(board[index])
    }
    const slid = slide(line)
    gained += slid.gained
    for (let j = 0; j < 4; j++) {
      const index =
        dir === 'left'
          ? i * 4 + j
          : dir === 'right'
            ? i * 4 + (3 - j)
            : dir === 'up'
              ? j * 4 + i
              : (3 - j) * 4 + i
      next[index] = slid.line[j]
    }
  }
  return { board: next, gained }
}

export function TilesGame() {
  const [board, setBoard] = useState(() => spawn(spawn(emptyBoard())))
  const [score, setScore] = useState(0)

  function go(dir: Dir) {
    const result = move(board, dir)
    if (result.board.every((n, i) => n === board[i])) return
    setBoard(spawn(result.board))
    setScore((n) => n + result.gained)
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Punkte: {score}</span>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setBoard(spawn(spawn(emptyBoard())))
            setScore(0)
          }}
        >
          Neu
        </button>
      </div>
      <div className="tiles">
        {board.map((n, i) => (
          <span key={i} className={`tile${n ? ` tile--${Math.min(n, 2048)}` : ''}`}>
            {n || ''}
          </span>
        ))}
      </div>
      <div className="tiles__pad">
        <button type="button" className="btn btn--ghost" onClick={() => go('up')}>
          ▲
        </button>
        <div>
          <button type="button" className="btn btn--ghost" onClick={() => go('left')}>
            ◀
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => go('down')}>
            ▼
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => go('right')}>
            ▶
          </button>
        </div>
      </div>
    </div>
  )
}
