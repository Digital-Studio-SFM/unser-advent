import { useState } from 'react'
import type { PersonId } from '../data/people'

const BANKS: Record<PersonId, { q: string; options: string[]; answer: number }[]> = {
  ronja: [
  {
    q: 'Wann ist Heiligabend?',
    options: ['23. Dezember', '24. Dezember', '25. Dezember', '6. Dezember'],
    answer: 1,
  },
  {
    q: 'Was stellt man traditionell am 1. Advent auf?',
    options: ['Osterhase', 'Adventskranz', 'Laterne', 'Maibaum'],
    answer: 1,
  },
  {
    q: 'Wie viele Türchen hat ein Adventskalender?',
    options: ['12', '20', '24', '31'],
    answer: 2,
  },
  {
    q: 'Wer kommt in der Nacht zum 6. Dezember?',
    options: ['Der Osterhase', 'Der Nikolaus', 'Der Sandmann', 'Frau Holle'],
    answer: 1,
  },
  {
    q: 'Welches Lied beginnt mit „O Tannenbaum“?',
    options: ['Ein Frühlingslied', 'Ein Weihnachtslied', 'Ein Geburtstagslied', 'Ein Fußballlied'],
    answer: 1,
  },
  ],
  bruno: [
    {
      q: 'Wie viele Spieler einer Mannschaft stehen beim Fußball auf dem Feld?',
      options: ['9', '10', '11', '12'],
      answer: 2,
    },
    {
      q: 'Was ist eine CPU?',
      options: ['Ein Bildschirm', 'Der Prozessor', 'Ein Lautsprecher', 'Ein Kabel'],
      answer: 1,
    },
    {
      q: 'Wie viele Felder hat ein Schachbrett?',
      options: ['32', '48', '64', '100'],
      answer: 2,
    },
    {
      q: 'In welchem Jahr landeten zum ersten Mal Menschen auf dem Mond?',
      options: ['1959', '1969', '1979', '1989'],
      answer: 1,
    },
    {
      q: 'Wie viele Saiten hat eine übliche Gitarre?',
      options: ['4', '5', '6', '8'],
      answer: 2,
    },
  ],
  vero: [
    {
      q: 'Wie viele Kerzen trägt ein klassischer Adventskranz?',
      options: ['3', '4', '5', '6'],
      answer: 1,
    },
    {
      q: 'Welches Gewürz gehört typisch in Lebkuchen?',
      options: ['Basilikum', 'Zimt', 'Dill', 'Koriandergrün'],
      answer: 1,
    },
    {
      q: 'Wie viele Tage hat der Dezember?',
      options: ['28', '30', '31', '32'],
      answer: 2,
    },
    {
      q: 'Was ist ein Christstollen?',
      options: ['Ein Gebäck', 'Ein Lied', 'Ein Baumschmuck', 'Ein Tanz'],
      answer: 0,
    },
    {
      q: 'Wann ist Heiligabend?',
      options: ['6. Dezember', '24. Dezember', '25. Dezember', '31. Dezember'],
      answer: 1,
    },
  ],
  papa: [
    {
      q: 'Wie viele Minuten dauert eine Halbzeit im Fußball?',
      options: ['30', '40', '45', '60'],
      answer: 2,
    },
    {
      q: 'Wie viele Sekunden hat eine Stunde?',
      options: ['600', '1800', '3600', '6000'],
      answer: 2,
    },
    {
      q: 'Was ist ein Espresso?',
      options: ['Ein Tee', 'Ein kurzer Kaffee', 'Eine Suppe', 'Ein Brot'],
      answer: 1,
    },
    {
      q: 'Welches Metall ist bei Raumtemperatur flüssig?',
      options: ['Eisen', 'Gold', 'Quecksilber', 'Kupfer'],
      answer: 2,
    },
    {
      q: 'Wie viele Monde hat die Erde?',
      options: ['Keinen', 'Einen', 'Zwei', 'Vier'],
      answer: 1,
    },
  ],
  taco: [
    {
      q: 'Was klappert an Tacos Leine?',
      options: ['Ein Löffel', 'Die Leine', 'Ein Wecker', 'Ein Buch'],
      answer: 1,
    },
    {
      q: 'Womit kaut ein Hund am liebsten?',
      options: ['Mit einer Socke als Besteck', 'Mit einem Knochen', 'Mit einer Gabel', 'Mit einem Keksblech'],
      answer: 1,
    },
    {
      q: 'Was ist ein Gassi?',
      options: ['Ein Nickerchen', 'Eine Runde an der frischen Luft', 'Ein Mittagessen', 'Ein Bad'],
      answer: 1,
    },
    {
      q: 'Wie viele Pfoten hat Taco?',
      options: ['Zwei', 'Drei', 'Vier', 'Sechs'],
      answer: 2,
    },
    {
      q: 'Was kommt nach einem langen Gassi?',
      options: ['Noch eine Rechnung', 'Ein Leckerli', 'Hausaufgaben', 'Staubsaugen'],
      answer: 1,
    },
  ],
}

export function QuizGame({ person = 'ronja' }: { person?: PersonId }) {
  const QUESTIONS = BANKS[person]
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState(false)

  const current = QUESTIONS[index]

  function choose(optionIndex: number) {
    if (picked !== null || done) return
    setPicked(optionIndex)
    if (optionIndex === current.answer) setScore((s) => s + 1)

    window.setTimeout(() => {
      if (index + 1 >= QUESTIONS.length) {
        setDone(true)
      } else {
        setIndex((i) => i + 1)
        setPicked(null)
      }
    }, 850)
  }

  function reset() {
    setIndex(0)
    setScore(0)
    setPicked(null)
    setDone(false)
  }

  if (done) {
    return (
      <div className="game-shell">
        <div className="game-stage" style={{ padding: '2rem 1rem', textAlign: 'center' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Quiz fertig!</h3>
          <p className="game-score">
            {score} von {QUESTIONS.length} richtig
          </p>
          <button type="button" className="btn btn--primary" onClick={reset}>
            Nochmal spielen
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">
          Frage {index + 1}/{QUESTIONS.length}
        </span>
        <span className="game-score">Punkte: {score}</span>
      </div>
      <div className="quiz">
        <p className="quiz__question">{current.q}</p>
        <div className="quiz__options">
          {current.options.map((option, i) => {
            let cls = 'quiz__option'
            if (picked !== null) {
              if (i === current.answer) cls += ' quiz__option--correct'
              else if (i === picked) cls += ' quiz__option--wrong'
            }
            return (
              <button key={option} type="button" className={cls} onClick={() => choose(i)}>
                {option}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
