import { getDoors } from '../data/calendars'
import { PEOPLE } from '../data/people'
import { isDoorUnlocked } from '../lib/date'
import { hrefWithPerson } from '../lib/links'
import { getOpenedDoors, getRedeemedVouchers } from '../lib/storage'

interface HomeProps {
  today: Date
  dateLabel: string
  testNote: string | null
}

export function Home({ today, dateLabel, testNote }: HomeProps) {
  return (
    <div className="app">
      <header className="hero">
        <h1 className="hero__brand">Unser Advent</h1>
        <p className="hero__tagline">Fünf Kalender. Eine Familie.</p>
        <span className="hero__date">{dateLabel}</span>
        {testNote && (
          <p className="hero__tagline" style={{ marginTop: '0.5rem', color: 'var(--gold)' }}>
            {testNote}
          </p>
        )}
      </header>

      <div className="family">
        {PEOPLE.map((person) => {
          const doors = getDoors(person.id)
          const opened = getOpenedDoors(person.id)
          const redeemed = getRedeemedVouchers(person.id)
          const vouchers = doors.filter((door) => door.type !== 'game')
          const redeemedDoors = vouchers.filter((door) => redeemed.has(door.day))

          return (
            <a key={person.id} className="family-card" href={hrefWithPerson(person.id)}>
              <span className="family-card__role">{person.role}</span>
              <span className="family-card__name">{person.name}</span>
              <span className="family-card__tag">{person.tagline}</span>
              <span className="family-card__stat">
                {opened.size} von 24 Türchen geöffnet
              </span>
              <span className="family-dots" aria-hidden="true">
                {doors.map((door) => {
                  const state = opened.has(door.day)
                    ? 'open'
                    : isDoorUnlocked(door.day, today)
                      ? 'ready'
                      : 'locked'
                  return <span key={door.day} className={`family-dot family-dot--${state}`} />
                })}
              </span>
              <span className="family-card__stat">
                {redeemedDoors.length} von {vouchers.length} Gutscheinen eingelöst
              </span>
              {redeemedDoors.length > 0 ? (
                <ul className="family-list">
                  {redeemedDoors.map((door) => (
                    <li key={door.day}>
                      {door.day}. {door.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="family-card__empty">Noch kein Gutschein eingelöst</span>
              )}
            </a>
          )
        })}
      </div>
    </div>
  )
}
