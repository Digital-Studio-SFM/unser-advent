import { useEffect } from 'react'

interface DayQuipProps {
  name: string
  day: number
  text: string
  onClose: () => void
}

export function DayQuip({ name, day, text, onClose }: DayQuipProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="quip-backdrop" role="presentation">
      <div className="quip" role="dialog" aria-modal="true" aria-labelledby="quip-text">
        <button type="button" className="quip__close" onClick={onClose} aria-label="Schließen">
          ×
        </button>
        <p className="quip__who">{name}</p>
        <p className="quip__day">{day}. Dezember</p>
        <p id="quip-text" className="quip__text">
          {text}
        </p>
      </div>
    </div>
  )
}
