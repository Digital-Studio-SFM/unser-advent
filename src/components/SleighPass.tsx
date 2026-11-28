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

export function SleighPass() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    let running = true
    let raf = 0

    const draw = () => {
      if (!running) return
      if (video.readyState >= 2 && video.videoWidth > 0) {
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

    const onReady = () => {
      void video.play().catch(() => undefined)
    }
    video.addEventListener('loadeddata', onReady)
    if (video.readyState >= 2) onReady()
    raf = requestAnimationFrame(draw)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      video.removeEventListener('loadeddata', onReady)
      video.pause()
    }
  }, [])

  return (
    <div className="night__flight">
      <div className="night__sleigh">
        <div className="night__sleigh-bob">
          <video
            ref={videoRef}
            className="night__sleigh-source"
            src={`${import.meta.env.BASE_URL}media/sleigh-run.mp4`}
            muted
            playsInline
            loop
            preload="auto"
          />
          <canvas ref={canvasRef} className="night__sleigh-canvas" />
        </div>
      </div>
    </div>
  )
}
