import type { PersonId } from './people'

/** Greenscreen fly-in clip per Advent door. */
export interface PortalFlyin {
  day: number
  label: string
  /** filename under /media/flyins/ */
  file: string
}

export const PORTAL_FLYINS: PortalFlyin[] = [
  { day: 1, label: 'Glitzerstern', file: 'day-01.mp4' },
  { day: 2, label: 'Geschenk', file: 'day-02.mp4' },
  { day: 3, label: 'Zuckerstange', file: 'day-03.mp4' },
  { day: 4, label: 'Weihnachtskugel', file: 'day-04.mp4' },
  { day: 5, label: 'Kristallstern', file: 'day-05.mp4' },
  { day: 6, label: 'Nikolausstiefel', file: 'day-06.mp4' },
  { day: 7, label: 'Geschenkbox', file: 'day-07.mp4' },
  { day: 8, label: 'Glöckchen', file: 'day-08.mp4' },
  { day: 9, label: 'Schneeflocke', file: 'day-09.mp4' },
  { day: 10, label: 'Lebkuchen', file: 'day-10.mp4' },
  { day: 11, label: 'Sternschnuppe', file: 'day-11.mp4' },
  { day: 12, label: 'Mondsichel', file: 'day-12.mp4' },
  { day: 13, label: 'Engel', file: 'day-13.mp4' },
  { day: 14, label: 'Filmnacht', file: 'day-14.mp4' },
  { day: 15, label: 'Eiskristall', file: 'day-15.mp4' },
  { day: 16, label: 'Schleife', file: 'day-16.mp4' },
  { day: 17, label: 'Rote Kugel', file: 'day-17.mp4' },
  { day: 18, label: 'Plätzchen', file: 'day-18.mp4' },
  { day: 19, label: 'Funkenstern', file: 'day-19.mp4' },
  { day: 20, label: 'Kissenstern', file: 'day-20.mp4' },
  { day: 21, label: 'Tannenbaum', file: 'day-21.mp4' },
  { day: 22, label: 'Goldschlüssel', file: 'day-22.mp4' },
  { day: 23, label: 'Flug-Geschenk', file: 'day-23.mp4' },
  { day: 24, label: 'Schlitten', file: 'day-24.mp4' },
]

/** Which of Ronja's clips each person sees. Same films, own order and own portal color. */
const ORDER: Record<PersonId, number[]> = {
  ronja: PORTAL_FLYINS.map((clip) => clip.day),
  bruno: [12, 11, 5, 15, 19, 22, 9, 24, 16, 4, 23, 17, 8, 21, 7, 2, 1, 6, 3, 10, 13, 14, 18, 20],
  vero: [8, 16, 12, 5, 13, 21, 9, 4, 15, 18, 2, 20, 6, 10, 14, 1, 19, 22, 24, 7, 17, 11, 3, 23],
  papa: [24, 21, 22, 2, 7, 12, 6, 17, 4, 8, 19, 11, 16, 5, 9, 15, 1, 23, 20, 18, 10, 13, 14, 3],
  taco: [6, 2, 10, 7, 22, 18, 3, 20, 14, 4, 24, 8, 16, 21, 9, 1, 11, 15, 5, 17, 13, 23, 19, 12],
}

function catalog(person: PersonId): PortalFlyin[] {
  return ORDER[person].map((sourceDay, index) => {
    const clip = PORTAL_FLYINS[sourceDay - 1]
    return { day: index + 1, label: clip.label, file: clip.file }
  })
}

export function getFlyinForDay(day: number, person: PersonId = 'ronja'): PortalFlyin {
  const clips = catalog(person)
  return clips.find((clip) => clip.day === day) ?? clips[0]
}
