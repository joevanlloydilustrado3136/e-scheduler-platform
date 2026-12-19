import { users } from '../data/mockUsers'

export type FTLStatus = 'Pending' | 'Approved' | 'Declined'
export type Dept = 'Information Technology' | 'Business Administration' | 'Hospitality Management'

export interface Subject {
  code: string
  title: string
  section: string
  schedule: string
  units: number
}

export interface FTL {
  ref: string
  faculty: string
  dept: Dept
  chair: string
  academicYear: string
  semester: string
  submittedAt: string
  status: FTLStatus
  decidedAt?: string
  remarks?: string
  subjects: Subject[]
  conflicts: string[]
}

export type OverrideStatus = 'Pending' | 'Approved' | 'Declined' | 'Active' | 'Normal'

export interface OverrideRequest {
  id: string
  dept: string
  chair: string
  status: OverrideStatus
  note: string
  reason?: string
  scope?: string
  start?: string
  end?: string
  justification?: string
  departmentCode?: 'DIT' | 'DABM' | 'DHM'
  requesterId?: string
  requesterName?: string
  createdAt?: string
  decidedAt?: string
  decidedBy?: string
  remarks?: string
}

export const DEAN = {
  name: 'Lilibeth P. Coronel',
  title: 'Prof. Lilibeth P. Coronel',
  initials: 'LC',
  email: 'lilibeth.coronel@msunaawan.edu.ph',
  role: 'CBIT Dean',
}

export const TERM = {
  ay: 'AY 2026–2027',
  ayRaw: '2026–2027',
  sem: '1st Semester',
  today: '2026-11-10',
}

const IT: Dept = 'Information Technology'
const BA: Dept = 'Business Administration'
const HM: Dept = 'Hospitality Management'

// Chairperson names come from the mock accounts so they can never drift from the logins.
type DeptCode = 'DIT' | 'DABM' | 'DHM'

const chairName = (code: DeptCode) =>
  users.find((u) => u.role === 'chairperson' && u.department === code)?.name ?? 'Department Chairperson'

const chairOf = (d: Dept) => chairName(d === IT ? 'DIT' : d === BA ? 'DABM' : 'DHM')

const pool: Record<Dept, Subject[]> = {
  [IT]: [
    { code: 'IT 101', title: 'Introduction to Computing', section: 'BSIT 1A', schedule: 'MWF 8:00–9:00', units: 3 },
    { code: 'IT 102', title: 'Computer Programming 1', section: 'BSIT 1B', schedule: 'MWF 10:00–11:00', units: 3 },
    { code: 'IT 204', title: 'Database Systems', section: 'BSIT 2A', schedule: 'TTh 9:00–12:00', units: 6 },
    { code: 'IT 305', title: 'Systems Integration & Arch', section: 'BSIT 3A', schedule: 'TTh 1:30–4:30', units: 6 },
  ],
  [BA]: [
    { code: 'BA 101', title: 'Principles of Management', section: 'BSBA 1A', schedule: 'MWF 8:00–9:00', units: 3 },
    { code: 'BA 203', title: 'Marketing Management', section: 'BSBA 2A', schedule: 'TTh 9:00–10:30', units: 3 },
    { code: 'BA 305', title: 'Business Analytics', section: 'BSBA 3A', schedule: 'MWF 1:00–2:00', units: 3 },
  ],
  [HM]: [
    { code: 'HM 101', title: 'Intro to Hospitality', section: 'BSHM 1A', schedule: 'MWF 9:00–10:00', units: 3 },
    { code: 'HM 212', title: 'Food & Beverage Service', section: 'BSHM 2A', schedule: 'TTh 8:00–11:00', units: 6 },
    { code: 'HM 310', title: 'Events Management', section: 'BSHM 3A', schedule: 'F 1:00–4:00', units: 3 },
  ],
}

const mk = (
  n: number,
  faculty: string,
  dept: Dept,
  date: string,
  status: FTLStatus,
  extra: Partial<FTL> = {},
): FTL => ({
  ref: `FTL-2026-${String(n).padStart(3, '0')}`,
  faculty,
  dept,
  chair: chairOf(dept),
  academicYear: TERM.ayRaw,
  semester: TERM.sem,
  submittedAt: `${date}T09:00:00`,
  status,
  subjects: pool[dept],
  conflicts: [],
  ...extra,
})

