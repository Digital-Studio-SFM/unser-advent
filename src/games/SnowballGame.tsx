import { useEffect, useRef, useState } from 'react'

type Target = { x: number; y: number; r: number; vx: number; life: number }

export function SnowballGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(30)
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const targetsRef = useRef<Target[]>([])
  const scoreRef = useRef(0)
  const endAtRef = useRef(0)

  function start() {
    scoreRef.current = 0
    setScore(0)
    setTimeLeft(30)
    setFinished(false)
    setPlaying(true)
    endAtRef.current = performance.now() + 30000
    targetsRef.current = []
  }

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - performance.now()) / 1000))
      setTimeLeft(left)
      if (left <= 0) {
        setPlaying(false)
        setFinished(true)
      }
    }, 200)
    return () => window.clearInterval(id)
  }, [playing])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()
    let spawnAcc = 0

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now

      if (playing) {
        spawnAcc += dt
        if (spawnAcc > 0.7) {
          spawnAcc = 0
          targetsRef.current.push({
            x: 40 + Math.random() * (canvas.width - 80),
            y: 40 + Math.random() * (canvas.height - 80),
            r: 18 + Math.random() * 14,
            vx: (Math.random() - 0.5) * 80,
            life: 2.2,
          })
        }
        targetsRef.current = targetsRef.current
          .map((t) => ({
            ...t,
            x: t.x + t.vx * dt,
            life: t.life - dt,
          }))
          .filter((t) => t.life > 0)
      }

      const g = ctx.createLinearGradient(0, 0, 0, canvas.height)
      g.addColorStop(0, '#1a3d4a')
      g.addColorStop(1, '#0d241c')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      for (const t of targetsRef.current) {
        ctx.beginPath()
        ctx.fillStyle = `rgba(238,244,248,${Math.min(1, t.life)})`
        ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#c4456a'
        ctx.beginPath()
        ctx.arc(t.x, t.y, 5, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  function hit(clientX: number, clientY: number) {
    if (!playing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * canvas.width
    const y = ((clientY - rect.top) / rect.height) * canvas.height
    let hitIndex = -1
    targetsRef.current.forEach((t, i) => {
      const dx = t.x - x
      const dy = t.y - y
      if (dx * dx + dy * dy <= t.r * t.r) hitIndex = i
    })
    if (hitIndex >= 0) {
      targetsRef.current.splice(hitIndex, 1)
      scoreRef.current += 1
      setScore(scoreRef.current)
    }
  }

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">
          Treffer: {score} · Zeit: {timeLeft}s
        </span>
        <button type="button" className="btn btn--ghost" onClick={start}>
          Start
        </button>
      </div>
      <div className="game-stage">
        <canvas
          ref={canvasRef}
          width={360}
          height={280}
          onPointerDown={(e) => hit(e.clientX, e.clientY)}
        />
        {finished && (
          <div className="game-overlay">
            <h3>Zeit um!</h3>
            <p>{score} Treffer</p>
            <button type="button" className="btn btn--primary" onClick={start}>
              Nochmal
            </button>
          </div>
        )}
        {!playing && !finished && (
          <div className="game-overlay">
            <h3>Schneeball!</h3>
            <p>Triff die weißen Ziele</p>
            <button type="button" className="btn btn--primary" onClick={start}>
              Los
            </button>
          </div>
        )}
      </div>
      <p className="game-hint">Tippe schnell auf die Schneebälle – 30 Sekunden.</p>
    </div>
  )
}
