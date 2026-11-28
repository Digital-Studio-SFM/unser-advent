import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'

type Brick = { x: number; y: number; alive: boolean; color: string }

const COLORS = ['#c4456a', '#e8b84a', '#7ec8e3', '#2f8f5b']

export function BreakoutGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState<'ready' | 'play' | 'win' | 'lose'>('ready')
  const paddleX = useRef(140)
  const ball = useRef({ x: 180, y: 240, vx: 140, vy: -180 })
  const bricks = useRef<Brick[]>([])
  const keys = useRef({ left: false, right: false })
  const scoreRef = useRef(0)

  function makeBricks() {
    const list: Brick[] = []
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        list.push({
          x: 16 + c * 42,
          y: 30 + r * 22,
          alive: true,
          color: COLORS[r],
        })
      }
    }
    bricks.current = list
  }

  function start() {
    paddleX.current = 140
    ball.current = { x: 180, y: 240, vx: 140, vy: -180 }
    makeBricks()
    scoreRef.current = 0
    setScore(0)
    setStatus('play')
  }

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.current.left = true
      if (e.key === 'ArrowRight' || e.key === 'd') keys.current.right = true
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.current.left = false
      if (e.key === 'ArrowRight' || e.key === 'd') keys.current.right = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const W = canvas.width
      const H = canvas.height

      if (status === 'play') {
        if (keys.current.left) paddleX.current = Math.max(0, paddleX.current - 260 * dt)
        if (keys.current.right) paddleX.current = Math.min(W - 70, paddleX.current + 260 * dt)

        const b = ball.current
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (b.x < 8 || b.x > W - 8) b.vx *= -1
        if (b.y < 8) b.vy *= -1
        if (b.y > H) setStatus('lose')

        if (b.y > 268 && b.y < 280 && b.x > paddleX.current && b.x < paddleX.current + 70) {
          b.vy = -Math.abs(b.vy)
          const offset = (b.x - (paddleX.current + 35)) / 35
          b.vx = offset * 220
        }

        for (const brick of bricks.current) {
          if (!brick.alive) continue
          if (b.x > brick.x && b.x < brick.x + 38 && b.y > brick.y && b.y < brick.y + 16) {
            brick.alive = false
            b.vy *= -1
            scoreRef.current += 1
            setScore(scoreRef.current)
          }
        }
        if (bricks.current.every((br) => !br.alive)) setStatus('win')
      }

      ctx.fillStyle = '#0a1a14'
      ctx.fillRect(0, 0, W, H)
      for (const brick of bricks.current) {
        if (!brick.alive) continue
        ctx.fillStyle = brick.color
        ctx.fillRect(brick.x, brick.y, 38, 16)
      }
      ctx.fillStyle = '#e8b84a'
      ctx.fillRect(paddleX.current, 272, 70, 10)
      ctx.beginPath()
      ctx.fillStyle = '#eef4f8'
      ctx.arc(ball.current.x, ball.current.y, 7, 0, Math.PI * 2)
      ctx.fill()

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [status])

  function onPointer(e: ReactPointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width
    paddleX.current = Math.max(0, Math.min(canvas.width - 70, x - 35))
    if (status === 'ready') start()
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Ziegel: {score}</span>
        <button type="button" className="btn btn--ghost" onClick={start}>
          Start
        </button>
      </div>
      <div className="game-stage">
        <canvas ref={canvasRef} width={360} height={300} onPointerMove={onPointer} onPointerDown={onPointer} />
        {status === 'ready' && (
          <div className="game-overlay">
            <h3>Ziegel knacken</h3>
            <button type="button" className="btn btn--primary" onClick={start}>
              Los
            </button>
          </div>
        )}
        {status === 'win' && (
          <div className="game-overlay">
            <h3>Alles kaputt!</h3>
            <button type="button" className="btn btn--primary" onClick={start}>
              Nochmal
            </button>
          </div>
        )}
        {status === 'lose' && (
          <div className="game-overlay">
            <h3>Ball verloren</h3>
            <button type="button" className="btn btn--primary" onClick={start}>
              Nochmal
            </button>
          </div>
        )}
      </div>
      <p className="game-hint">Paddle mit Finger/Maus oder Pfeiltasten bewegen.</p>
    </div>
  )
}
