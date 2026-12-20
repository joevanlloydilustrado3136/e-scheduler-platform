import {
  getFaculty,
  seedFaculty,
  type Department,
  type FacultyMember,
} from './facultyDirectory'

import { seedRooms } from './rooms'
import { seedSections, type ClassSection } from './sections'
import {
  formatTime,
  toMinutes,
  type Day,
} from './studentSchedule'

export interface SchedEntry {
  id: string
  sectionId: string
  code: string
  title: string
  facultyId: string
  roomId: string
  day: Day
  start: string
  end: string
}

export const DAY_LIST: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export const START_TIMES = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
]

export const MIN_BREAK = 60
export const MAX_PREPS_PER_DAY = 4
export const MAX_LOAD_HOURS = 24
export const MIN_LOAD_HOURS = 6

const sectionMap = new Map(
  seedSections.map((s) => [s.id, s]),
)

const roomMap = new Map(
  seedRooms.map((r) => [r.id, r]),
)

export const sectionById = (id: string) =>
  sectionMap.get(id)

export const sectionName = (id: string) =>
  sectionMap.get(id)?.section ?? id

export const facultyName = (id: string) =>
  getFaculty().find((f) => f.id === id)?.name ??
  seedFaculty.find((f) => f.id === id)?.name ??
  id

export const roomName = (id: string) =>
  roomMap.get(id)?.name ?? id

// Only active non-chair faculty members can teach.
export const teachingFaculty = (
  dept: Department,
  roster: FacultyMember[] = getFaculty(),
): FacultyMember[] =>
  roster.filter(
    (f) =>
      f.department === dept &&
      f.status === 'Active' &&
      f.role !== 'Chairperson',
  )

