import { useEffect, useRef } from 'react'

function screenKeyAlpha(r: number, g: number, b: number) {
  const greenDom = g - Math.max(r, b)
  if (g > 100 && r < 140 && greenDom > 28) {
    return 1 - Math.min(1, (greenDom - 28) / 42)
  }
  return 1
}

function backingSize(cssW: number, cssH: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  let w = Math.max(2, Math.round(cssW * dpr))
  let h = Math.max(2, Math.round(cssH * dpr))
  const maxPixels = 1_400_000
  if (w * h > maxPixels) {
    const scale = Math.sqrt(maxPixels / (w * h))
    w = Math.max(2, Math.round(w * scale))
    h = Math.max(2, Math.round(h * scale))
  }
  return { w, h }
}

export function VillagePass() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const landRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    const canvas = canvasRef.current
    const land = landRef.current
    if (!video || !canvas || !land) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    let running = true
    let raf = 0
    const startFrame = document.createElement('canvas')
    const startCtx = startFrame.getContext('2d')
    let startReady = false
    const fadeSeconds = 0.5

    const resize = () => {
      const rect = land.getBoundingClientRect()
      const next = backingSize(rect.width, rect.height)
      if (canvas.width !== next.w || canvas.height !== next.h) {
        canvas.width = next.w
        canvas.height = next.h
        startReady = false
      }
    }

    const draw = () => {
      if (!running) return
      if (video.readyState >= 2 && video.videoWidth > 0 && startCtx) {
        resize()
        const w = canvas.width
        const h = canvas.height
        const scale = Math.max(w / video.videoWidth, h / video.videoHeight)
        const dw = video.videoWidth * scale
        const dh = video.videoHeight * scale
        const dx = (w - dw) / 2
        const dy = h - dh
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.clearRect(0, 0, w, h)
        ctx.drawImage(video, dx, dy, dw, dh)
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
        if (!startReady && time > 0.12 && time < 0.4) {
          startFrame.width = w
          startFrame.height = h
          startCtx.clearRect(0, 0, w, h)
          startCtx.drawImage(canvas, 0, 0)
          startReady = true
        }
        if (startReady && Number.isFinite(duration) && duration > fadeSeconds) {
          const remain = duration - time
          if (remain < fadeSeconds && remain > 0.03) {
            ctx.save()
            ctx.globalAlpha = 1 - remain / fadeSeconds
            ctx.drawImage(startFrame, 0, 0)
            ctx.restore()
          } else if (remain <= 0.03) {
            video.currentTime = 0.12
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }

    const onReady = () => {
      void video.play().catch(() => undefined)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(land)
    video.addEventListener('loadeddata', onReady)
    if (video.readyState >= 2) onReady()
    raf = requestAnimationFrame(draw)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      observer.disconnect()
      video.removeEventListener('loadeddata', onReady)
      video.pause()
    }
  }, [])

  return (
    <div className="night__land" ref={landRef}>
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
