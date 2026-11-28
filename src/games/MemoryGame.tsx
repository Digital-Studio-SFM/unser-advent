import { useMemo, useState } from 'react'
import type { PersonId } from '../data/people'

const DECKS: Record<PersonId, string[]> = {
  ronja: ['🎄', '⭐', '🎁', '❄️', '🦌', '🕯️', '🔔', '🍪'],
  bruno: ['🎮', '🎧', '⚡', '🌙', '🔥', '🎯', '🏆', '🎲'],
  vero: ['☕', '🌸', '📖', '🕯️', '🌙', '✨', '🫖', '🌿'],
  papa: ['☕', '📺', '🔧', '⚽', '🛋️', '🎬', '🔑', '🌲'],
  taco: ['🦴', '🐾', '🎾', '🌲', '🍖', '🏠', '🌙', '⭐'],
}

type Card = { id: number; icon: string; flipped: boolean; matched: boolean }

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function createDeck(icons: string[]): Card[] {
  const pairs = icons.flatMap((icon, index) => [
    { id: index * 2, icon, flipped: false, matched: false },
    { id: index * 2 + 1, icon, flipped: false, matched: false },
  ])
  return shuffle(pairs)
}

export function MemoryGame({ person = 'ronja' }: { person?: PersonId }) {
  const icons = DECKS[person]
  const [cards, setCards] = useState<Card[]>(() => createDeck(icons))
  const [selected, setSelected] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)

  const won = useMemo(() => cards.every((c) => c.matched), [cards])

  function reset() {
    setCards(createDeck(icons))
    setSelected([])
    setMoves(0)
    setLocked(false)
  }

  function flip(id: number) {
    if (locked || won) return
    const card = cards.find((c) => c.id === id)
    if (!card || card.flipped || card.matched) return
    if (selected.length >= 2) return

    const nextSelected = [...selected, id]
    setCards((prev) => prev.map((c) => (c.id === id ? { ...c, flipped: true } : c)))
    setSelected(nextSelected)

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1)
      setLocked(true)
      const [a, b] = nextSelected
      const cardA = cards.find((c) => c.id === a)!
      const cardB = cards.find((c) => c.id === id)!
      const match = cardA.icon === cardB.icon

      window.setTimeout(() => {
        setCards((prev) =>
          prev.map((c) => {
            if (c.id === a || c.id === b) {
              return match
                ? { ...c, matched: true, flipped: true }
                : { ...c, flipped: false }
            }
            return c
          }),
        )
        setSelected([])
        setLocked(false)
      }, match ? 350 : 700)
    }
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Züge: {moves}</span>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          Neu starten
        </button>
      </div>
      <div className="game-stage">
        <div className="memory-grid">
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              className={`memory-card${card.flipped || card.matched ? ' memory-card--flipped' : ''}${
                card.matched ? ' memory-card--matched' : ''
              }`}
              onClick={() => flip(card.id)}
              disabled={card.matched || locked}
              aria-label={card.flipped || card.matched ? card.icon : 'Verdeckte Karte'}
            >
              {card.flipped || card.matched ? card.icon : '?'}
            </button>
          ))}
        </div>
        {won && (
          <div className="game-overlay">
            <h3>Geschafft!</h3>
            <p>In {moves} Zügen</p>
            <button type="button" className="btn btn--primary" onClick={reset}>
              Nochmal
            </button>
          </div>
        )}
      </div>
      <p className="game-hint">Tippe auf zwei Karten und finde die Paare.</p>
    </div>
  )
}