export function addMinutes(time: string, minutes: number) {
  const total = toMinutes(time) + minutes

  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(
    total % 60,
  ).padStart(2, '0')}`
}

function rotate<T>(list: T[], by: number): T[] {
  const n = list.length

  return n === 0
    ? []
    : list.map((_, i) => list[(i + by) % n])
}

type Slot = Pick<SchedEntry, 'day' | 'start' | 'end'>

const overlap = (a: Slot, b: Slot) =>
  a.day === b.day &&
  toMinutes(a.start) < toMinutes(b.end) &&
  toMinutes(b.start) < toMinutes(a.end)

// ---------------- CURRICULUM ----------------

const subjectTitles: Record<string, string[]> = {
  BSIT: [
    'Web Systems',
    'Database Management',
    'Networking',
    'Systems Analysis',
  ],
  BSCS: [
    'Algorithms',
    'Software Engineering',
    'Operating Systems',
    'Data Structures',
  ],
  BSBA: [
    'Principles of Management',
    'Marketing',
    'Business Law',
    'Financial Accounting',
  ],
  BSHM: [
    'Food Service',
    'Culinary Arts',
    'Tourism Management',
    'Events Management',
  ],
}

const subjectPrefix: Record<string, string> = {
  BSIT: 'IT',
  BSCS: 'CS',
  BSBA: 'BA',
  BSHM: 'HM',
}

export function subjectsOf(section: ClassSection) {
  const prog = section.section.trim().split(/\s+/)[0]
  const year = parseInt(section.yearLevel, 10)
  const prefix = subjectPrefix[prog]

  if (!prefix || !Number.isFinite(year) || year <= 0) {
    return []
  }

  return (subjectTitles[prog] ?? []).map((title, i) => ({
    code: `${prefix} ${year}0${i + 1}`,
    title,
  }))
}

// ---------------- GENERATOR ----------------

function instructorFree(
  all: SchedEntry[],
  facultyId: string,
  code: string,
  slot: Slot,
) {
  const sameDay = all.filter(
    (e) => e.facultyId === facultyId && e.day === slot.day,
  )

  for (const o of sameDay) {
    const before = toMinutes(slot.start) - toMinutes(o.end)
    const after = toMinutes(o.start) - toMinutes(slot.end)

    // Enforce the minimum one-hour interval.
    if (before < MIN_BREAK && after < MIN_BREAK) {
      return false
    }
  }

  const preparations = new Set([
    ...sameDay.map((e) => e.code),
    code,
  ])

  return preparations.size <= MAX_PREPS_PER_DAY
}

export function generateSchedule(
  sections: ClassSection[],
  existing: SchedEntry[],
  idPrefix: string,
  roster: FacultyMember[] = getFaculty(),
) {
  const all: SchedEntry[] = [...existing]
  const added: SchedEntry[] = []
  const unplaced: string[] = []

  sections.forEach((section, si) => {
    const teachers = teachingFaculty(section.department, roster)

    const rooms = seedRooms.filter(
      (r) =>
        r.status === 'Available' &&
        r.capacity >= section.students,
    )

    const subjects = subjectsOf(section)

    if (subjects.length === 0) {
      unplaced.push(
        `${sectionName(section.id)}: No curriculum subjects found.`,
      )
      return
    }

    subjects.forEach((subject, idx) => {
      for (let meeting = 0; meeting < 2; meeting++) {
        let placed = false

        const days = rotate(
          DAY_LIST,
          (si + idx * 2 + meeting * 2) % DAY_LIST.length,
        )

        const starts = rotate(
          START_TIMES.slice(0, 8),
          (si + idx) % 8,
        )

        search: for (const day of days) {
          // Each subject must meet on separate days.
          if (
            all.some(
              (e) =>
                e.sectionId === section.id &&
                e.code === subject.code &&
                e.day === day,
            )
          ) {
            continue
          }

          for (const start of starts) {
            const slot: Slot = {
              day,
              start,
              end: addMinutes(start, 60),
            }

            // Prevent section schedule overlaps.
            if (
              all.some(
                (e) =>
                  e.sectionId === section.id &&
                  overlap(e, slot),
              )
            ) {
              continue
            }

            for (const teacher of rotate(
              teachers,
              (si + idx) % Math.max(teachers.length, 1),
            )) {
              if (
                !instructorFree(
                  all,
                  teacher.id,
                  subject.code,
                  slot,
                )
              ) {
                continue
              }

              for (const room of rotate(
                rooms,
                (si * 3 + idx) % Math.max(rooms.length, 1),
              )) {
                // Prevent room double-booking.
                if (
                  all.some(
                    (e) =>
                      e.roomId === room.id &&
                      overlap(e, slot),
                  )
                ) {
                  continue
                }

                const entry: SchedEntry = {
                  id: `${idPrefix}-${added.length + 1}`,
                  sectionId: section.id,
                  code: subject.code,
                  title: subject.title,
                  facultyId: teacher.id,
                  roomId: room.id,
                  ...slot,
                }

                all.push(entry)
                added.push(entry)
                placed = true

                break search
              }
            }
          }
        }

        if (!placed) {
          unplaced.push(
            `${sectionName(section.id)} · ${subject.code} ${subject.title} (meeting ${meeting + 1})`,
          )
        }
      }
    })
  })

  return { entries: added, unplaced }
}

// ---------------- INITIAL SCHEDULE ----------------

function seedAll(): SchedEntry[] {
  let all: SchedEntry[] = []

  const departments: Department[] = [
    'DIT',
    'DABM',
    'DHM',
  ]

  for (const dept of departments) {
    const result = generateSchedule(
      seedSections.filter((s) => s.department === dept),
      all,
      `e${dept}`,
      seedFaculty, // keep the seeded timetable deterministic
    )

    all = [...all, ...result.entries]
  }

  return all
}

export const seedSchedule = seedAll()

// ---------------- CONFLICT DETECTION ----------------

export type Severity = 'hard' | 'warning'

export interface Conflict {
  id: string
  kind: string
  severity: Severity
  entryIds: string[]
  message: string
}

export function detectConflicts(
  entries: SchedEntry[],
): Conflict[] {
  const out: Conflict[] = []

  const label = (e: SchedEntry) =>
    `${e.code} (${sectionName(e.sectionId)})`

  const when = (e: SchedEntry) =>
    `${e.day} ${formatTime(e.start)}–${formatTime(e.end)}`

  const add = (
    kind: string,
    severity: Severity,
    ids: string[],
    message: string,
  ) => {
    out.push({
      id: `${kind}:${ids.join('+')}`,
      kind,
      severity,
      entryIds: ids,
      message,
    })
  }

  const byStart = (a: SchedEntry, b: SchedEntry) =>
    toMinutes(a.start) - toMinutes(b.start)

  // Overlaps on the same day.
  for (const day of DAY_LIST) {
    const list = entries
      .filter((e) => e.day === day)
      .sort(byStart)

    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]
        const b = list[j]

        if (toMinutes(b.start) >= toMinutes(a.end)) {
          break
        }

        if (a.facultyId === b.facultyId) {
          add(
            'Instructor overlap',
            'hard',
            [a.id, b.id],
            `${facultyName(a.facultyId)} is assigned to ${label(a)} and ${label(b)} at the same time (${when(a)}).`,
          )
        }

        if (a.roomId === b.roomId) {
          add(
            'Room double-booking',
            'hard',
            [a.id, b.id],
            `Room ${roomName(a.roomId)} is booked for ${label(a)} and ${label(b)} at the same time (${when(a)}).`,
          )
        }

        if (a.sectionId === b.sectionId) {
          add(
            'Section overlap',
            'hard',
            [a.id, b.id],
            `Section ${sectionName(a.sectionId)} has ${label(a)} and ${label(b)} at the same time (${when(a)}).`,
          )
        }
      }
    }
  }

  // Instructor intervals and daily preparations.
  const byFacultyDay = new Map<string, SchedEntry[]>()

  for (const e of entries) {
    const key = `${e.facultyId}|${e.day}`

    byFacultyDay.set(key, [
      ...(byFacultyDay.get(key) ?? []),
      e,
    ])
  }

  for (const list of byFacultyDay.values()) {
    const sorted = [...list].sort(byStart)

    sorted.slice(1).forEach((b, i) => {
      const a = sorted[i]
      const gap = toMinutes(b.start) - toMinutes(a.end)

      if (gap >= 0 && gap < MIN_BREAK) {
        add(
          'Insufficient interval',
          'warning',
          [a.id, b.id],
          `${facultyName(a.facultyId)} has only ${gap} min between ${label(a)} and ${label(b)} on ${a.day} (1 hour required).`,
        )
      }
    })

    const codes = new Set(sorted.map((e) => e.code))

    if (codes.size > MAX_PREPS_PER_DAY) {
      add(
        'Too many preparations',
        'warning',
        sorted.map((e) => e.id),
        `${facultyName(sorted[0].facultyId)} has ${codes.size} different subjects on ${sorted[0].day} (maximum ${MAX_PREPS_PER_DAY}).`,
      )
    }
  }

  // Room availability and capacity.
  for (const e of entries) {
    const room = roomMap.get(e.roomId)
    const section = sectionMap.get(e.sectionId)

    if (room && room.status !== 'Available') {
      add(
        'Room unavailable',
        'hard',
        [e.id],
        `${label(e)} is scheduled in ${room.name}, which is under maintenance.`,
      )
    }

    if (room && section && section.students > room.capacity) {
      add(
        'Room capacity',
        'warning',
        [e.id],
        `${sectionName(section.id)} has ${section.students} students but ${room.name} seats ${room.capacity}.`,
      )
    }
  }

  return out
}

// ---------------- DEPARTMENT CONFLICTS ----------------

export function conflictsForDept(
  conflicts: Conflict[],
  entries: SchedEntry[],
  sectionIds: Set<string>,
) {
  const mine = new Set(
    entries
      .filter((e) => sectionIds.has(e.sectionId))
      .map((e) => e.id),
  )

  return conflicts.filter((c) =>
    c.entryIds.some((id) => mine.has(id)),
  )
}

// ---------------- FACULTY WORKLOAD ----------------

export function loadOf(
  entries: SchedEntry[],
  facultyId: string,
) {
  const classes = entries.filter(
    (e) => e.facultyId === facultyId,
  )

  const hours = classes.reduce(
    (sum, e) =>
      sum + (toMinutes(e.end) - toMinutes(e.start)) / 60,
    0,
  )

  const subjects = new Set(
    classes.map((e) => e.code),
  ).size

  const perDay = DAY_LIST.map(
    (d) =>
      new Set(
        classes
          .filter((e) => e.day === d)
          .map((e) => e.code),
      ).size,
  )

  return {
    classes,
    hours,
    subjects,
    maxPreps: Math.max(0, ...perDay),
  }
}