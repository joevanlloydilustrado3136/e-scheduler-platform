export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'

export interface ClassEntry {
  id: string
  day: Day
  start: string
  end: string
  code: string
  title: string
  room: string
  building: string
  instructor: string // kept in the data, but never shown to students (SRS FR-38)
}

export const SECTION = 'BSIT 3A'
export const WEEK_LABEL = 'November 9–13, 2026'

export const DAYS: { key: Day; label: string; date: string }[] = [
  { key: 'Mon', label: 'MON', date: '09' },
  { key: 'Tue', label: 'TUE', date: '10' },
  { key: 'Wed', label: 'WED', date: '11' },
  { key: 'Thu', label: 'THU', date: '12' },
  { key: 'Fri', label: 'FRI', date: '13' },
]

// Demo clock so the page looks the same in every demo: Tuesday, 9:30 AM
export const DEMO = { day: 'Tue' as Day, long: 'Tuesday, November 10, 2026', minutes: 9 * 60 + 30 }

export const subjects = [
  { code: 'IT 311', title: 'Web Systems & Technologies', units: 3 },
  { code: 'IT 312', title: 'Database Management Systems', units: 3 },
  { code: 'IT 313', title: 'Networking 2', units: 3 },
  { code: 'IT 314', title: 'Systems Analysis & Design', units: 3 },
  { code: 'IT 315', title: 'Integrative Programming', units: 3 },
  { code: 'GE 107', title: 'Ethics', units: 3 },
  { code: 'PATHFIT 3', title: 'Physical Activity & Fitness', units: 2 },
]

export const totalUnits = subjects.reduce((sum, s) => sum + s.units, 0)

const instructors: Record<string, string> = {
  'IT 311': 'Prof. Maria Santos',
  'IT 312': 'Prof. Carlo Dela Cruz',
  'IT 313': 'Prof. Miguel Ramos',
  'IT 314': 'Prof. Lara Mendoza',
  'IT 315': 'Prof. Jose Bautista',
  'GE 107': 'Prof. Ana Villanueva',
  'PATHFIT 3': 'Prof. Eric Lim',
}

function cls(
  id: string,
  day: Day,
  start: string,
  end: string,
  code: string,
  room: string,
  building: string,
): ClassEntry {
  const title = subjects.find((s) => s.code === code)?.title ?? code
  return { id, day, start, end, code, title, room, building, instructor: instructors[code] ?? '' }
}

export const entries: ClassEntry[] = [
  cls('c1', 'Mon', '08:00', '10:00', 'IT 311', 'CL 1', 'CBIT Building'),
  cls('c2', 'Mon', '13:00', '15:00', 'IT 313', 'CL 3', 'CBIT Building'),
  cls('c3', 'Tue', '08:00', '10:00', 'IT 311', 'CL 1', 'CBIT Building'),
  cls('c4', 'Tue', '10:00', '12:00', 'IT 312', 'DIT-201', 'DIT Building, 2nd Floor'),
  cls('c5', 'Tue', '13:00', '15:00', 'GE 107', 'R 203', 'Academic Building'),
  cls('c6', 'Wed', '08:00', '10:00', 'IT 314', 'R 201', 'CBIT Building'),
  cls('c7', 'Wed', '11:00', '13:00', 'IT 315', 'CL 1', 'CBIT Building'),
  cls('c8', 'Thu', '10:00', '12:00', 'IT 312', 'DIT-201', 'DIT Building, 2nd Floor'),
  cls('c9', 'Thu', '13:00', '15:00', 'GE 107', 'R 203', 'Academic Building'),
  cls('c10', 'Fri', '08:00', '10:00', 'PATHFIT 3', 'Court', 'Sports Complex'),
  cls('c11', 'Fri', '11:00', '13:00', 'IT 314', 'R 201', 'CBIT Building'),
]

export const roomLabel = (e: ClassEntry) => `${e.room} · ${e.building}`

export const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export function formatTime(t: string) {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export const todaysClasses = () =>
  entries.filter((e) => e.day === DEMO.day).sort((a, b) => toMinutes(a.start) - toMinutes(b.start))

export const nextClassToday = () => todaysClasses().find((e) => toMinutes(e.start) > DEMO.minutes)

export type ClassStatus = 'Done' | 'In progress' | 'Up next' | 'Later'

export function classStatus(e: ClassEntry): ClassStatus {
  if (e.day !== DEMO.day) return 'Later'
  if (toMinutes(e.end) <= DEMO.minutes) return 'Done'
  if (toMinutes(e.start) <= DEMO.minutes) return 'In progress'
  return nextClassToday()?.id === e.id ? 'Up next' : 'Later'
}