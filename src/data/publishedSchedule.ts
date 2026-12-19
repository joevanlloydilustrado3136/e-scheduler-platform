import type { Day, Section } from '../chairperson/types'

export interface PublishedScheduleEntry {
  id: string
  department: 'DIT' | 'DABM' | 'DHM'
  day: Day
  start: string
  end: string
  code: string
  title: string
  block: string
  room: string
  instructorId: string | null
  instructor: string
  units: number
}

export interface PublishedSchedule {
  department: 'DIT' | 'DABM' | 'DHM'
  version: number
  publishedAt: string
  academicYear: string
  semester: string
  entries: PublishedScheduleEntry[]
}

const KEY = 'escheduler:v1:published-schedules'

export const PUBLISHED_SCHEDULE_EVENT =
  'escheduler:published-schedule-updated'

function readAll(): Record<string, PublishedSchedule> {
  try {
    const raw = localStorage.getItem(KEY)

    return raw
      ? (JSON.parse(raw) as Record<string, PublishedSchedule>)
      : {}
  } catch {
    return {}
  }
}

export function getPublishedSchedule(
  department: string,
): PublishedSchedule | null {
  return readAll()[department] ?? null
}

export function publishSchedule(
  department: 'DIT' | 'DABM' | 'DHM',
  version: number,
  sections: Section[],
  instructors: { id: string; name: string }[],
  rooms: { id: string; name: string }[],
): PublishedSchedule {
  const snapshot: PublishedSchedule = {
    department,
    version,
    publishedAt: new Date().toISOString(),
    academicYear: '2026–2027',
    semester: '1st Semester',

    entries: sections.flatMap((section) =>
      section.days.map((day) => ({
        id: `${section.id}-${day}`,
        department,
        day,

        start: `${String(
          Math.floor(section.start / 60),
        ).padStart(2, '0')}:${String(
          section.start % 60,
        ).padStart(2, '0')}`,

        end: `${String(
          Math.floor(section.end / 60),
        ).padStart(2, '0')}:${String(
          section.end % 60,
        ).padStart(2, '0')}`,

        code: section.code,
        title: section.title,
        block: section.block,

        room:
          rooms.find((room) => room.id === section.roomId)?.name ??
          section.roomId,

        instructorId: section.instructorId,

        instructor:
          instructors.find(
            (item) => item.id === section.instructorId,
          )?.name ?? 'Unassigned',

        units: section.units,
      })),
    ),
  }

  const all = readAll()

  all[department] = snapshot

  localStorage.setItem(KEY, JSON.stringify(all))

  // Notify components in the current browser tab.
  window.dispatchEvent(
    new CustomEvent(PUBLISHED_SCHEDULE_EVENT, {
      detail: { department },
    }),
  )

  return snapshot
}

export function subscribeToPublishedSchedule(
  callback: () => void,
  department?: string,
) {
  const handlePublished = (event: Event) => {
    const detail = (
      event as CustomEvent<{ department?: string }>
    ).detail

    if (
      !department ||
      !detail?.department ||
      detail.department === department
    ) {
      callback()
    }
  }

  // Handles changes from another browser tab.
  const handleStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) {
      callback()
    }
  }

  window.addEventListener(
    PUBLISHED_SCHEDULE_EVENT,
    handlePublished,
  )

  window.addEventListener('storage', handleStorage)

  return () => {
    window.removeEventListener(
      PUBLISHED_SCHEDULE_EVENT,
      handlePublished,
    )

    window.removeEventListener(
      'storage',
      handleStorage,
    )
  }
}