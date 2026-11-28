import { useMemo, useState } from 'react'

const SIZE = 3
const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0]

function shuffleSolvable(): number[] {
  const tiles = [...GOAL]
  // Even number of swaps from solved = solvable for 3x3
  for (let i = 0; i < 40; i++) {
    const empty = tiles.indexOf(0)
    const neighbors = neighborsOf(empty)
    const swapWith = neighbors[Math.floor(Math.random() * neighbors.length)]
    ;[tiles[empty], tiles[swapWith]] = [tiles[swapWith], tiles[empty]]
  }
  if (tiles.every((t, i) => t === GOAL[i])) return shuffleSolvable()
  return tiles
}

function neighborsOf(index: number): number[] {
  const row = Math.floor(index / SIZE)
  const col = index % SIZE
  const result: number[] = []
  if (row > 0) result.push(index - SIZE)
  if (row < SIZE - 1) result.push(index + SIZE)
  if (col > 0) result.push(index - 1)
  if (col < SIZE - 1) result.push(index + 1)
  return result
}

const LABELS: Record<number, string> = {
  1: '🎄',
  2: '⭐',
  3: '🎁',
  4: '❄️',
  5: '🦌',
  6: '🔔',
  7: '🍪',
  8: '🕯️',
}

export function PuzzleGame() {
  const [tiles, setTiles] = useState(() => shuffleSolvable())
  const [moves, setMoves] = useState(0)
  const won = useMemo(() => tiles.every((t, i) => t === GOAL[i]), [tiles])

  function move(index: number) {
    if (won) return
    const empty = tiles.indexOf(0)
    if (!neighborsOf(empty).includes(index)) return
    const next = [...tiles]
    ;[next[empty], next[index]] = [next[index], next[empty]]
    setTiles(next)
    setMoves((m) => m + 1)
  }

  function reset() {
    setTiles(shuffleSolvable())
    setMoves(0)
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Züge: {moves}</span>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          Mischen
        </button>
      </div>
      <div className="game-stage" style={{ background: '#123028' }}>
        <div className="puzzle-board">
          {tiles.map((tile, index) => (
            <button
              key={`${tile}-${index}`}
              type="button"
              className={`puzzle-tile${tile === 0 ? ' puzzle-tile--empty' : ''}`}
              onClick={() => move(index)}
              aria-label={tile === 0 ? 'Leer' : `Teil ${tile}`}
            >
              {tile === 0 ? '' : LABELS[tile]}
            </button>
          ))}
        </div>
        {won && (
          <div className="game-overlay">
            <h3>Puzzle fertig!</h3>
            <p>In {moves} Zügen</p>
            <button type="button" className="btn btn--primary" onClick={reset}>
              Nochmal
            </button>
          </div>
        )}
      </div>
      <p className="game-hint">Schiebe die Plättchen in die Lücke, bis alles stimmt.</p>
    </div>
  )
}
