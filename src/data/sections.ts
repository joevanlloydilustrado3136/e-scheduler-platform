import type { Department } from './facultyDirectory'

export interface ClassSection {
  id: string
  section: string
  yearLevel: string
  program: string
  students: number
  status: 'Active' | 'Inactive'
  department: Department
}

export const seedSections: ClassSection[] = [
  { id: 's1', section: 'BSIT 1A', yearLevel: '1st Year', program: 'BS Information Technology', students: 38, status: 'Active', department: 'DIT' },
  { id: 's2', section: 'BSIT 2A', yearLevel: '2nd Year', program: 'BS Information Technology', students: 35, status: 'Active', department: 'DIT' },
  { id: 's3', section: 'BSIT 2B', yearLevel: '2nd Year', program: 'BS Information Technology', students: 34, status: 'Active', department: 'DIT' },
  { id: 's4', section: 'BSIT 3A', yearLevel: '3rd Year', program: 'BS Information Technology', students: 31, status: 'Active', department: 'DIT' },
  { id: 's5', section: 'BSIT 4A', yearLevel: '4th Year', program: 'BS Information Technology', students: 29, status: 'Active', department: 'DIT' },

  { id: 's6', section: 'BSBA 1A', yearLevel: '1st Year', program: 'BS Business Administration', students: 40, status: 'Active', department: 'DABM' },
  { id: 's7', section: 'BSBA 2A', yearLevel: '2nd Year', program: 'BS Business Administration', students: 36, status: 'Active', department: 'DABM' },
  { id: 's8', section: 'BSBA 3A', yearLevel: '3rd Year', program: 'BS Business Administration', students: 32, status: 'Active', department: 'DABM' },

  { id: 's9', section: 'BSHM 1A', yearLevel: '1st Year', program: 'BS Hospitality Management', students: 39, status: 'Active', department: 'DHM' },
  { id: 's10', section: 'BSHM 2A', yearLevel: '2nd Year', program: 'BS Hospitality Management', students: 34, status: 'Active', department: 'DHM' },
  { id: 's11', section: 'BSHM 3A', yearLevel: '3rd Year', program: 'BS Hospitality Management', students: 30, status: 'Active', department: 'DHM' },
]

export const chairDashboardMetrics = {
  scheduledSections: 24,
  totalSections: 24,
  teachingUnits: 180,
  facultyWithLoad: 12,
  conflicts: 0,
}
