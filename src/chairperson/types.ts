export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'

export interface Instructor {
  id: string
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

/** Everything the scheduling workspace needs for one department (blocks, subjects, faculty, rooms). */
export interface DeptData {
  code: 'DIT' | 'DABM' | 'DHM'
  name: string                              // e.g. "Information Technology"
  defaultBlock: string                      // block shown first in the timetable
  instructors: Instructor[]
  rooms: Room[]
  qualifications: Record<string, string[]>  // instructor id -> subject codes they may teach
  baseUnits: Record<string, number>         // teaching load outside this timetable
  sections: Section[]                       // seed timetable
  partners: { name: string; email: string }[]
  seedLink: { dept: string; email: string; version: string; access: string; expires: string; url: string; sentAt: string }
}
/** A saved copy of the working timetable that can be viewed, restored or deleted. */
export interface DraftVersion {
  id: string
  name: string
  savedAt: string          // ISO timestamp
  draftVersion: number     // draft number that was current when saved
  auto: boolean            // true when the system saved it automatically
  sections: Section[]
  conflicts: number
  unassigned: number
}