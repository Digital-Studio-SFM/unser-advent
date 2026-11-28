const SEASON_YEAR = 2026

/** Aktuelles Datum. Lokal lässt sich der Tag per ?date=YYYY-MM-DD vorziehen. */
export function getToday(): Date {
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('date')
    if (param) {
      const parsed = parseISODate(param)
      if (parsed) return parsed
    }
  }
  return startOfLocalDay(new Date())
}

export function parseISODate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return startOfLocalDay(date)
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

/** Türchen T ist offen ab T. Dezember der Advents-Saison (oder danach). */
export function isDoorUnlocked(day: number, today: Date = getToday()): boolean {
  const unlock = new Date(SEASON_YEAR, 11, day)
  return today.getTime() >= unlock.getTime()
}

export function formatUnlockHint(day: number): string {
  return `Erst am ${day}.12.`
}

export function getSeasonYear(): number {
  return SEASON_YEAR
}

export function formatTodayLabel(today: Date): string {
  return today.toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}
