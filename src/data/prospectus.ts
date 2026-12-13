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
const UPDATED_EVENT = 'cbit-e-scheduler-prospectus-updated'

// Keep this empty until the approved curriculum records are entered.
// Demonstration curriculum records based on the faculty specializations in
// src/data/facultyDirectory.ts. These are sample records, not an official
// university-approved prospectus. Replace them with the approved curriculum.
export const seedProspectusCourses: ProspectusCourse[] = [
  // DIT — Web Development / Information Systems
  { id: 'dit-y1-s1-cc101', department: 'DIT', yearLevel: 1, semester: '1st Semester', courseCode: 'CC 101', courseTitle: 'Introduction to Computing', units: 3, prerequisites: '' },
  { id: 'dit-y1-s1-prog101', department: 'DIT', yearLevel: 1, semester: '1st Semester', courseCode: 'IT 101', courseTitle: 'Fundamentals of Programming', units: 3, prerequisites: '' },
  { id: 'dit-y1-s2-prog102', department: 'DIT', yearLevel: 1, semester: '2nd Semester', courseCode: 'IT 102', courseTitle: 'Object-Oriented Programming', units: 3, prerequisites: 'IT 101' },
  { id: 'dit-y2-s1-cc201', department: 'DIT', yearLevel: 2, semester: '1st Semester', courseCode: 'CC 201', courseTitle: 'Data Structures', units: 3, prerequisites: 'IT 102' },
  { id: 'dit-y2-s1-cc202', department: 'DIT', yearLevel: 2, semester: '1st Semester', courseCode: 'CC 202', courseTitle: 'Database Systems', units: 3, prerequisites: 'IT 102' },
  { id: 'dit-y2-s1-it203', department: 'DIT', yearLevel: 2, semester: '1st Semester', courseCode: 'IT 203', courseTitle: 'Web Development', units: 3, prerequisites: 'IT 102' },
  { id: 'dit-y2-s2-cs204', department: 'DIT', yearLevel: 2, semester: '2nd Semester', courseCode: 'CS 204', courseTitle: 'Algorithms and Complexity', units: 3, prerequisites: 'CC 201' },
  { id: 'dit-y2-s2-it205', department: 'DIT', yearLevel: 2, semester: '2nd Semester', courseCode: 'IT 205', courseTitle: 'Information Management', units: 3, prerequisites: 'CC 202' },
  { id: 'dit-y3-s1-it311', department: 'DIT', yearLevel: 3, semester: '1st Semester', courseCode: 'IT 311', courseTitle: 'Web Systems and Technologies', units: 3, prerequisites: 'IT 203' },
  { id: 'dit-y3-s1-it312', department: 'DIT', yearLevel: 3, semester: '1st Semester', courseCode: 'IT 312', courseTitle: 'Database Management Systems', units: 3, prerequisites: 'IT 205' },
  { id: 'dit-y3-s1-it313', department: 'DIT', yearLevel: 3, semester: '1st Semester', courseCode: 'IT 313', courseTitle: 'Computer Networks', units: 3, prerequisites: 'CC 201' },
  { id: 'dit-y3-s1-it314', department: 'DIT', yearLevel: 3, semester: '1st Semester', courseCode: 'IT 314', courseTitle: 'Systems Analysis and Design', units: 3, prerequisites: 'IT 205' },
  { id: 'dit-y3-s1-it315', department: 'DIT', yearLevel: 3, semester: '1st Semester', courseCode: 'IT 315', courseTitle: 'Integrative Programming', units: 3, prerequisites: 'IT 203' },
  { id: 'dit-y3-s1-ge107', department: 'DIT', yearLevel: 3, semester: '1st Semester', courseCode: 'GE 107', courseTitle: 'Ethics', units: 3, prerequisites: '' },
  { id: 'dit-y3-s1-pathfit3', department: 'DIT', yearLevel: 3, semester: '1st Semester', courseCode: 'PATHFIT 3', courseTitle: 'Physical Activity and Fitness 3', units: 2, prerequisites: 'PATHFIT 2' },
  { id: 'dit-y3-s2-cs301', department: 'DIT', yearLevel: 3, semester: '2nd Semester', courseCode: 'CS 301', courseTitle: 'Software Engineering', units: 3, prerequisites: 'CS 204' },

  // DABM — Business, Marketing, Finance and Human Resource Management
  { id: 'dabm-y1-s1-bm101', department: 'DABM', yearLevel: 1, semester: '1st Semester', courseCode: 'BM 101', courseTitle: 'Introduction to Business Management', units: 3, prerequisites: '' },
  { id: 'dabm-y1-s2-mkt102', department: 'DABM', yearLevel: 1, semester: '2nd Semester', courseCode: 'MKT 102', courseTitle: 'Principles of Marketing', units: 3, prerequisites: 'BM 101' },
  { id: 'dabm-y2-s1-fin201', department: 'DABM', yearLevel: 2, semester: '1st Semester', courseCode: 'FIN 201', courseTitle: 'Financial Management', units: 3, prerequisites: 'BM 101' },
  { id: 'dabm-y2-s2-hrm202', department: 'DABM', yearLevel: 2, semester: '2nd Semester', courseCode: 'HRM 202', courseTitle: 'Human Resource Management', units: 3, prerequisites: 'BM 101' },
  { id: 'dabm-y3-s1-mkt301', department: 'DABM', yearLevel: 3, semester: '1st Semester', courseCode: 'MKT 301', courseTitle: 'Marketing Strategy', units: 3, prerequisites: 'MKT 102' },
  { id: 'dabm-y3-s2-fin302', department: 'DABM', yearLevel: 3, semester: '2nd Semester', courseCode: 'FIN 302', courseTitle: 'Corporate Finance', units: 3, prerequisites: 'FIN 201' },
  { id: 'dabm-y4-s1-bm401', department: 'DABM', yearLevel: 4, semester: '1st Semester', courseCode: 'BM 401', courseTitle: 'Strategic Business Management', units: 3, prerequisites: 'BM 101' },

  // DHM — Hospitality Operations, Tourism, Food and Beverage, Culinary Arts
  { id: 'dhm-y1-s1-hm101', department: 'DHM', yearLevel: 1, semester: '1st Semester', courseCode: 'HM 101', courseTitle: 'Introduction to Hospitality Management', units: 3, prerequisites: '' },
  { id: 'dhm-y1-s2-fbs102', department: 'DHM', yearLevel: 1, semester: '2nd Semester', courseCode: 'FBS 102', courseTitle: 'Fundamentals of Food and Beverage Services', units: 3, prerequisites: 'HM 101' },
  { id: 'dhm-y2-s1-hm201', department: 'DHM', yearLevel: 2, semester: '1st Semester', courseCode: 'HM 201', courseTitle: 'Hospitality Operations', units: 3, prerequisites: 'HM 101' },
  { id: 'dhm-y2-s2-ca202', department: 'DHM', yearLevel: 2, semester: '2nd Semester', courseCode: 'CA 202', courseTitle: 'Fundamentals of Culinary Arts', units: 3, prerequisites: 'HM 101' },
  { id: 'dhm-y3-s1-tm301', department: 'DHM', yearLevel: 3, semester: '1st Semester', courseCode: 'TM 301', courseTitle: 'Tourism Management', units: 3, prerequisites: 'HM 201' },
  { id: 'dhm-y3-s2-fbs302', department: 'DHM', yearLevel: 3, semester: '2nd Semester', courseCode: 'FBS 302', courseTitle: 'Food and Beverage Operations', units: 3, prerequisites: 'FBS 102' },
  { id: 'dhm-y4-s1-hm401', department: 'DHM', yearLevel: 4, semester: '1st Semester', courseCode: 'HM 401', courseTitle: 'Hospitality Strategic Management', units: 3, prerequisites: 'HM 201' },
]

