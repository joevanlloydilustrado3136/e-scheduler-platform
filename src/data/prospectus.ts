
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

// Approved curriculum records can be added here.
export const seedProspectusCourses: ProspectusCourse[] = []
