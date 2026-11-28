import type { DoorContent } from '../data/doors'
import { formatUnlockHint, isDoorUnlocked } from '../lib/date'

interface CalendarGridProps {
  doors: DoorContent[]
  opened: Set<number>
  today: Date
  blastDay?: number | null
  onOpen: (day: number, origin: { x: number; y: number }) => void
}

export function CalendarGrid({
  doors,
  opened,
  today,
  blastDay,
  onOpen,
}: CalendarGridProps) {
  return (
    <div className="calendar">
      {doors.map((door) => {
        const unlocked = isDoorUnlocked(door.day, today)
        const isOpened = opened.has(door.day)
        const className = [
          'door',
          !unlocked ? 'door--locked' : '',
          isOpened ? 'door--opened' : '',
          blastDay === door.day ? 'door--blast' : '',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <button
            key={door.day}
            type="button"
            className={className}
            disabled={!unlocked}
            aria-label={
              unlocked
                ? `Türchen ${door.day}${isOpened ? ', geöffnet' : ''}`
                : `Türchen ${door.day}, ${formatUnlockHint(door.day)}`
            }
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              onOpen(door.day, {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              })
            }}
          >
            <span className="door__day">{door.day}</span>
            {isOpened && (
              <span className="door__badge" aria-hidden="true">
                {door.type === 'game' ? '🎮' : door.type === 'finale' ? '🎁' : '🎟️'}
              </span>
            )}
            {!unlocked && (
              <span className="door__lock">{formatUnlockHint(door.day)}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
