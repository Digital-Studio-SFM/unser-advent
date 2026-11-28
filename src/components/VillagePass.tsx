import { useEffect, useRef } from 'react'

function screenKeyAlpha(r: number, g: number, b: number) {
  const greenDom = g - Math.max(r, b)
  if (g > 100 && r < 140 && greenDom > 28) {
    return 1 - Math.min(1, (greenDom - 28) / 42)
  }
  return 1
}

export function VillagePass() {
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
    let direction = 1
    let clock = 0.12
    let last = performance.now()
    let seekPending = false
    video.loop = false
    video.pause()

    const onSeeked = () => {
      seekPending = false
    }
    video.addEventListener('seeked', onSeeked)

    const draw = (now: number) => {
      if (!running) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (Number.isFinite(video.duration) && video.duration > 0) {
        const end = Math.max(0.2, video.duration - 0.12)
        clock += direction * dt
        if (clock >= end) {
          clock = end
          direction = -1
        } else if (clock <= 0.12) {
          clock = 0.12
          direction = 1
        }
        if (!seekPending && Math.abs(video.currentTime - clock) > 0.034) {
          seekPending = true
          video.currentTime = clock
        }
      }
      if (video.readyState >= 2 && video.videoWidth > 0) {
        const w = video.videoWidth
        const h = video.videoHeight
        const cropTop = Math.floor(h * 0.32)
        const ch = h - cropTop
        if (canvas.width !== w || canvas.height !== ch) {
          canvas.width = w
          canvas.height = ch
        }
        ctx.drawImage(video, 0, cropTop, w, ch, 0, 0, w, ch)
        const frame = ctx.getImageData(0, 0, w, ch)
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
        ctx.putImageData(frame, 0, 0)
      }
      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      video.removeEventListener('seeked', onSeeked)
      video.pause()
    }
  }, [])

  return (
    <div className="night__land">
      <video
        ref={videoRef}
        className="night__sleigh-source"
        src={`${import.meta.env.BASE_URL}media/village.mp4`}
        muted
        playsInline
        preload="auto"
      />
      <canvas ref={canvasRef} className="night__village-canvas" />
    </div>
  )
}
