import { useMemo, useState } from 'react'
import type { PersonId } from '../data/people'

const LISTS: Record<PersonId, string[]> = {
  ronja: ['STERN', 'KEKS', 'ENGEL', 'SCHNEE'],
  bruno: ['NACHT', 'SOUND', 'LEVEL', 'DRIVE'],
  vero: ['KERZE', 'RUHE', 'TEE', 'BUCH'],
  papa: ['KAFFEE', 'SOFA', 'FILM', 'PAUSE'],
  taco: ['KNOCHEN', 'GASSI', 'PFOTE', 'BALLE'],
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function WordsGame({ person = 'bruno' }: { person?: PersonId }) {
  const words = LISTS[person]
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState<string[]>([])
  const [wrong, setWrong] = useState(0)
  const [won, setWon] = useState(0)
  const word = words[round % words.length]
  const done = wrong >= 8 || word.split('').every((letter) => picked.includes(letter))
  const solved = done && wrong < 8
  const status = useMemo(() => {
    if (!done) return 'Tipp einen Buchstaben.'
    return solved ? 'Gefunden.' : `Es war ${word}.`
  }, [done, solved, word])

  function guess(letter: string) {
    if (done || picked.includes(letter)) return
    const next = [...picked, letter]
    setPicked(next)
    if (!word.includes(letter)) setWrong((n) => n + 1)
  }

  function next() {
    if (solved) setWon((n) => n + 1)
    setRound((n) => n + 1)
    setPicked([])
    setWrong(0)
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Runde {round + 1}</span>
        <span className="game-score">Treffer: {won}</span>
        <span className="game-score">Falsch: {wrong}/8</span>
      </div>
      <div className="word">
        <p className="word__mask">
          {word.split('').map((letter, i) => (
            <span key={i}>{picked.includes(letter) || (done && !solved) ? letter : '·'}</span>
          ))}
        </p>
        <p className="game-hint">{status}</p>
        {done ? (
          <button type="button" className="btn btn--primary" onClick={next}>
            Nächstes Wort
          </button>
        ) : (
          <div className="word__keys">
            {LETTERS.map((letter) => (
              <button
                key={letter}
                type="button"
                className="word__key"
                disabled={picked.includes(letter)}
                onClick={() => guess(letter)}
              >
                {letter}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
