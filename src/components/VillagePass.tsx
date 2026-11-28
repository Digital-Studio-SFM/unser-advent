import { useEffect, useRef } from 'react'

const CHIMNEYS = [
  { x: 0.17, y: 0.47 },
  { x: 0.31, y: 0.51 },
  { x: 0.47, y: 0.5 },
  { x: 0.56, y: 0.5 },
  { x: 0.74, y: 0.5 },
  { x: 0.86, y: 0.53 },
]

function screenKeyAlpha(r: number, g: number, b: number) {
  const greenDom = g - Math.max(r, b)
  if (g > 100 && r < 140 && greenDom > 28) {
    return 1 - Math.min(1, (greenDom - 28) / 42)
  }
  return 1
}

type Puff = {
  chimney: number
  x: number
  y: number
  life: number
  max: number
  speed: number
  size: number
  drift: number
}

export function VillagePass() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let running = true
    let raf = 0
    let keyed: HTMLCanvasElement | null = null
    let puffs: Puff[] = []
    let last = performance.now()

    const spawn = (index: number, age: number): Puff => {
      const chimney = CHIMNEYS[index]
      const w = canvas.width
      const h = canvas.height
      const max = 3.4 + (index % 3) * 0.45
      return {
        chimney: index,
        x: chimney.x * w + ((index * 17) % 7) - 3,
        y: chimney.y * h,
        life: age * max,
        max,
        speed: h * (0.035 + (index % 4) * 0.006),
        size: w * (0.012 + (index % 3) * 0.003),
        drift: ((index % 2) * 2 - 1) * w * 0.004,
      }
    }

    const draw = (now: number) => {
      if (!running) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (keyed) {
        const w = canvas.width
        const h = canvas.height
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(keyed, 0, 0)
        for (const puff of puffs) {
          puff.life += dt
          if (puff.life >= puff.max) {
            const next = spawn(puff.chimney, 0)
            puff.x = next.x
            puff.y = next.y
            puff.life = 0
            puff.max = next.max
            puff.speed = next.speed
            puff.size = next.size
            puff.drift = next.drift
          }
          const t = puff.life / puff.max
          puff.y -= puff.speed * dt
          puff.x += puff.drift * dt
          const alpha = Math.sin(t * Math.PI) * 0.42
          const radius = puff.size * (0.7 + t * 1.3)
          const gradient = ctx.createRadialGradient(puff.x, puff.y, 0, puff.x, puff.y, radius)
          gradient.addColorStop(0, `rgba(244, 246, 248, ${alpha})`)
          gradient.addColorStop(1, 'rgba(244, 246, 248, 0)')
          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.arc(puff.x, puff.y, radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(draw)
    }

    const image = new Image()
    image.onload = () => {
      if (!running) return
      const w = image.naturalWidth
      const h = image.naturalHeight
      canvas.width = w
      canvas.height = h
      const plate = document.createElement('canvas')
      plate.width = w
      plate.height = h
      const plateCtx = plate.getContext('2d')
      if (!plateCtx) return
      plateCtx.drawImage(image, 0, 0)
      const frame = plateCtx.getImageData(0, 0, w, h)
      const data = frame.data
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const a = screenKeyAlpha(r, g, b)
        data[i + 3] = Math.round(255 * a)
        if (a > 0.02 && g > r + 12 && g > b + 12) {
          data[i + 1] = Math.round(Math.max(r, b))
        }
      }
      plateCtx.putImageData(frame, 0, 0)
      keyed = plate
      puffs = CHIMNEYS.flatMap((_, index) => [spawn(index, 0.15), spawn(index, 0.55)])
      raf = requestAnimationFrame(draw)
    }
    image.src = `${import.meta.env.BASE_URL}media/village-still.png?v=1`

    return () => {
      running = false
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="night__land">
      <canvas ref={canvasRef} className="night__village-canvas" />
    </div>
  )
}
