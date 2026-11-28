import { useEffect, useRef, useState } from 'react'

type Phase = 'idle' | 'wait' | 'go' | 'result' | 'fail'

export function ReactionGame() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [message, setMessage] = useState('Tippe auf Start')
  const [best, setBest] = useState<number | null>(null)
  const [last, setLast] = useState<number | null>(null)
  const timerRef = useRef<number | null>(null)
  const goAtRef = useRef(0)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  function start() {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    setPhase('wait')
    setMessage('Warte auf Grün…')
    setLast(null)
    const delay = 1200 + Math.random() * 2800
    timerRef.current = window.setTimeout(() => {
      goAtRef.current = performance.now()
      setPhase('go')
      setMessage('JETZT tippen!')
    }, delay)
  }

  function tap() {
    if (phase === 'wait') {
      if (timerRef.current) window.clearTimeout(timerRef.current)
      setPhase('fail')
      setMessage('Zu früh! Versuch’s nochmal.')
      return
    }
    if (phase === 'go') {
      const ms = Math.round(performance.now() - goAtRef.current)
      setLast(ms)
      setBest((b) => (b === null ? ms : Math.min(b, ms)))
      setPhase('result')
      setMessage(`${ms} ms – stark!`)
      return
    }
    if (phase === 'idle' || phase === 'result' || phase === 'fail') {
      start()
    }
  }

  const arenaClass =
    phase === 'wait'
      ? 'reaction-arena reaction-arena--wait'
      : phase === 'go'
        ? 'reaction-arena reaction-arena--go'
        : 'reaction-arena reaction-arena--idle'

  return (
    <div className="game-shell">
      <div className="game-toolbar">
        <span className="game-score">Beste: {best === null ? '–' : `${best} ms`}</span>
        <button type="button" className="btn btn--ghost" onClick={start}>
          Start
        </button>
      </div>
      <button type="button" className={arenaClass} onClick={tap}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.5rem' }}>{message}</h3>
          {last !== null && phase === 'result' && (
            <p style={{ margin: 0, color: 'var(--gold-soft)' }}>Letzter Versuch: {last} ms</p>
          )}
          {(phase === 'idle' || phase === 'result' || phase === 'fail') && (
            <p style={{ margin: '0.75rem 0 0', opacity: 0.8 }}>Tippen zum Starten</p>
          )}
        </div>
      </button>
      <p className="game-hint">Warte auf Grün – dann so schnell wie möglich tippen.</p>
    </div>
  )
}
