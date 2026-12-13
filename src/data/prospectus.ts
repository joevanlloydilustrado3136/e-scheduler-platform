
export type ProspectusDepartment = 'DIT' | 'DABM' | 'DHM'

export type ProspectusSemester =
  | '1st Semester'
  | '2nd Semester'
  | 'Summer'

export interface ProspectusCourse {
  id: string
  department: ProspectusDepartment
  yearLevel: 1 | 2 | 3 | 4
  semester: ProspectusSemester
  courseCode: string
  courseTitle: string
  units: number
  prerequisites: string
}

export const departmentLabels: Record<ProspectusDepartment, string> = {
  DIT: 'Information Technology',
  DABM: 'Business Administration',
  DHM: 'Hospitality Management',
}

export const PROSPECTUS_STORAGE_KEY = 'cbit-e-scheduler-prospectus'

const PROSPECTUS_UPDATED_EVENT = 'prospectus-courses-updated'

// Initial catalog.
// Add approved curriculum records here when initializing the project.
export const seedProspectusCourses: ProspectusCourse[] = []

// Generate an ID compatible with browsers that do not support randomUUID.
const generateCourseId = (): string => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `course-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

// Retrieve all prospectus courses from localStorage.
export const getProspectusCourses = (): ProspectusCourse[] => {
  if (typeof window === 'undefined') {
    return seedProspectusCourses
  }

  try {
    const stored = localStorage.getItem(PROSPECTUS_STORAGE_KEY)

    if (!stored) {
      return seedProspectusCourses
    }

    const parsed: unknown = JSON.parse(stored)

    if (!Array.isArray(parsed)) {
      return seedProspectusCourses
    }

    return parsed as ProspectusCourse[]
  } catch (error) {
    console.error('Failed to load prospectus courses:', error)
    return seedProspectusCourses
  }
}

// Save all prospectus courses to localStorage.
export const saveProspectusCourses = (
  courses: ProspectusCourse[],
): void => {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(
      PROSPECTUS_STORAGE_KEY,
      JSON.stringify(courses),
    )

    // Notify other components in the same browser tab.
    window.dispatchEvent(
      new Event(PROSPECTUS_UPDATED_EVENT),
    )
  } catch (error) {
    console.error('Failed to save prospectus courses:', error)
    throw error
  }
}

// Retrieve courses belonging to a specific department.
export const getCoursesByDepartment = (
  department: ProspectusDepartment,
): ProspectusCourse[] => {
  return getProspectusCourses().filter(
    (course) => course.department === department,
  )
}

// Retrieve courses based on department, year and semester.
export const getCoursesByCurriculum = (
  department: ProspectusDepartment,
  yearLevel?: 1 | 2 | 3 | 4,
  semester?: ProspectusSemester,
): ProspectusCourse[] => {
  return getProspectusCourses().filter((course) => {
    return (
      course.department === department &&
      (yearLevel === undefined || course.yearLevel === yearLevel) &&
      (semester === undefined || course.semester === semester)
    )
  })
}

// Retrieve a specific course using its ID.
export const getCourseById = (
  id: string,
): ProspectusCourse | undefined => {
  return getProspectusCourses().find(
    (course) => course.id === id,
  )
}

// Retrieve a course using its course code and department.
export const getCourseByCode = (
  courseCode: string,
  department: ProspectusDepartment,
): ProspectusCourse | undefined => {
  return getProspectusCourses().find(
    (course) =>
      course.courseCode.toLowerCase() === courseCode.toLowerCase() &&
      course.department === department,
  )
}

// Add a new course.
export const addProspectusCourse = (
  course: Omit<ProspectusCourse, 'id'>,
): ProspectusCourse => {
  const courses = getProspectusCourses()

  const duplicate = courses.some(
    (existing) =>
      existing.department === course.department &&
      existing.courseCode.toLowerCase() ===
        course.courseCode.trim().toLowerCase(),
  )

  if (duplicate) {
    throw new Error(
      'A course with this code already exists in the department.',
    )
  }

  const newCourse: ProspectusCourse = {
    ...course,
    id: generateCourseId(),
    courseCode: course.courseCode.trim(),
    courseTitle: course.courseTitle.trim(),
    prerequisites: course.prerequisites.trim(),
  }

  saveProspectusCourses([...courses, newCourse])

  return newCourse
}

// Update an existing course.
export const updateProspectusCourse = (
  id: string,
  updates: Omit<ProspectusCourse, 'id'>,
): ProspectusCourse => {
  const courses = getProspectusCourses()

  const existing = courses.find((course) => course.id === id)

  if (!existing) {
    throw new Error('Course not found.')
  }

  const duplicate = courses.some(
    (course) =>
      course.id !== id &&
      course.department === updates.department &&
      course.courseCode.toLowerCase() ===
        updates.courseCode.trim().toLowerCase(),
  )

  if (duplicate) {
    throw new Error(
      'A course with this code already exists in the department.',
    )
  }

  const updatedCourse: ProspectusCourse = {
    ...updates,
    id,
    courseCode: updates.courseCode.trim(),
    courseTitle: updates.courseTitle.trim(),
    prerequisites: updates.prerequisites.trim(),
  }

  saveProspectusCourses(
    courses.map((course) =>
      course.id === id ? updatedCourse : course,
    ),
  )

  return updatedCourse
}

// Delete an existing course.
export const deleteProspectusCourse = (id: string): void => {
  const courses = getProspectusCourses()

  saveProspectusCourses(
    courses.filter((course) => course.id !== id),
  )
}

// Subscribe to prospectus updates.
// Useful when other components need to refresh their subject lists.
export const subscribeToProspectusUpdates = (
  callback: () => void,
): (() => void) => {
  if (typeof window === 'undefined') {
    return () => {}
  }

  window.addEventListener(
    PROSPECTUS_UPDATED_EVENT,
    callback,
  )

  window.addEventListener('storage', callback)

  return () => {
    window.removeEventListener(
      PROSPECTUS_UPDATED_EVENT,
      callback,
    )

    window.removeEventListener('storage', callback)
  }
}