export const INITIAL_FTLS: FTL[] = [
  // Pending (12)
  mk(41, 'Ana P. Villanueva', IT, '2026-11-06', 'Pending'),
  mk(39, 'Paolo C. Garcia', BA, '2026-11-06', 'Pending'),
  mk(40, 'Nina A. Torres', IT, '2026-11-06', 'Pending'),
  mk(38, 'Elena R. Ramos', BA, '2026-11-07', 'Pending'),
  mk(37, 'Luis T. Navarro', IT, '2026-11-07', 'Pending', {
    conflicts: ['Faculty overlap: IT 204 (TTh 9:00–12:00) clashes with IT 311 (TTh 10:30–12:00).'],
  }),
  mk(36, 'Grace M. Aquino', BA, '2026-11-08', 'Pending'),
  mk(45, 'James R. Dela Cruz', IT, '2026-11-10', 'Pending'),
  mk(46, 'Maria L. Santos', IT, '2026-11-10', 'Pending'),
  mk(47, 'Ramon S. Dizon', HM, '2026-11-10', 'Pending'),
  mk(48, 'Helen F. Cabrera', HM, '2026-11-10', 'Pending'),
  mk(49, 'Victor J. Mercado', BA, '2026-11-10', 'Pending'),
  mk(50, 'Isabel Q. Roxas', IT, '2026-11-10', 'Pending'),

  // Decided (sample of the 54 in Figma; counters are driven separately)
  mk(44, 'Rafael B. Lim', BA, '2026-11-09', 'Approved', { decidedAt: '2026-11-09T15:00:00' }),
  mk(43, 'Carlo M. Reyes', HM, '2026-11-09', 'Declined', {
    decidedAt: '2026-11-09T14:00:00',
    remarks: 'Daily preparations exceed the allowed limit. Please rebalance blocks.',
  }),
  mk(42, 'Lea P. Mendoza', IT, '2026-11-08', 'Approved', { decidedAt: '2026-11-08T16:00:00' }),
  mk(35, 'Sofia D. Bautista', BA, '2026-11-07', 'Approved', { decidedAt: '2026-11-07T13:00:00' }),
  mk(34, 'Mark J. Castillo', IT, '2026-11-07', 'Declined', {
    decidedAt: '2026-11-07T11:00:00',
    remarks: 'Missing 1-hour interval between IT 101 and IT 102 on MWF.',
  }),
  mk(33, 'Teresa V. Morales', HM, '2026-11-06', 'Approved', { decidedAt: '2026-11-06T16:00:00' }),
  mk(32, 'Ricardo N. Ocampo', BA, '2026-11-05', 'Approved', { decidedAt: '2026-11-05T15:00:00' }),
  mk(31, 'Camille H. Aquino', IT, '2026-11-05', 'Approved', { decidedAt: '2026-11-05T10:00:00' }),
]

// Figma shows 48 approved / 6 declined / 66 total for the semester; the mock list holds a sample,
// so semester-wide figures keep a fixed baseline that live decisions add to.
export const BASELINE = { approved: 48 - 6, declined: 6 - 2, total: 66 - 20 }

export const INITIAL_OVERRIDES: OverrideRequest[] = [
  {
    id: 'REQ-2026-019',
    dept: 'BSIT Department',
    chair: chairName('DIT'),
    status: 'Active',
    note: `Chair: ${chairName('DIT')} · Ends Nov 28, 5:00 PM`,
  },
  {
    id: 'BSHM',
    dept: 'BSHM Department',
    chair: chairName('DHM'),
    status: 'Normal',
    note: `Chair: ${chairName('DHM')} · Normal Mode`,
  },
]

export const OVERRIDE_DEPTS: Record<string, { chair: string; scope: string }> = {
  'BSBA (Business Administration)': {
    chair: `${chairName('DABM')} (DABM)`,
    scope: 'BSBA 1A – 4B (All 14 blocks · Room & Time Slot Adjustments)',
  },
  'BSIT (Information Technology)': {
    chair: `${chairName('DIT')} (DIT)`,
    scope: 'BSIT 1A – 4B (All 16 blocks · Room & Time Slot Adjustments)',
  },
  'BSHM (Hospitality Management)': {
    chair: `${chairName('DHM')} (DHM)`,
    scope: 'BSHM 1A – 4A (All 8 blocks · Room & Time Slot Adjustments)',
  },
}

export const OVERRIDE_REASONS = [
  'Emergency Chairperson Absence / Travel',
  'Chairperson Medical Leave',
  'Unresolved Room Conflicts Before Enrollment',
  'Other (explain below)',
]

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })

export const totalUnits = (f: FTL) => f.subjects.reduce((a, s) => a + s.units, 0)