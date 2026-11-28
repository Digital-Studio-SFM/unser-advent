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
    let restarting = false
    const startFrame = document.createElement('canvas')
    const startCtx = startFrame.getContext('2d')
    let startReady = false
    const fadeSeconds = 0.7
    const loopAt = 0.16

    const restart = () => {
      if (restarting) return
      restarting = true
      video.currentTime = loopAt
    }

    const onSeeked = () => {
      restarting = false
      if (video.paused) void video.play().catch(() => undefined)
    }

    const draw = () => {
      if (!running) return
      if (video.readyState >= 2 && video.videoWidth > 0 && startCtx) {
        const w = video.videoWidth
        const h = video.videoHeight
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w
          canvas.height = h
          startReady = false
        }
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(video, 0, 0, w, h)
        const frame = ctx.getImageData(0, 0, w, h)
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

        const duration = video.duration
        const time = video.currentTime
        if (!startReady && time > 0.2 && time < 0.55) {
          startFrame.width = w
          startFrame.height = h
          startCtx.drawImage(canvas, 0, 0)
          startReady = true
        }
        if (startReady && Number.isFinite(duration) && duration > fadeSeconds && !restarting) {
          const remain = duration - time
          if (remain < fadeSeconds && remain > 0.05) {
            ctx.save()
            ctx.globalAlpha = 1 - remain / fadeSeconds
            ctx.drawImage(startFrame, 0, 0)
            ctx.restore()
          } else if (remain <= 0.05) {
            restart()
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }

    const onReady = () => {
      void video.play().catch(() => undefined)
    }
    video.addEventListener('loadeddata', onReady)
    video.addEventListener('seeked', onSeeked)
    video.addEventListener('ended', restart)
    if (video.readyState >= 2) onReady()
    raf = requestAnimationFrame(draw)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      video.removeEventListener('loadeddata', onReady)
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('ended', restart)
      video.pause()
    }
  }, [])

  return (
    <div className="night__land">
      <video
        ref={videoRef}
        className="night__sleigh-source"
        src={`${import.meta.env.BASE_URL}media/village.mp4?v=4`}
        muted
        playsInline
        preload="auto"
      />
      <canvas ref={canvasRef} className="night__village-canvas" />
    </div>
  )
}
