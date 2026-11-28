import { DOORS, type DoorContent } from './doors'
import { BRUNO_DOORS, PAPA_DOORS, TACO_DOORS, VERO_DOORS } from './familyDoors'
import type { PersonId } from './people'

export function getDoors(person: PersonId): DoorContent[] {
  switch (person) {
    case 'ronja':
      return DOORS
    case 'bruno':
      return BRUNO_DOORS
    case 'vero':
      return VERO_DOORS
    case 'papa':
      return PAPA_DOORS
    case 'taco':
      return TACO_DOORS
  }
}

export function getDoor(person: PersonId, day: number): DoorContent | undefined {
  return getDoors(person).find((door) => door.day === day)
}
