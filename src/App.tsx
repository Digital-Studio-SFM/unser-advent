import { lazy, Suspense, useCallback, useMemo, useState } from 'react'
import { CalendarGrid } from './components/CalendarGrid'
import { DayQuip } from './components/DayQuip'
import { DoorModal } from './components/DoorModal'
import { Home } from './components/Home'
import { NightLand, NightScene } from './components/NightScene'
import { SleighPass } from './components/SleighPass'
import { Snow } from './components/Snow'
import { getDoor, getDoors } from './data/calendars'
import { getPerson, isPersonId, type PersonId } from './data/people'
import { quipFor } from './data/quips'
import { formatTodayLabel, getToday, isDoorUnlocked, parseISODate } from './lib/date'
import { hrefWithPerson } from './lib/links'
import {
  getOpenedDoors,
  getRedeemedVouchers,
  markDoorOpened,
  toggleVoucherRedeemed,
} from './lib/storage'

const PortalCinematic = lazy(() =>
  import('./components/PortalCinematic').then((m) => ({ default: m.PortalCinematic })),
)

type PortalState = {
  day: number
  origin: { x: number; y: number }
} | null

function readPerson(): PersonId | null {
  const value = new URLSearchParams(window.location.search).get('wer')
  return isPersonId(value) ? value : null
}

export default function App() {
  const today = useMemo(() => getToday(), [])
  const dateOverride = useMemo(() => {
    if (typeof window === 'undefined') return null
    return new URLSearchParams(window.location.search).get('date')
  }, [])
  const overrideValid = dateOverride ? Boolean(parseISODate(dateOverride)) : false
  const testNote =
    import.meta.env.DEV && overrideValid ? `Testmodus: Datum ${dateOverride}` : null

  const [personId] = useState<PersonId | null>(() =>
    typeof window === 'undefined' ? null : readPerson(),
  )

  const person = personId ? getPerson(personId) : null

  return (
    <>
      <NightScene />
      <SleighPass />
      <Snow />
      {person ? (
        <CalendarPage
          key={person.id}
          personId={person.id}
          greeting={person.greeting}
          name={person.name}
          blurb={person.blurb}
          today={today}
          testNote={testNote}
        />
      ) : (
        <Home today={today} dateLabel={formatTodayLabel(today)} testNote={testNote} />
      )}
    </>
  )
}

function CalendarPage({
  personId,
  greeting,
  name,
  blurb,
  today,
  testNote,
}: {
  personId: PersonId
  greeting: string
  name: string
  blurb: string
  today: Date
  testNote: string | null
}) {
  const doors = useMemo(() => getDoors(personId), [personId])
  const [opened, setOpened] = useState(() => getOpenedDoors(personId))
  const [redeemed, setRedeemed] = useState(() => getRedeemedVouchers(personId))
  const [activeDay, setActiveDay] = useState<number | null>(null)
  const [portal, setPortal] = useState<PortalState>(null)
  const [blastDay, setBlastDay] = useState<number | null>(null)
  const [quipOpen, setQuipOpen] = useState(true)
  const quip = quipFor(personId, today)
  const closeQuip = useCallback(() => setQuipOpen(false), [])

  const activeDoor = activeDay !== null ? getDoor(personId, activeDay) : undefined

  const openDoor = useCallback(
    (day: number, origin: { x: number; y: number }) => {
      if (!isDoorUnlocked(day, today)) return
      if (portal || activeDay !== null) return
      setOpened(markDoorOpened(personId, day))
      setBlastDay(day)
      window.setTimeout(() => setBlastDay(null), 450)
      setPortal({ day, origin })
    },
    [today, portal, activeDay, personId],
  )

  const onPortalComplete = useCallback(() => {
    setPortal((current) => {
      const day = current?.day ?? null
      if (day !== null) queueMicrotask(() => setActiveDay(day))
      return null
    })
  }, [])

  const closeModal = useCallback(() => setActiveDay(null), [])

  const onToggleRedeem = useCallback(() => {
    if (activeDay === null) return
    setRedeemed(toggleVoucherRedeemed(personId, activeDay))
  }, [activeDay, personId])

  return (
    <>
      <div className="app">
        <header className="hero">
          <a className="hero__back" href={hrefWithPerson(null)}>
            ← Zur Familie
          </a>
          <h1 className="hero__brand">{greeting}</h1>
          <p className="hero__tagline">{blurb}</p>
          <span className="hero__date">{formatTodayLabel(today)}</span>
          {testNote && (
            <p className="hero__tagline" style={{ marginTop: '0.5rem', color: 'var(--gold)' }}>
              {testNote}
            </p>
          )}
        </header>

        <div className="progress" aria-label="Fortschritt">
          <div className="progress__label">{opened.size} von 24 Türchen geöffnet</div>
          <div className="progress__track">
            <div className="progress__fill" style={{ width: `${(opened.size / 24) * 100}%` }} />
          </div>
        </div>

        <CalendarGrid
          doors={doors}
          opened={opened}
          today={today}
          blastDay={blastDay}
          onOpen={openDoor}
        />
        <NightLand />
      </div>

      {portal && (
        <Suspense fallback={<div className="portal-cinematic" aria-hidden="true" />}>
          <PortalCinematic
            day={portal.day}
            person={personId}
            origin={portal.origin}
            onComplete={onPortalComplete}
          />
        </Suspense>
      )}

      {quipOpen && (
        <DayQuip name={name} day={quip.day} text={quip.text} onClose={closeQuip} />
      )}

      {activeDoor && (
        <DoorModal
          door={activeDoor}
          person={personId}
          redeemed={redeemed.has(activeDoor.day)}
          onClose={closeModal}
          onToggleRedeem={onToggleRedeem}
          arriveFromPortal
        />
      )}
    </>
  )
}
