export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'

export interface Instructor {
  id: string
  dept: 'DIT' | 'DABM' | 'DHM' | 'ALL'   // ALL = shared (GE / Math)
  name: string
  role: string
  maxUnits: number
}

export interface Room {
  id: string
  name: string
  capacity: number
  type: 'Lecture' | 'Lab'
}

export interface Section {
  id: string
  code: string
  title: string
  block: string        // e.g. "BSIT 2A"
  dept: 'DIT' | 'DABM' | 'DHM'
  year: number
  units: number
  days: Day[]
  start: number        // minutes from midnight
  end: number
  roomId: string
  instructorId: string | null
  students: number
  lab?: boolean        // lab class: must use a Lab room (VR-06)
}

export type ConflictKind = 'room' | 'instructor' | 'section' | 'load' | 'break' | 'travel'

export interface Conflict {
  id: string
  kind: ConflictKind
  severity: 'critical' | 'warning'
  hard: boolean              // hard conflicts block finalization/publication (SRS FR-27, VR-10)
  label: string
  title: string
  detail: string
  fix: string
  sectionIds: string[]       // sections involved (first one is the one that gets changed)
  instructorId?: string
}

export interface Unplaced { id: string; code: string; block: string; reason: string }
export interface AuditEntry { id: string; actor: string; time: string; action: string; oldValue: string; newValue: string }