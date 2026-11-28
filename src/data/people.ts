export type PersonId = 'ronja' | 'bruno' | 'vero' | 'papa' | 'taco'

export interface Person {
  id: PersonId
  name: string
  role: string
  tagline: string
  greeting: string
  blurb: string
}

export const PEOPLE: Person[] = [
  {
    id: 'ronja',
    name: 'Ronja',
    role: '10 Jahre',
    tagline: 'Spiele, Süßes und kleine Freischeine',
    greeting: 'Ronjas Advent',
    blurb: '24 Türchen voller Spiele & Überraschungen',
  },
  {
    id: 'bruno',
    name: 'Bruno',
    role: 'wird 17',
    tagline: 'Eigene Regeln, weniger Kinderkram',
    greeting: 'Brunos Advent',
    blurb: '24 Türchen, die sich nach 17 anfühlen',
  },
  {
    id: 'vero',
    name: 'Vero',
    role: 'Mama',
    tagline: 'Ruhe, Wünsche und Abende für dich',
    greeting: 'Veros Advent',
    blurb: '24 Türchen, die sich um dich kümmern',
  },
  {
    id: 'papa',
    name: 'Papa',
    role: 'Papa',
    tagline: 'Kaffee, Sofa und ein freier Abend',
    greeting: 'Papas Advent',
    blurb: '24 Türchen von der Familie für dich',
  },
  {
    id: 'taco',
    name: 'Taco',
    role: 'der Hund',
    tagline: 'Knochen, Leckerlis und Gassi',
    greeting: 'Tacos Advent',
    blurb: '24 Türchen zum Kauen, Schnüffeln und Laufen',
  },
]

export function isPersonId(value: string | null): value is PersonId {
  return PEOPLE.some((person) => person.id === value)
}

export function getPerson(id: PersonId): Person {
  const person = PEOPLE.find((entry) => entry.id === id)
  if (!person) throw new Error(`Unbekannte Person: ${id}`)
  return person
}
