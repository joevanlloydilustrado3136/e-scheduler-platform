import type { Day } from './types'

/** Scheduling rules and formatting helpers only. Academic records live in src/data. */
export const MWF: Day[] = ['Mon', 'Wed', 'Fri']
export const TTH: Day[] = ['Tue', 'Thu']
export const MIN_BREAK = 60
export const TRAVEL_BUFFER = 15
export const TODAY = new Date('2026-11-10T08:42:00')
export const DAY_START = 8 * 60
export const DAY_END = 20 * 60

export const fmtTime = (minutes: number) => {
  const hh = Math.floor(minutes / 60)
  const mm = minutes % 60
  const ap = hh >= 12 ? 'PM' : 'AM'
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  return `${h12}:${String(mm).padStart(2, '0')} ${ap}`
}

export const fmtRange = (start: number, end: number) =>
  `${fmtTime(start)}–${fmtTime(end)}`

export const fmt24 = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export const dayPattern = (days: Day[]) =>
  days.join() === MWF.join() ? 'MWF' : days.join() === TTH.join() ? 'TTh' : days.join('/')