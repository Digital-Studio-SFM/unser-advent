import { useMemo, useState } from 'react'
import type { PersonId } from '../data/people'

type Cell = { mine: boolean; open: boolean; flag: boolean; near: number }

function makeBoard(size: number, mines: number): Cell[] {
  const cells = Array.from({ length: size * size }, () => ({
    mine: false,
    open: false,
    flag: false,
    near: 0,
  }))
  const spots = cells.map((_, i) => i).sort(() => Math.random() - 0.5)
  spots.slice(0, mines).forEach((i) => {
    cells[i].mine = true
  })
  cells.forEach((cell, i) => {
    if (cell.mine) return
    const x = i % size
    const y = Math.floor(i / size)
    let near = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue
        if (cells[ny * size + nx].mine) near++
      }
    }
    cell.near = near
  })
  return cells
}

export function MinesGame({ person = 'bruno' }: { person?: PersonId }) {
  const size = person === 'vero' ? 6 : 8
  const mines = person === 'vero' ? 6 : 10
  const [board, setBoard] = useState(() => makeBoard(size, mines))
  const [flagMode, setFlagMode] = useState(false)
  const [dead, setDead] = useState(false)

  const won = useMemo(
    () => !dead && board.every((cell) => cell.mine || cell.open),
    [board, dead],
  )

  function open(index: number) {
    if (dead || won) return
    setBoard((current) => {
      const next = current.map((cell) => ({ ...cell }))
      const cell = next[index]
      if (cell.open) return current
      if (flagMode) {
        cell.flag = !cell.flag
        return next
      }
      if (cell.flag) return current
      if (cell.mine) {
        next.forEach((item) => {
          if (item.mine) item.open = true
        })
        setDead(true)
        return next
      }
      const queue = [index]
      while (queue.length) {
        const at = queue.pop()!
        const item = next[at]
        if (item.open || item.flag) continue
        item.open = true
        if (item.near > 0) continue
        const x = at % size
        const y = Math.floor(at / size)
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx
            const ny = y + dy
            if (nx < 0 || ny < 0 || nx >= size || ny >= size) continue
            queue.push(ny * size + nx)
          }
        }
      }
      return next
    })
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">{mines} Minen</span>
        <button type="button" className="btn btn--ghost" onClick={() => setFlagMode((v) => !v)}>
          {flagMode ? 'Fahne an' : 'Aufdecken'}
        </button>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setBoard(makeBoard(size, mines))
            setDead(false)
          }}
        >
          Neu
        </button>
      </div>
      <div className="mine" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={`mine__cell${cell.open ? ' mine__cell--open' : ''}`}
            onClick={() => open(i)}
          >
            {cell.open ? (cell.mine ? '●' : cell.near || '') : cell.flag ? '⚑' : ''}
          </button>
        ))}
      </div>
      <p className="game-hint">{dead ? 'Getroffen.' : won ? 'Feld frei.' : 'Tippe ein Feld.'}</p>
    </div>
  )
}
