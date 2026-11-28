import { useEffect, useRef, useState } from 'react'

type Slab = { x: number; w: number }

export function StackGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const slabs = useRef<Slab[]>([{ x: 70, w: 120 }])
  const mover = useRef({ x: 20, w: 120, dir: 1 })
  const [height, setHeight] = useState(1)
  const [running, setRunning] = useState(false)
  const [over, setOver] = useState(false)

  function reset() {
    slabs.current = [{ x: 70, w: 120 }]
    mover.current = { x: 20, w: 120, dir: 1 }
    setHeight(1)
    setOver(false)
    setRunning(true)
  }

  function drop() {
    if (!running || over) return
    const prev = slabs.current[slabs.current.length - 1]
    const now = mover.current
    const left = Math.max(prev.x, now.x)
    const right = Math.min(prev.x + prev.w, now.x + now.w)
    const w = right - left
    if (w < 8) {
      setOver(true)
      setRunning(false)
      return
    }
    slabs.current = [...slabs.current, { x: left, w }]
    mover.current = { x: 10, w, dir: 1 }
    setHeight(slabs.current.length)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      if (running && !over) {
        const speed = 90 + slabs.current.length * 18
        mover.current.x += mover.current.dir * speed * dt
        if (mover.current.x < 8) mover.current.dir = 1
        if (mover.current.x + mover.current.w > canvas.width - 8) mover.current.dir = -1
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = '#10182e'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      const base = canvas.height - 28
      slabs.current.forEach((slab, i) => {
        ctx.fillStyle = i === slabs.current.length - 1 ? '#f0c56e' : '#d7e8f7'
        ctx.fillRect(slab.x, base - i * 18, slab.w, 16)
      })
      if (running) {
        ctx.fillStyle = '#e24b6a'
        ctx.fillRect(mover.current.x, base - slabs.current.length * 18, mover.current.w, 16)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, over])

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Höhe: {height}</span>
        <button type="button" className="btn btn--ghost" onClick={reset}>
          {running ? 'Neu' : 'Start'}
        </button>
      </div>
      <button type="button" className="stack-stage" onClick={drop}>
        <canvas ref={canvasRef} width={280} height={220} />
      </button>
      <p className="game-hint">{over ? 'Daneben.' : 'Tippe, wenn der Balken darüber liegt.'}</p>
    </div>
  )
}
