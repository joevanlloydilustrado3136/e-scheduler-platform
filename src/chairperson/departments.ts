/**
 * Chairperson scheduling data is projected from the management modules.
 * Prospectus, Faculty & Sections, and Rooms are the authoritative records.
 * The scheduling workspace stores only timetable-specific fields (days/time,
 * instructor assignment and room assignment); it does not maintain a second
 * course, faculty, section, or room catalogue.
 */

import { getFaculty } from '../data/facultyDirectory'
import { getProspectusCourses } from '../data/prospectus'
import { getRooms } from '../data/rooms'
import { getSections } from '../data/sections'
import type { Day, DeptData, Instructor, Section } from './types'

const daySets: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

const deptNames = {
  DIT: 'Information Technology',
  DABM: 'Business Administration',
  DHM: 'Hospitality Management',
} as const

const defaultBlocks = {
  DIT: 'BSIT 1A',
  DABM: 'BSBA 1A',
  DHM: 'BSHM 1A',
} as const

const partner = [
  {
    name: 'Department of Physical Science & Mathematics (CFMS)',
    email: 'andrew.santiago@msunaawan.edu.ph',
  },
]

const isLabCourse = (title: string) =>
  /laboratory|lab\b|programming|culinary|food preparation|food and beverage service|computer networks practical/i.test(
    title,
  )

const yearNumber = (value: string) =>
  Number.parseInt(value, 10) || 1

const makeId = (
  dept: string,
  courseId: string,
  sectionId: string,
) =>
  `${dept}-${courseId}-${sectionId}`.replace(
    /[^a-zA-Z0-9_-]/g,
    '-',
  )

function buildDepartment(
  code: 'DIT' | 'DABM' | 'DHM',
): DeptData {
  const faculty = getFaculty().filter(
    (f) => f.department === code && f.status === 'Active',
  )

  const sections = getSections().filter(
    (s) => s.department === code && s.status === 'Active',
  )

  const courses = getProspectusCourses().filter(
    (c) =>
      c.department === code &&
      c.semester === '1st Semester',
  )

  const rooms = getRooms().filter(
    (r) => r.department === code && r.status === 'Available',
  )

  const instructors: Instructor[] = faculty.map((f) => ({
    id: f.id,
    name: f.name,
    role: f.role,
    maxUnits: /part.?time/i.test(f.appointment)
      ? 12
      : /chairperson/i.test(f.role)
        ? 9
        : 18,
  }))

  // Faculty qualifications are explicitly selected in Faculty & Sections.
  // Do not infer teaching capability from free-text specialization labels.
  const qualifications: Record<string, string[]> =
    Object.fromEntries(
      faculty.map((member) => [
        member.id,
        member.subjectCodes ?? [],
      ]),
    )

  const baseUnits = Object.fromEntries(
    instructors.map((i) => [i.id, 0]),
  )

  const scheduled: Section[] = []

  const blocks = sections.map((s) => ({
    id: s.id,
    name: s.section,
    year: yearNumber(s.yearLevel),
    students: s.students,
  }))

  // Build one schedulable class for each prospectus course
  // offered to each active section in the same year.
  for (const block of blocks) {
    const offered = courses.filter(
      (c) => c.yearLevel === block.year,
    )

    offered.forEach((course, index) => {
      const lab = isLabCourse(course.courseTitle)

      const suitable = rooms.filter(
        (r) =>
          r.capacity >= block.students &&
          (lab
            ? r.type === 'Laboratory'
            : r.type === 'Lecture'),
      )

      const room = suitable[0]

      if (!room) return

      const duration = Math.max(60, course.units * 30)

      const timetableIndex =
        blocks.indexOf(block) * offered.length + index

      const daySet = [
        daySets[Math.floor(timetableIndex / 8) % daySets.length],
      ]

      const slot = timetableIndex % 8
      const start = 8 * 60 + slot * 90

      if (start + duration > 20 * 60) return

      scheduled.push({
        id: makeId(code, course.id, block.id),
        code: course.courseCode,
        title: course.courseTitle,
        block: block.name,
        year: block.year,
        units: course.units,
        days: daySet,
        start,
        end: start + duration,
        roomId: room.id,
        instructorId: null,
        students: block.students,
        lab,
      })
    })
  }

  const firstBlock = blocks[0]?.name ?? defaultBlocks[code]

  return {
    code,
    name: deptNames[code],

    defaultBlock: blocks.some(
      (b) => b.name === defaultBlocks[code],
    )
      ? defaultBlocks[code]
      : firstBlock,

    instructors,

    rooms: rooms.map((r) => ({
      id: r.id,
      name: r.name,
      capacity: r.capacity,
      type: r.type === 'Laboratory' ? 'Lab' : 'Lecture',
    })),

    qualifications,
    baseUnits,
    sections: scheduled,
    partners: partner,

    seedLink: {
      dept: 'Department coordination',
      email: 'coordination@example.edu.ph',
      version: 'Draft',
      access: 'View only',
      expires: 'Not set',
      url: '',
      sentAt: 'Not sent',
    },
  }
}

export function getDepartmentData(code: string): DeptData {
  const safeCode =
    code === 'DABM' || code === 'DHM' ? code : 'DIT'

  return buildDepartment(safeCode)
}

export const DEPARTMENTS: Record<string, DeptData> = {
  DIT: getDepartmentData('DIT'),
  DABM: getDepartmentData('DABM'),
  DHM: getDepartmentData('DHM'),
}