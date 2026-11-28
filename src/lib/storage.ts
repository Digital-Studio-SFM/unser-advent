import type { PersonId } from '../data/people'

function storageKey(person: PersonId, kind: 'opened' | 'redeemed'): string {
  return `advent-${person}-${kind}-v2`
}

function readNumberSet(key: string): Set<number> {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return new Set()
    return new Set(
      parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 24),
    )
  } catch {
    return new Set()
  }
}

function writeNumberSet(key: string, values: Set<number>): void {
  localStorage.setItem(key, JSON.stringify([...values].sort((a, b) => a - b)))
}

export function getOpenedDoors(person: PersonId): Set<number> {
  return readNumberSet(storageKey(person, 'opened'))
}

export function markDoorOpened(person: PersonId, day: number): Set<number> {
  const opened = getOpenedDoors(person)
  opened.add(day)
  writeNumberSet(storageKey(person, 'opened'), opened)
  return opened
}

export function getRedeemedVouchers(person: PersonId): Set<number> {
  return readNumberSet(storageKey(person, 'redeemed'))
}

export function toggleVoucherRedeemed(person: PersonId, day: number): Set<number> {
  const redeemed = getRedeemedVouchers(person)
  if (redeemed.has(day)) redeemed.delete(day)
  else redeemed.add(day)
  writeNumberSet(storageKey(person, 'redeemed'), redeemed)
  return redeemed
}
