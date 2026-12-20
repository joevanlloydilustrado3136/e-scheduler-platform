import { getFaculty, type FacultyMember } from './facultyDirectory'
import type { PublishedScheduleEntry } from './publishedSchedule'

function normalizeName(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
}

/** Resolve the logged-in account to the faculty roster by the person's name. */
export function findFacultyRecord(name: string): FacultyMember | undefined {
  const wanted = normalizeName(name)

  if (!wanted) return undefined

  return getFaculty().find(
    (member) => normalizeName(member.name) === wanted,
  )
}

export function isFacultyLinked(
  name: string,
  entries: PublishedScheduleEntry[] = [],
): boolean {
  if (findFacultyRecord(name)) return true

  const wanted = normalizeName(name)

  return (
    !!wanted &&
    entries.some(
      (entry) => normalizeName(entry.instructor) === wanted,
    )
  )
}

/** Match by canonical roster ID first, then published instructor name for older IDs. */
export function getFacultyPublishedEntries<
  T extends PublishedScheduleEntry,
>(name: string, entries: T[]): T[] {
  const faculty = findFacultyRecord(name)
  const wanted = normalizeName(name)

  return entries.filter(
    (entry) =>
      (faculty && entry.instructorId === faculty.id) ||
      (!!wanted && normalizeName(entry.instructor) === wanted),
  )
}