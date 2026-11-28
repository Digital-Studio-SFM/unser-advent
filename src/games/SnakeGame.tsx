import { useCallback, useEffect, useRef, useState } from 'react'
import type { PersonId } from '../data/people'

const COLS = 16
const ROWS = 16
type Point = { x: number; y: number }
type Dir = Point

function randomStar(snake: Point[]): Point {
  while (true) {
    const p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p
  }
}

const STEP: Record<PersonId, number> = {
  ronja: 0.16,
  bruno: 0.085,
  vero: 0.21,
  papa: 0.13,
  taco: 0.18,
}

export function SnakeGame({ person = 'ronja' }: { person?: PersonId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [alive, setAlive] = useState(true)
  const [running, setRunning] = useState(false)
  const snakeRef = useRef<Point[]>([
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ])
  const dirRef = useRef<Dir>({ x: 1, y: 0 })
  const nextDirRef = useRef<Dir>({ x: 1, y: 0 })
  const starRef = useRef<Point>(randomStar(snakeRef.current))
  const accRef = useRef(0)
  const stepRef = useRef(STEP[person])
  stepRef.current = STEP[person]

  const reset = useCallback(() => {
    snakeRef.current = [
      { x: 8, y: 8 },
      { x: 7, y: 8 },
      { x: 6, y: 8 },
    ]
    dirRef.current = { x: 1, y: 0 }
    nextDirRef.current = { x: 1, y: 0 }
    starRef.current = randomStar(snakeRef.current)
    setScore(0)
    setAlive(true)
    setRunning(true)
    accRef.current = 0
  }, [])

  const setDir = useCallback((x: number, y: number) => {
    const cur = dirRef.current
    if (cur.x + x === 0 && cur.y + y === 0) return
    nextDirRef.current = { x, y }
    setRunning(true)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') setDir(0, -1)
      if (e.key === 'ArrowDown' || e.key === 's') setDir(0, 1)
      if (e.key === 'ArrowLeft' || e.key === 'a') setDir(-1, 0)
      if (e.key === 'ArrowRight' || e.key === 'd') setDir(1, 0)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setDir])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()

    const loop = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      const cell = canvas.width / COLS

      if (running && alive) {
        accRef.current += dt
        const step = stepRef.current
        while (accRef.current >= step) {
          accRef.current -= step
          dirRef.current = nextDirRef.current
          const head = snakeRef.current[0]
          const next = {
            x: head.x + dirRef.current.x,
            y: head.y + dirRef.current.y,
          }
          if (next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= ROWS) {
            setAlive(false)
            setRunning(false)
            break
          }
          if (snakeRef.current.some((s) => s.x === next.x && s.y === next.y)) {
            setAlive(false)
            setRunning(false)
            break
          }
          snakeRef.current = [next, ...snakeRef.current]
          if (next.x === starRef.current.x && next.y === starRef.current.y) {
            starRef.current = randomStar(snakeRef.current)
            setScore((s) => s + 1)
          } else {
            snakeRef.current.pop()
          }
        }
      }

      ctx.fillStyle = '#0a1a14'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#e8b84a'
      ctx.beginPath()
      ctx.arc(
        starRef.current.x * cell + cell / 2,
        starRef.current.y * cell + cell / 2,
        cell * 0.28,
        0,
        Math.PI * 2,
      )
      ctx.fill()
      snakeRef.current.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#7ec8e3' : '#2f8f5b'
        ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2)
      })

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [alive, running])

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Sterne: {score}</span>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          {alive ? 'Start / Neu' : 'Nochmal'}
        </button>
      </div>
      <div className="game-stage">
        <canvas ref={canvasRef} width={320} height={320} />
        {!alive && (
          <div className="game-overlay">
            <h3>Autsch!</h3>
            <p>{score} Sterne</p>
            <button type="button" className="btn btn--primary" onClick={reset}>
              Nochmal
            </button>
          </div>
        )}
      </div>
      <div className="dpad" aria-label="Steuerung">
        <button type="button" onClick={() => setDir(0, -1)}>
          ▲
        </button>
        <button type="button" onClick={() => setDir(-1, 0)}>
          ◀
        </button>
        <button type="button" disabled aria-hidden="true">
          ·
        </button>
        <button type="button" onClick={() => setDir(1, 0)}>
          ▶
        </button>
        <button type="button" onClick={() => setDir(0, 1)}>
          ▼
        </button>
      </div>
      <p className="game-hint">Pfeiltasten oder Touch-Steuerung. Fang die Sterne!</p>
    </div>
  )
}
