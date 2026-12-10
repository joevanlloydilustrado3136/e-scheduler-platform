import { DEMO, toMinutes, type Day } from './studentSchedule'

export interface TeachEntry {
  id: string
  day: Day
  start: string
  end: string
  code: string
  title: string
  block: string
  room: string
}

export const MAX_PREPS = 4 // maximum daily preparations (different subjects per day)
export const MIN_GAP = 60 // required minutes between consecutive assignments

const titles: Record<string, string> = {
  'CC 201': 'Data Structures',
  'CC 202': 'Database Systems',
  'IT 203': 'Web Development',
  'CS 204': 'Algorithms',
  'IT 205': 'Information Management',
  'CS 301': 'Software Engineering',
}

const mk = (
  id: string,
  day: Day,
  start: string,
  end: string,
  code: string,
  block: string,
  room: string,
): TeachEntry => ({ id, day, start, end, code, title: titles[code], block, room })

export const teachEntries: TeachEntry[] = [
  mk('t1', 'Mon', '08:00', '09:00', 'CC 201', 'BSCS 2A', 'CL 1'),
  mk('t2', 'Mon', '10:00', '11:00', 'CC 202', 'BSCS 2A', 'CL 2'),
  mk('t3', 'Mon', '13:00', '14:00', 'IT 203', 'BSIT 2A', 'CL 3'),
  mk('t4', 'Tue', '08:00', '09:00', 'CC 201', 'BSCS 2A', 'CL 1'),
  mk('t5', 'Tue', '10:00', '11:00', 'CC 201', 'BSCS 2B', 'CL 1'),
  mk('t6', 'Tue', '13:00', '14:00', 'CC 202', 'BSCS 2B', 'CL 2'),
  mk('t7', 'Wed', '08:00', '09:00', 'CC 201', 'BSCS 2A', 'CL 1'),
  mk('t8', 'Wed', '10:00', '11:00', 'CC 202', 'BSCS 2A', 'CL 2'),
  mk('t9', 'Wed', '13:00', '14:00', 'CS 204', 'BSCS 2A', 'R 203'),
  mk('t10', 'Wed', '15:00', '16:00', 'CS 301', 'BSCS 3A', 'R 204'),
  mk('t11', 'Thu', '08:00', '09:00', 'IT 203', 'BSIT 2B', 'CL 3'),
  mk('t12', 'Thu', '10:00', '11:00', 'IT 205', 'BSIT 2A', 'CL 2'),
  mk('t13', 'Fri', '08:00', '09:00', 'CS 204', 'BSCS 2B', 'R 203'),
  mk('t14', 'Fri', '10:00', '11:00', 'CS 301', 'BSCS 3B', 'R 204'),
]

// Draft v2 shared by the Chairperson (Tuesday only), with one interval that is too short
export const draftTuesday: TeachEntry[] = [
  mk('d1', 'Tue', '08:00', '09:00', 'CC 201', 'BSCS 2A', 'CL 1'),
  mk('d2', 'Tue', '09:30', '10:30', 'CC 201', 'BSCS 2B', 'CL 1'),
  mk('d3', 'Tue', '13:00', '14:00', 'CC 202', 'BSCS 2B', 'CL 2'),
]

export const ALL_DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export const byStart = (a: TeachEntry, b: TeachEntry) => toMinutes(a.start) - toMinutes(b.start)

export const dayEntries = (day: Day, list: TeachEntry[] = teachEntries) =>
  list.filter((x) => x.day === day).sort(byStart)

export const prepsOn = (day: Day) => new Set(dayEntries(day).map((x) => x.code)).size

export const hoursOf = (list: TeachEntry[]) =>
  list.reduce((sum, x) => sum + (toMinutes(x.end) - toMinutes(x.start)) / 60, 0)

export interface Gap {
  from: TeachEntry
  to: TeachEntry
  minutes: number
  ok: boolean
}

export function gapsOf(list: TeachEntry[]): Gap[] {
  const sorted = [...list].sort(byStart)
  return sorted.slice(1).map((to, i) => {
    const from = sorted[i]
    const minutes = toMinutes(to.start) - toMinutes(from.end)
    return { from, to, minutes, ok: minutes >= MIN_GAP }
  })
}

export function intervalSummary() {
  const all = ALL_DAYS.flatMap((d) => gapsOf(dayEntries(d)))
  return { total: all.length, met: all.filter((g) => g.ok).length }
}

export const nextTeaching = () => dayEntries(DEMO.day).find((x) => toMinutes(x.start) > DEMO.minutes)

export function gapText(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} hr ${m} min` : `${h} hr`
}

export const hhmm = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`