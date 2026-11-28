import { useEffect } from 'react'
import type { DoorContent } from '../data/doors'
import type { PersonId } from '../data/people'
import { GameHost } from '../games/GameHost'
import { Voucher } from './Voucher'

interface DoorModalProps {
  door: DoorContent
  person: PersonId
  redeemed: boolean
  onClose: () => void
  onToggleRedeem: () => void
  arriveFromPortal?: boolean
}

export function DoorModal({
  door,
  person,
  redeemed,
  onClose,
  onToggleRedeem,
  arriveFromPortal,
}: DoorModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div
      className={`modal-backdrop${arriveFromPortal ? ' modal-backdrop--arrive' : ''}`}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`modal${arriveFromPortal ? ' modal--arrive' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`door-title-${door.day}`}
      >
        <div className="modal__header">
          <div>
            <p className="modal__eyebrow">Türchen {door.day}</p>
            <h2 id={`door-title-${door.day}`} className="modal__title">
              {door.title}
            </h2>
            <p className="modal__subtitle">{door.subtitle}</p>
          </div>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Schließen">
            ×
          </button>
        </div>

        {door.type === 'game' && door.gameId && (
          <GameHost gameId={door.gameId} person={person} />
        )}
        {door.type === 'voucher' && (
          <Voucher door={door} redeemed={redeemed} onToggleRedeem={onToggleRedeem} />
        )}
        {door.type === 'finale' && (
          <Voucher door={door} redeemed={redeemed} onToggleRedeem={onToggleRedeem} finale />
        )}
      </div>
    </div>
  )
}
