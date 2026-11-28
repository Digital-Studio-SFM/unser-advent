import { useEffect, useRef, useState } from 'react'

type Obstacle = { x: number; w: number; h: number; gift: boolean }

export function RunnerGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState<'ready' | 'play' | 'over'>('ready')
  const y = useRef(0)
  const vy = useRef(0)
  const onGround = useRef(true)
  const obstacles = useRef<Obstacle[]>([])
  const speed = useRef(180)
  const scoreRef = useRef(0)
  const spawnAcc = useRef(0)

  function start() {
    y.current = 0
    vy.current = 0
    onGround.current = true
    obstacles.current = []
    speed.current = 180
    scoreRef.current = 0
    spawnAcc.current = 0
    setScore(0)
    setStatus('play')
  }

  function jump() {
    if (status === 'ready') {
      start()
      return
    }
    if (status === 'over') {
      start()
      return
    }
    if (onGround.current) {
      vy.current = -420
      onGround.current = false
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault()
        jump()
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
    const ground = canvas.height - 40
    const playerX = 70

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (status === 'play') {
        vy.current += 1400 * dt
        y.current += vy.current * dt
        if (y.current >= 0) {
          y.current = 0
          vy.current = 0
          onGround.current = true
        }

        speed.current += 4 * dt
        spawnAcc.current += dt
        if (spawnAcc.current > 1.1) {
          spawnAcc.current = 0
          const gift = Math.random() > 0.45
          obstacles.current.push({
            x: canvas.width + 20,
            w: gift ? 24 : 22,
            h: gift ? 24 : 28 + Math.random() * 20,
            gift,
          })
        }

        for (const o of obstacles.current) o.x -= speed.current * dt
        obstacles.current = obstacles.current.filter((o) => {
          if (o.x + o.w < 0) {
            if (o.gift) {
              // missed gift - no score
            } else {
              scoreRef.current += 1
              setScore(scoreRef.current)
            }
            return false
          }
          return true
        })

        const py = ground + y.current - 28
        for (const o of obstacles.current) {
          const px = playerX
          const collide =
            px + 24 > o.x &&
            px < o.x + o.w &&
            py + 28 > ground - o.h &&
            py < ground
          if (collide) {
            if (o.gift) {
              o.x = -100
              scoreRef.current += 3
              setScore(scoreRef.current)
            } else {
              setStatus('over')
            }
          }
        }
      }

      const g = ctx.createLinearGradient(0, 0, 0, canvas.height)
      g.addColorStop(0, '#1f4a3c')
      g.addColorStop(1, '#0d241c')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#2a5c4a'
      ctx.fillRect(0, ground, canvas.width, canvas.height - ground)

      const py = ground + y.current - 28
      ctx.fillStyle = '#e8b84a'
      ctx.fillRect(playerX, py, 24, 28)
      ctx.fillStyle = '#fff'
      ctx.font = '16px sans-serif'
      ctx.fillText('👧', playerX + 2, py + 20)

      for (const o of obstacles.current) {
        if (o.gift) {
          ctx.font = '22px sans-serif'
          ctx.fillText('🎁', o.x, ground - 4)
        } else {
          ctx.fillStyle = '#7a4a2a'
          ctx.fillRect(o.x, ground - o.h, o.w, o.h)
        }
      }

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
        <canvas ref={canvasRef} width={360} height={220} onPointerDown={jump} />
        {status === 'ready' && (
          <div className="game-overlay">
            <h3>Weihnachts-Runner</h3>
            <p>Spring über Hindernisse, fang Geschenke</p>
            <button type="button" className="btn btn--primary" onClick={start}>
              Los
            </button>
          </div>
        )}
        {status === 'over' && (
          <div className="game-overlay">
            <h3>Ups!</h3>
            <p>{score} Punkte</p>
            <button type="button" className="btn btn--primary" onClick={start}>
              Nochmal
            </button>
          </div>
        )}
      </div>
      <p className="game-hint">Tippen oder Leertaste zum Springen.</p>
    </div>
  )
}
