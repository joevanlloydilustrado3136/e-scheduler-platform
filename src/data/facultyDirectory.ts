export type Department = 'DIT' | 'DABM' | 'DHM'
export type FacultyStatus = 'Active' | 'On Study Leave'

export interface FacultyMember {
  id: string
  name: string
  role: string
  specialization: string
  appointment: string
  status: FacultyStatus
  department: Department
}

export const seedFaculty: FacultyMember[] = [
  { id: 'dit-1', name: 'Maria L. Santos', role: 'Instructor I', specialization: 'Web Development', appointment: 'Permanent', status: 'Active', department: 'DIT' },
  { id: 'dit-2', name: 'James R. Dela Cruz', role: 'Assistant Professor I', specialization: 'Database Systems', appointment: 'Permanent', status: 'Active', department: 'DIT' },
  { id: 'dit-3', name: 'Rafael B. Lim', role: 'Instructor II', specialization: 'Computer Networks', appointment: 'Permanent', status: 'Active', department: 'DIT' },
  { id: 'dit-4', name: 'Carlo M. Reyes', role: 'Instructor I', specialization: 'Software Engineering', appointment: 'Contractual', status: 'Active', department: 'DIT' },
  { id: 'dit-5', name: 'Lea P. Mendoza', role: 'Assistant Professor II', specialization: 'Information Systems', appointment: 'Permanent', status: 'Active', department: 'DIT' },
  { id: 'dit-6', name: 'Ana P. Villanueva', role: 'Instructor I', specialization: 'Programming', appointment: 'Permanent', status: 'Active', department: 'DIT' },
  { id: 'dit-7', name: 'Nina A. Torres', role: 'Instructor II', specialization: 'Computer Science', appointment: 'Permanent', status: 'On Study Leave', department: 'DIT' },

  { id: 'dabm-1', name: 'Paolo C. Garcia', role: 'Assistant Professor I', specialization: 'Business Management', appointment: 'Permanent', status: 'Active', department: 'DABM' },
  { id: 'dabm-2', name: 'Elena R. Ramos', role: 'Instructor I', specialization: 'Marketing Management', appointment: 'Permanent', status: 'Active', department: 'DABM' },
  { id: 'dabm-3', name: 'Grace M. Aquino', role: 'Instructor II', specialization: 'Financial Management', appointment: 'Contractual', status: 'Active', department: 'DABM' },
  { id: 'dabm-4', name: 'Irene F. Salazar', role: 'Assistant Professor II', specialization: 'Human Resource Management', appointment: 'Permanent', status: 'Active', department: 'DABM' },

  { id: 'dhm-1', name: 'Tomas B. Rivera', role: 'Instructor I', specialization: 'Food and Beverage Services', appointment: 'Permanent', status: 'Active', department: 'DHM' },
  { id: 'dhm-2', name: 'Julia S. Bautista', role: 'Assistant Professor I', specialization: 'Hospitality Operations', appointment: 'Permanent', status: 'Active', department: 'DHM' },
  { id: 'dhm-3', name: 'Henry D. Castro', role: 'Instructor II', specialization: 'Tourism Management', appointment: 'Contractual', status: 'Active', department: 'DHM' },
  { id: 'dhm-4', name: 'Sofia H. Mercado', role: 'Instructor I', specialization: 'Culinary Arts', appointment: 'Permanent', status: 'Active', department: 'DHM' },
]