export function getProspectusCourses(): ProspectusCourse[] {
  if (typeof window === 'undefined') return seedProspectusCourses

  try {
    const raw = window.localStorage.getItem(PROSPECTUS_STORAGE_KEY)
    if (!raw) return seedProspectusCourses

    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ProspectusCourse[]) : seedProspectusCourses
  } catch (error) {
    console.error('Unable to read Prospectus courses from localStorage.', error)
    return seedProspectusCourses
  }
}

export function saveProspectusCourses(courses: ProspectusCourse[]): void {
  if (typeof window === 'undefined') return

  window.localStorage.setItem(PROSPECTUS_STORAGE_KEY, JSON.stringify(courses))
  window.dispatchEvent(new Event(UPDATED_EVENT))
}

export function subscribeToProspectusUpdates(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined

  window.addEventListener(UPDATED_EVENT, callback)
  window.addEventListener('storage', callback)

  return () => {
    window.removeEventListener(UPDATED_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function getCoursesByDepartment(
  department: ProspectusDepartment,
): ProspectusCourse[] {
  return getProspectusCourses().filter((course) => course.department === department)
}

export function getCoursesByCurriculum(
  department: ProspectusDepartment,
  yearLevel?: 1 | 2 | 3 | 4,
  semester?: ProspectusSemester,
): ProspectusCourse[] {
  return getProspectusCourses().filter((course) =>
    course.department === department &&
    (yearLevel === undefined || course.yearLevel === yearLevel) &&
    (semester === undefined || course.semester === semester),
  )
}

export function getCourseById(id: string): ProspectusCourse | undefined {
  return getProspectusCourses().find((course) => course.id === id)
}

export function getCourseByCode(
  courseCode: string,
  department: ProspectusDepartment,
): ProspectusCourse | undefined {
  const normalizedCode = courseCode.trim().toLowerCase()
  return getProspectusCourses().find(
    (course) =>
      course.department === department &&
      course.courseCode.trim().toLowerCase() === normalizedCode,
  )
}
