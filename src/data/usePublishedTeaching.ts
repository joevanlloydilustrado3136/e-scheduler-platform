import { useEffect, useMemo, useState } from 'react'
import { ALL_DAYS, type TeachEntry } from './facultySchedule'
import {
  getPublishedSchedule,
  subscribeToPublishedSchedule,
  type PublishedScheduleEntry,
} from './publishedSchedule'
import { toMinutes } from './studentSchedule'

// Faculty account id -> instructor id in the Chairperson's timetable.
// Keep this in ONE place so the Dashboard and My Teaching Schedule always agree.
export const FACULTY_INSTRUCTOR_IDS: Record<string, string> = {
  u3: 'i03', // Maria B. Clara (DIT)
  u7: 'i06', // Carlos M. Villanueva (DABM)
  u9: 'i06', // Angelica R. Tan (DHM)
}

function toTeachEntry(entry: PublishedScheduleEntry): TeachEntry | null {
  if (entry.day === 'Sat') return null
  return {
    id: entry.id,
    day: entry.day,
    start: entry.start,
    end: entry.end,
    code: entry.code,
    title: entry.title,
    block: entry.block,
    room: entry.room,
  }
}

/** The signed-in faculty member's classes from the Chairperson's PUBLISHED schedule only. */
export function usePublishedTeaching(userId: string | undefined, department: string) {
  const instructorId = userId ? FACULTY_INSTRUCTOR_IDS[userId] : undefined

  const read = () => {
    const published = getPublishedSchedule(department)
    return {
      all: published?.entries ?? [],
      version: published?.version ?? null,
      publishedAt: published?.publishedAt ?? null,
    }
  }

  const [state, setState] = useState(read)

  useEffect(() => {
    const refresh = () => setState(read())
    refresh()
    return subscribeToPublishedSchedule(refresh, department)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [department])

  const entries = useMemo(() => {
    if (!instructorId) return []
    return state.all
      .filter((entry) => entry.instructorId === instructorId)
      .map(toTeachEntry)
      .filter((entry): entry is TeachEntry => entry !== null)
      .sort(
        (a, b) =>
          ALL_DAYS.indexOf(a.day) - ALL_DAYS.indexOf(b.day) ||
          toMinutes(a.start) - toMinutes(b.start),
      )
  }, [state.all, instructorId])

  return { entries, version: state.version, publishedAt: state.publishedAt, instructorId }
}