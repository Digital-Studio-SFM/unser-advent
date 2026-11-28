import type { PersonId } from './people'

/** Deterministic per-day look for the Stargate background (not the greenscreen fly-in). */

export interface PortalTheme {
  bg: number
  primary: number
  secondary: number
  accent: number
  swirlSpeed: number
  swirlArms: number
  ringScale: number
  gemCount: number
  spin: number
  particleHue: number
  particleSat: number
  bloom: number
}

function mulberry32(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hsl(h: number, s: number, l: number): number {
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h * 12) % 12
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
  }
  const r = Math.round(f(0) * 255)
  const g = Math.round(f(8) * 255)
  const b = Math.round(f(4) * 255)
  return (r << 16) | (g << 8) | b
}

const PERSON_SEED: Record<PersonId, number> = {
  ronja: 17,
  bruno: 91,
  vero: 43,
  papa: 67,
  taco: 29,
}

const PERSON_HUE: Record<PersonId, number> = {
  ronja: 0.08,
  bruno: 0.56,
  vero: 0.94,
  papa: 0.11,
  taco: 0.03,
}

export function themeForDay(day: number, person: PersonId = 'ronja'): PortalTheme {
  const rnd = mulberry32(day * 9973 + PERSON_SEED[person])
  const palette = [
    PERSON_HUE[person],
    (PERSON_HUE[person] + 0.18) % 1,
    (PERSON_HUE[person] + 0.42) % 1,
  ] as [number, number, number]
  const jitter = () => (rnd() - 0.5) * 0.04
  return {
    bg: hsl(PERSON_HUE[person], 0.42, 0.05 + rnd() * 0.02),
    primary: hsl(palette[0] + jitter(), 0.75, 0.62),
    secondary: hsl(palette[1] + jitter(), 0.7, 0.62),
    accent: hsl(palette[2] + jitter(), 0.8, 0.58),
    swirlSpeed: 1.2 + rnd() * 2.2,
    swirlArms: 2 + Math.floor(rnd() * 6),
    ringScale: 0.92 + rnd() * 0.18,
    gemCount: 6 + Math.floor(rnd() * 10),
    spin: 0.15 + rnd() * 0.55,
    particleHue: palette[0],
    particleSat: 0.55 + rnd() * 0.4,
    bloom: 0.06 + rnd() * 0.12,
  }
}
