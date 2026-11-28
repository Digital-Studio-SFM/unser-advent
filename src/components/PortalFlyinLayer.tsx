import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import type { PersonId } from '../data/people'
import { getFlyinForDay } from '../data/portalFlyins'

export type PortalFlyinHandle = {
  setProgress: (visible: number, diving: number) => void
}

interface PortalFlyinLayerProps {
  day: number
  person: PersonId
}

/**
 * Day-specific greenscreen 3D clip, keyed and composited above the Stargate.
 */
export const PortalFlyinLayer = forwardRef<PortalFlyinHandle, PortalFlyinLayerProps>(
  function PortalFlyinLayer({ day, person }, ref) {
    const wrapRef = useRef<HTMLDivElement | null>(null)
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const rafRef = useRef(0)
    const flyin = getFlyinForDay(day, person)
    const src = `${import.meta.env.BASE_URL}media/flyins/${flyin.file}?v=1`

    useImperativeHandle(ref, () => ({
      setProgress(visible: number, diving: number) {
        const el = wrapRef.current
        if (!el) return
        const show = Math.max(0, Math.min(1, visible * (1 - diving * 1.35)))
        const rise = (1 - show) * 48
        el.style.opacity = String(show)
        el.style.transform = `translate(-50%, calc(-54% + ${rise}px)) scale(${0.82 + show * 0.18})`
        el.style.visibility = show > 0.02 ? 'visible' : 'hidden'

        const video = videoRef.current
        if (!video) return
        if (show > 0.05 && diving < 0.45) {
          if (video.paused) void video.play().catch(() => undefined)
        } else if (diving >= 0.45 && !video.paused) {
          video.pause()
        }
      },
    }))

    useEffect(() => {
      const video = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas) return
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return

      let running = true
      const startFrame = document.createElement('canvas')
      const startCtx = startFrame.getContext('2d')
      let startReady = false
      const fadeSeconds = 0.45

      const greenKeyAlpha = (r: number, g: number, b: number) => {
        const maxRB = Math.max(r, b)
        const greenDom = g - maxRB
        if (g > 80 && greenDom > 40) {
          return 1 - Math.min(1, (greenDom - 40) / 50)
        }
        if (g > 100 && greenDom > 22 && g > r * 1.15 && g > b * 1.15) {
          return 1 - Math.min(1, (greenDom - 22) / 45) * 0.85
        }
        return 1
      }

      const keyInto = (target: CanvasRenderingContext2D, w: number, h: number) => {
        const frame = target.getImageData(0, 0, w, h)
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
        target.putImageData(frame, 0, 0)
      }

      const draw = () => {
        if (!running) return
        if (video.readyState >= 2 && video.videoWidth > 0 && startCtx) {
          const w = video.videoWidth
          const h = video.videoHeight
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w
            canvas.height = h
          }
          ctx.clearRect(0, 0, w, h)
          ctx.drawImage(video, 0, 0)
          keyInto(ctx, w, h)

          const duration = video.duration
          const time = video.currentTime
          if (!startReady && time > 0.08 && time < 0.35) {
            startFrame.width = w
            startFrame.height = h
            startCtx.clearRect(0, 0, w, h)
            startCtx.drawImage(canvas, 0, 0)
            startReady = true
          }

          if (startReady && Number.isFinite(duration) && duration > fadeSeconds) {
            const remain = duration - time
            if (remain < fadeSeconds && remain > 0.02) {
              const blend = 1 - remain / fadeSeconds
              ctx.save()
              ctx.globalAlpha = blend
              ctx.drawImage(startFrame, 0, 0)
              ctx.restore()
            } else if (remain <= 0.02 && !video.paused) {
              video.currentTime = 0.08
            }
          }
        }
        rafRef.current = requestAnimationFrame(draw)
      }

      const onReady = () => {
        video.currentTime = 0
        void video.play().catch(() => undefined)
        cancelAnimationFrame(rafRef.current)
        rafRef.current = requestAnimationFrame(draw)
      }

      video.pause()
      video.load()
      video.addEventListener('loadeddata', onReady)
      if (video.readyState >= 2) onReady()

      return () => {
        running = false
        video.removeEventListener('loadeddata', onReady)
        cancelAnimationFrame(rafRef.current)
        video.pause()
      }
    }, [src])

    return (
      <div ref={wrapRef} className="portal-robot" aria-hidden="true">
        <video
          ref={videoRef}
          className="portal-robot__source"
          src={src}
          muted
          playsInline
          preload="auto"
        />
        <canvas ref={canvasRef} className="portal-robot__canvas" />
      </div>
    )
  },
)
