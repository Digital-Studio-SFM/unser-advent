import { useEffect, useRef, useState } from 'react'

type Alien = { x: number; y: number; alive: boolean }
type Bullet = { x: number; y: number }

export function InvadersGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [status, setStatus] = useState<'ready' | 'play' | 'win' | 'lose'>('ready')
  const playerX = useRef(180)
  const bullets = useRef<Bullet[]>([])
  const aliens = useRef<Alien[]>([])
  const dir = useRef(1)
  const moveKeys = useRef({ left: false, right: false })
  const shootCooldown = useRef(0)
  const scoreRef = useRef(0)

  function resetAliens() {
    const list: Alien[] = []
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 7; c++) {
        list.push({ x: 30 + c * 42, y: 30 + r * 32, alive: true })
      }
    }
    aliens.current = list
  }

  function start() {
    playerX.current = 180
    bullets.current = []
    resetAliens()
    dir.current = 1
    scoreRef.current = 0
    setScore(0)
    setStatus('play')
  }

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') moveKeys.current.left = true
      if (e.key === 'ArrowRight' || e.key === 'd') moveKeys.current.right = true
      if (e.key === ' ' || e.key === 'ArrowUp') shoot()
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') moveKeys.current.left = false
      if (e.key === 'ArrowRight' || e.key === 'd') moveKeys.current.right = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  })

  function shoot() {
    if (status !== 'play' || shootCooldown.current > 0) return
    bullets.current.push({ x: playerX.current, y: 250 })
    shootCooldown.current = 0.28
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()
    let alienTimer = 0

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (status === 'play') {
        if (moveKeys.current.left) playerX.current = Math.max(20, playerX.current - 180 * dt)
        if (moveKeys.current.right) playerX.current = Math.min(340, playerX.current + 180 * dt)
        shootCooldown.current = Math.max(0, shootCooldown.current - dt)

        bullets.current = bullets.current
          .map((b) => ({ ...b, y: b.y - 320 * dt }))
          .filter((b) => b.y > 0)

        alienTimer += dt
        if (alienTimer > 0.45) {
          alienTimer = 0
          const living = aliens.current.filter((a) => a.alive)
          let hitEdge = false
          for (const a of living) {
            if (a.x + dir.current * 12 < 16 || a.x + dir.current * 12 > 344) hitEdge = true
          }
          if (hitEdge) {
            dir.current *= -1
            for (const a of living) a.y += 16
          } else {
            for (const a of living) a.x += dir.current * 12
          }
          if (living.some((a) => a.y > 230)) setStatus('lose')
        }

        for (const b of bullets.current) {
          for (const a of aliens.current) {
            if (!a.alive) continue
            if (Math.abs(b.x - a.x) < 16 && Math.abs(b.y - a.y) < 14) {
              a.alive = false
              b.y = -10
              scoreRef.current += 1
              setScore(scoreRef.current)
            }
          }
        }
        if (aliens.current.every((a) => !a.alive)) setStatus('win')
      }

      ctx.fillStyle = '#071018'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      for (const a of aliens.current) {
        if (!a.alive) continue
        ctx.fillStyle = '#7ec8e3'
        ctx.fillRect(a.x - 14, a.y - 10, 28, 20)
      }
      for (const b of bullets.current) {
        ctx.fillStyle = '#e8b84a'
        ctx.fillRect(b.x - 2, b.y - 8, 4, 12)
      }
      ctx.fillStyle = '#c4456a'
      ctx.beginPath()
      ctx.moveTo(playerX.current, 265)
      ctx.lineTo(playerX.current - 16, 285)
      ctx.lineTo(playerX.current + 16, 285)
      ctx.closePath()
      ctx.fill()

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [status])

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Abgeschossen: {score}</span>
        <button type="button" className="btn btn--ghost" onClick={start}>
          Start
        </button>
      </div>
      <div className="game-stage">
        <canvas ref={canvasRef} width={360} height={300} />
        {status === 'ready' && (
          <div className="game-overlay">
            <h3>Weltraum-Abwehr</h3>
            <button type="button" className="btn btn--primary" onClick={start}>
              Los
            </button>
          </div>
        )}
        {status === 'win' && (
          <div className="game-overlay">
            <h3>Planet gerettet!</h3>
            <button type="button" className="btn btn--primary" onClick={start}>
              Nochmal
            </button>
          </div>
        )}
        {status === 'lose' && (
          <div className="game-overlay">
            <h3>Zu nah gekommen…</h3>
            <button type="button" className="btn btn--primary" onClick={start}>
              Nochmal
            </button>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
        <button type="button" className="btn btn--ghost" onPointerDown={() => (moveKeys.current.left = true)} onPointerUp={() => (moveKeys.current.left = false)} onPointerLeave={() => (moveKeys.current.left = false)}>
          ◀
        </button>
        <button type="button" className="btn btn--primary" onClick={shoot}>
          Schuss
        </button>
        <button type="button" className="btn btn--ghost" onPointerDown={() => (moveKeys.current.right = true)} onPointerUp={() => (moveKeys.current.right = false)} onPointerLeave={() => (moveKeys.current.right = false)}>
          ▶
        </button>
      </div>
    </div>
  )
}
