import { useEffect, useRef } from 'react'

function greenKeyAlpha(r: number, g: number, b: number) {
  const maxRB = Math.max(r, b)
  const greenDom = g - maxRB
  if (g > 80 && greenDom > 40) return 1 - Math.min(1, (greenDom - 40) / 50)
  if (g > 100 && greenDom > 22 && g > r * 1.15 && g > b * 1.15) {
    return 1 - Math.min(1, (greenDom - 22) / 45) * 0.85
  }
  return 1
}

type Pass = {
  baseY: number
  amp: number
  wave: number
  duration: number
  far: number
  near: number
}

function planPass(): Pass {
  const phone = window.innerWidth < 720
  return {
    baseY: phone ? 72 + Math.random() * 36 : 28 + Math.random() * 84,
    amp: phone ? 12 + Math.random() * 10 : 22 + Math.random() * 18,
    wave: Math.random() * Math.PI * 2,
    duration: 15000 + Math.random() * 4000,
    far: phone ? 0.9 : 0.74 + Math.random() * 0.06,
    near: phone ? 1.05 : 1.05 + Math.random() * 0.1,
  }
}

export function SleighPass() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const sleighRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const sleigh = sleighRef.current
    if (!video || !canvas || !sleigh) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    let running = true
    let raf = 0
    let mode: 'wait' | 'fly' = 'wait'
    let since = performance.now()
    let waitFor = 2200 + Math.random() * 1800
    let pass = planPass()

    const place = (now: number) => {
      if (mode === 'wait') {
        if (now - since < waitFor) {
          sleigh.style.visibility = 'hidden'
          return false
        }
        mode = 'fly'
        since = now
        pass = planPass()
      }
      const p = (now - since) / pass.duration
      if (p >= 1) {
        mode = 'wait'
        since = now
        waitFor = 15000 + Math.random() * 15000
        sleigh.style.visibility = 'hidden'
        return false
      }
      const width = sleigh.offsetWidth
      const travel = window.innerWidth + width + 64
      const x = -width - 32 + p * travel
      const y = pass.baseY + Math.sin(p * Math.PI * 2 + pass.wave) * pass.amp
      const depth = pass.far + (pass.near - pass.far) * Math.sin(p * Math.PI)
      const tilt = Math.cos(p * Math.PI * 2 + pass.wave) * 2
      sleigh.style.visibility = 'visible'
      sleigh.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${depth}) rotate(${tilt}deg)`
      return true
    }

    const draw = (now: number) => {
      if (!running) return
      const flying = place(now)
      if (flying && video.readyState >= 2 && video.videoWidth > 0) {
        const w = video.videoWidth
        const h = video.videoHeight
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w
          canvas.height = h
        }
        ctx.drawImage(video, 0, 0, w, h)
        const frame = ctx.getImageData(0, 0, w, h)
        const data = frame.data
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = greenKeyAlpha(r, g, b)
          data[i + 3] = Math.round(255 * a)
          if (a > 0.05 && a < 0.92 && g > r && g > b) {
            data[i + 1] = Math.min(g, Math.round(Math.max(r, b) * 1.05))
          }
        }
        ctx.putImageData(frame, 0, 0)
      }
      raf = requestAnimationFrame(draw)
    }

    const kick = () => {
      video.muted = true
      video.defaultMuted = true
      video.playsInline = true
      void video.play().catch(() => undefined)
    }
    video.addEventListener('loadeddata', kick)
    video.addEventListener('canplay', kick)
    window.addEventListener('pointerdown', kick)
    if (video.readyState >= 2) kick()
    raf = requestAnimationFrame(draw)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      video.removeEventListener('loadeddata', kick)
      video.removeEventListener('canplay', kick)
      window.removeEventListener('pointerdown', kick)
      video.pause()
    }
  }, [])

  return (
    <div className="sleigh-layer" aria-hidden="true">
      <video
        ref={videoRef}
        className="sleigh-layer__source"
        src={`${import.meta.env.BASE_URL}media/sleigh-run.mp4`}
        muted
        autoPlay
        playsInline
        loop
        preload="auto"
      />
      <div className="night__flight">
        <div className="night__sleigh" ref={sleighRef}>
          <canvas ref={canvasRef} className="night__sleigh-canvas" />
        </div>
      </div>
    </div>
  )
}
