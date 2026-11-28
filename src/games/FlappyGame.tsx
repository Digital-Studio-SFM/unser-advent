import { useEffect, useRef, useState } from 'react'

type Pipe = { x: number; gapY: number }

export function FlappyGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState<'ready' | 'play' | 'over'>('ready')
  const birdY = useRef(140)
  const birdV = useRef(0)
  const pipes = useRef<Pipe[]>([])
  const scoreRef = useRef(0)

  function start() {
    birdY.current = 140
    birdV.current = 0
    pipes.current = [
      { x: 280, gapY: 120 },
      { x: 430, gapY: 150 },
    ]
    scoreRef.current = 0
    setScore(0)
    setStatus('play')
  }

  function flap() {
    if (status === 'ready') start()
    if (status === 'play') birdV.current = -220
    if (status === 'over') start()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault()
        flap()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()
    const gap = 90

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (status === 'play') {
        birdV.current += 680 * dt
        birdY.current += birdV.current * dt
        for (const p of pipes.current) p.x -= 120 * dt
        if (pipes.current[0] && pipes.current[0].x < -40) {
          pipes.current.shift()
          pipes.current.push({
            x: pipes.current[pipes.current.length - 1].x + 150,
            gapY: 70 + Math.random() * 120,
          })
        }
        for (const p of pipes.current) {
          if (p.x + 40 < 70 && p.x + 40 > 65) {
            // scoring edge
          }
          if (p.x + 20 < 80 && !((p as Pipe & { counted?: boolean }).counted)) {
            ;(p as Pipe & { counted?: boolean }).counted = true
            scoreRef.current += 1
            setScore(scoreRef.current)
          }
          const inX = 80 > p.x && 80 < p.x + 40
          const inGap = birdY.current > p.gapY && birdY.current < p.gapY + gap
          if (inX && !inGap) setStatus('over')
        }
        if (birdY.current > canvas.height - 16 || birdY.current < 8) setStatus('over')
      }

      const sky = ctx.createLinearGradient(0, 0, 0, canvas.height)
      sky.addColorStop(0, '#1a3d4a')
      sky.addColorStop(1, '#0d241c')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.fillStyle = '#2f8f5b'
      for (const p of pipes.current) {
        ctx.fillRect(p.x, 0, 40, p.gapY)
        ctx.fillRect(p.x, p.gapY + gap, 40, canvas.height - (p.gapY + gap))
      }

      ctx.fillStyle = '#f3d48a'
      ctx.beginPath()
      ctx.arc(80, birdY.current, 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fff'
      ctx.fillText('🪽', 68, birdY.current + 4)

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [status])

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Punkte: {score}</span>
        <button type="button" className="btn btn--ghost" onClick={start}>
          Start
        </button>
      </div>
      <div className="game-stage">
        <canvas
          ref={canvasRef}
          width={320}
          height={280}
          onPointerDown={flap}
        />
        {status === 'ready' && (
          <div className="game-overlay">
            <h3>Flappy Engel</h3>
            <p>Tippen zum Fliegen</p>
            <button type="button" className="btn btn--primary" onClick={start}>
              Los
            </button>
          </div>
        )}
        {status === 'over' && (
          <div className="game-overlay">
            <h3>Autsch!</h3>
            <p>{score} Punkte</p>
            <button type="button" className="btn btn--primary" onClick={start}>
              Nochmal
            </button>
          </div>
        )}
      </div>
      <p className="game-hint">Tippe oder Leertaste – durch die Lücken fliegen.</p>
    </div>
  )
}
