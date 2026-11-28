import type { PersonId } from '../data/people'

export function hrefWithPerson(person: PersonId | null): string {
  const params = new URLSearchParams(window.location.search)
  if (person) params.set('wer', person)
  else params.delete('wer')
  const query = params.toString()
  return query ? `${window.location.pathname}?${query}` : window.location.pathname
}
