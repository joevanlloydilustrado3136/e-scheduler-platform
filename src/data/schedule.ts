
import { seedFaculty, type Department, type FacultyMember } from './facultyDirectory'
import { seedRooms } from './rooms'
import { seedSections, type ClassSection } from './sections'
import { formatTime, toMinutes, type Day } from './studentSchedule'
import {
  getProspectusCourses,
  type ProspectusCourse,
  type ProspectusSemester,
} from './prospectus'

export type MeetingType = 'Lecture' | 'Laboratory'
export type ProspectusSubjectType =
  | 'Lecture'
  | 'Laboratory'
  | 'Lecture + Laboratory'

export interface SchedEntry {
  id: string
  sectionId: string
  courseId: string
  code: string
  title: string
  units: number
  meetingType: MeetingType
  semester: ProspectusSemester
  facultyId: string
  roomId: string
  day: Day
  start: string
  end: string
}

export const DAY_LIST: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export const START_TIMES = Array.from({ length: 25 }, (_, i) => {
  const total = 7 * 60 + i * 30

  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(
    total % 60,
  ).padStart(2, '0')}`
}).filter((time) => {
  const [hour, minute] = time.split(':').map(Number)

  return hour < 19 || (hour === 19 && minute === 0)
})

export const MIN_BREAK = 60
export const MAX_PREPS_PER_DAY = 4
export const MAX_LOAD_HOURS = 24
export const MIN_LOAD_HOURS = 6
export const HOURS_PER_UNIT = 1.67

export const weeklyHours = (units: number) =>
  Math.round(units * HOURS_PER_UNIT)

const sectionMap = new Map(seedSections.map((s) => [s.id, s]))
const facultyMap = new Map(seedFaculty.map((f) => [f.id, f]))
const roomMap = new Map(seedRooms.map((r) => [r.id, r]))

export const sectionById = (id: string) => sectionMap.get(id)
export const sectionName = (id: string) => sectionMap.get(id)?.section ?? id
export const facultyName = (id: string) => facultyMap.get(id)?.name ?? id
export const roomName = (id: string) => roomMap.get(id)?.name ?? id

export const teachingFaculty = (dept: Department): FacultyMember[] =>
  seedFaculty.filter(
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
  return list.length
    ? list.map((_, i) => list[(i + by) % list.length])
    : []
}

type Slot = Pick<SchedEntry, 'day' | 'start' | 'end'>

const overlap = (a: Slot, b: Slot) =>
  a.day === b.day &&
  toMinutes(a.start) < toMinutes(b.end) &&
  toMinutes(b.start) < toMinutes(a.end)

function coursesForSection(
  section: ClassSection,
  semester: ProspectusSemester,
): ProspectusCourse[] {
  const year = Number.parseInt(String(section.yearLevel), 10)

  if (year < 1 || year > 4) return []

  return getProspectusCourses().filter(
    (course) =>
      course.department === section.department &&
      course.yearLevel === year &&
      course.semester === semester,
  )
}

function durationsForCourse(
  course: ProspectusCourse,
): { meetingType: MeetingType; minutes: number }[] {
  const total = weeklyHours(course.units)
  const type = course.subjectType ?? 'Lecture'

  if (type === 'Lecture') {
    const first = total / 2

    return [
      { meetingType: 'Lecture', minutes: first * 60 },
      { meetingType: 'Lecture', minutes: (total - first) * 60 },
    ]
  }

  if (type === 'Laboratory') {
    const labHours = Math.min(3, Math.max(1, total - 1))

    return [
      { meetingType: 'Laboratory', minutes: labHours * 60 },
      { meetingType: 'Lecture', minutes: (total - labHours) * 60 },
    ]
  }

  const lecture = course.lectureHours ?? Math.ceil(total / 2)
  const lab = course.laboratoryHours ?? total - lecture

  if (
    lecture <= 0 ||
    lab <= 0 ||
    lecture + lab !== total
  ) {
    return []
  }

  return [
    { meetingType: 'Lecture', minutes: lecture * 60 },
    { meetingType: 'Laboratory', minutes: lab * 60 },
  ]
}

function instructorFree(
  all: SchedEntry[],
  facultyId: string,
  code: string,
  slot: Slot,
) {
  const sameDay = all.filter(
    (entry) =>
      entry.facultyId === facultyId &&
      entry.day === slot.day,
  )

  for (const other of sameDay) {
    const before = toMinutes(slot.start) - toMinutes(other.end)
    const after = toMinutes(other.start) - toMinutes(slot.end)

    if (before < MIN_BREAK && after < MIN_BREAK) return false
  }

  return new Set([
    ...sameDay.map((entry) => entry.code),
    code,
  ]).size <= MAX_PREPS_PER_DAY
}

export function generateSchedule(
  sections: ClassSection[],
  existing: SchedEntry[],
  idPrefix: string,
  semester: ProspectusSemester = '1st Semester',
) {
  const all = [...existing]
  const added: SchedEntry[] = []
  const unplaced: string[] = []

  sections.forEach((section, si) => {
    const teachers = teachingFaculty(section.department)
    const courses = coursesForSection(section, semester)

    if (!courses.length) {
      unplaced.push(
        `${sectionName(section.id)}: No Prospectus courses found for ${semester}.`,
      )
      return
    }

    if (!teachers.length) {
      unplaced.push(
        `${sectionName(section.id)}: No active teaching faculty available.`,
      )
      return
    }

    courses.forEach((course, ci) => {
      const meetings = durationsForCourse(course)

      if (
        meetings.length !== 2 ||
        meetings.some(
          (meeting) =>
            meeting.minutes <= 0 ||
            meeting.minutes % 30 !== 0,
        )
      ) {
        unplaced.push(
          `${sectionName(section.id)} · ${course.courseCode}: Invalid meeting-hour configuration. Check Prospectus hours.`,
        )
        return
      }

      meetings.forEach((meeting, mi) => {
        let placed = false

        const days = rotate(
          DAY_LIST,
          (si + ci * 2 + mi * 2) % DAY_LIST.length,
        )

        const starts = rotate(
          START_TIMES.filter(
            (time) =>
              toMinutes(time) + meeting.minutes <= 19 * 60,
          ),
          (si + ci + mi) % START_TIMES.length,
        )

        const rooms = seedRooms.filter(
          (room) =>
            room.status === 'Available' &&
            room.department === section.department &&
            room.type === meeting.meetingType &&
            room.capacity >= section.students,
        )

        if (!rooms.length) {
          unplaced.push(
            `${sectionName(section.id)} · ${course.courseCode}: No available ${meeting.meetingType.toLowerCase()} room with sufficient capacity.`,
          )
          return
        }

        search: for (const day of days) {
          // Ensure the two weekly meetings for one subject
          // are scheduled on separate days.
          if (
            all.some(
              (entry) =>
                entry.sectionId === section.id &&
                entry.courseId === course.id &&
                entry.day === day,
            )
          ) {
            continue
          }

          for (const start of starts) {
            const slot: Slot = {
              day,
              start,
              end: addMinutes(start, meeting.minutes),
            }

            // Prevent overlapping classes for the same section.
            if (
              all.some(
                (entry) =>
                  entry.sectionId === section.id &&
                  overlap(entry, slot),
              )
            ) {
              continue
            }

            for (const teacher of rotate(
              teachers,
              (si + ci) % teachers.length,
            )) {
              if (!instructorFree(all, teacher.id, course.courseCode, slot)) {
                continue
              }

              for (const room of rotate(
                rooms,
                (si * 3 + ci) % rooms.length,
              )) {
                // Prevent room double-booking.
                if (
                  all.some(
                    (entry) =>
                      entry.roomId === room.id &&
                      overlap(entry, slot),
                  )
                ) {
                  continue
                }

                const entry: SchedEntry = {
                  id: `${idPrefix}-${added.length + 1}`,
                  sectionId: section.id,
                  courseId: course.id,
                  code: course.courseCode,
                  title: course.courseTitle,
                  units: course.units,
                  meetingType: meeting.meetingType,
                  semester,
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
            `${sectionName(section.id)} · ${course.courseCode} ${course.courseTitle} (${meeting.meetingType}, meeting ${mi + 1})`,
          )
        }
      })
    })
  })

  return { entries: added, unplaced }
}

function seedAll(): SchedEntry[] {
  let all: SchedEntry[] = []

  const departments: Department[] = ['DIT', 'DABM', 'DHM']

  for (const department of departments) {
    const result = generateSchedule(
      seedSections.filter((s) => s.department === department),
      all,
      `e${department}`,
      '1st Semester',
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
