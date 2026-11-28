import { useCallback, useEffect, useRef, useState } from 'react'

const LEVEL = [
  '###############',
  '#.............#',
  '#.###.#.###.#.#',
  '#.............#',
  '#.###.#.#.###.#',
  '#.....#.#.....#',
  '###.#.....#.###',
  '#...#.###.#...#',
  '#.###.....###.#',
  '#.............#',
  '###############',
]

type Point = { x: number; y: number }

function isWall(x: number, y: number) {
  if (y < 0 || y >= LEVEL.length || x < 0 || x >= LEVEL[0].length) return true
  return LEVEL[y][x] === '#'
}

function collectDots(): Point[] {
  const dots: Point[] = []
  for (let y = 0; y < LEVEL.length; y++) {
    for (let x = 0; x < LEVEL[0].length; x++) {
      if (LEVEL[y][x] === '.') dots.push({ x, y })
    }
  }
  return dots
}

export function PacmanGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState<'ready' | 'play' | 'win' | 'lose'>('ready')
  const playerRef = useRef({ x: 1, y: 1, dir: { x: 1, y: 0 }, next: { x: 1, y: 0 } })
  const ghostRef = useRef({ x: 13, y: 9, dir: { x: -1, y: 0 } })
  const dotsRef = useRef(collectDots())
  const accRef = useRef(0)

  const reset = useCallback(() => {
    playerRef.current = { x: 1, y: 1, dir: { x: 1, y: 0 }, next: { x: 1, y: 0 } }
    ghostRef.current = { x: 13, y: 9, dir: { x: -1, y: 0 } }
    dotsRef.current = collectDots()
    setScore(0)
    setStatus('play')
    accRef.current = 0
  }, [])

  const setDir = useCallback((x: number, y: number) => {
    playerRef.current.next = { x, y }
    if (status === 'ready') setStatus('play')
  }, [status])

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
    const cell = Math.floor(canvas.width / LEVEL[0].length)
    let raf = 0
    let last = performance.now()

    const tryMove = (entity: { x: number; y: number; dir: Point }, prefer?: Point) => {
      if (prefer && !isWall(entity.x + prefer.x, entity.y + prefer.y)) {
        entity.dir = prefer
      }
      const nx = entity.x + entity.dir.x
      const ny = entity.y + entity.dir.y
      if (!isWall(nx, ny)) {
        entity.x = nx
        entity.y = ny
      }
    }

    const loop = (now: number) => {
      const dt = (now - last) / 1000
      last = now

      if (status === 'play') {
        accRef.current += dt
        while (accRef.current >= 0.18) {
          accRef.current -= 0.18
          const p = playerRef.current
          tryMove(p, p.next)
          dotsRef.current = dotsRef.current.filter((d) => {
            if (d.x === p.x && d.y === p.y) {
              setScore((s) => s + 1)
              return false
            }
            return true
          })
          if (dotsRef.current.length === 0) {
            setStatus('win')
            break
          }

          const g = ghostRef.current
          const options = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 },
          ].filter((d) => !isWall(g.x + d.x, g.y + d.y))
          if (Math.random() < 0.35 || isWall(g.x + g.dir.x, g.y + g.dir.y)) {
            g.dir = options[Math.floor(Math.random() * options.length)] ?? g.dir
          }
          tryMove(g)
          if (g.x === p.x && g.y === p.y) {
            setStatus('lose')
            break
          }
        }
      }

      ctx.fillStyle = '#050f0c'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      for (let y = 0; y < LEVEL.length; y++) {
        for (let x = 0; x < LEVEL[0].length; x++) {
          if (LEVEL[y][x] === '#') {
            ctx.fillStyle = '#1f4a7a'
            ctx.fillRect(x * cell, y * cell, cell, cell)
          }
        }
      }
      ctx.fillStyle = '#f3d48a'
      for (const d of dotsRef.current) {
        ctx.beginPath()
        ctx.arc(d.x * cell + cell / 2, d.y * cell + cell / 2, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      const p = playerRef.current
      ctx.fillStyle = '#e8b84a'
      ctx.beginPath()
      ctx.arc(p.x * cell + cell / 2, p.y * cell + cell / 2, cell * 0.38, 0, Math.PI * 2)
      ctx.fill()
      const g = ghostRef.current
      ctx.fillStyle = '#c4456a'
      ctx.beginPath()
      ctx.arc(g.x * cell + cell / 2, g.y * cell + cell / 2, cell * 0.38, 0, Math.PI * 2)
      ctx.fill()

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [status])

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Punkte: {score}</span>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          Start
        </button>
      </div>
      <div className="game-stage">
        <canvas ref={canvasRef} width={300} height={220} />
        {status === 'ready' && (
          <div className="game-overlay">
            <h3>Punkte fangen</h3>
            <button type="button" className="btn btn--primary" onClick={reset}>
              Los
            </button>
          </div>
        )}
        {status === 'win' && (
          <div className="game-overlay">
            <h3>Alle Punkte!</h3>
            <button type="button" className="btn btn--primary" onClick={reset}>
              Nochmal
            </button>
          </div>
        )}
        {status === 'lose' && (
          <div className="game-overlay">
            <h3>Geist erwischt!</h3>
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
    </div>
  )
}
