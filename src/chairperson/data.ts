import type { Day, Instructor, Room, Section } from './types'
import { deptOfBlock } from './departments'

export const MWF: Day[] = ['Mon', 'Wed', 'Fri']
export const TTH: Day[] = ['Tue', 'Thu']
export const MIN_BREAK = 60      // mandatory break between a block's classes (minutes)
export const TRAVEL_BUFFER = 15  // minimum gap when an instructor changes rooms (minutes)
/** Prototype 'today' (keeps render pure and matches the Figma dates). */
export const TODAY = new Date('2026-11-10T08:42:00')
export const DAY_START = 8 * 60
export const DAY_END = 20 * 60

export const INSTRUCTORS: Instructor[] = [
  { id: 'i01', dept: 'DIT', name: 'Alfonso, Vivian B.', role: 'Chairperson', maxUnits: 9 },
  { id: 'i02', dept: 'DIT', name: 'Tan, Ricardo B.', role: 'Assoc. Professor', maxUnits: 18 },
  { id: 'i03', dept: 'DIT', name: 'Cruz, Maria Lourdes P.', role: 'Asst. Professor', maxUnits: 18 },
  { id: 'i04', dept: 'DIT', name: 'Lim, Samuel T.', role: 'Instructor I', maxUnits: 18 },
  { id: 'i05', dept: 'DIT', name: 'Reyes, Anita G.', role: 'Instructor I', maxUnits: 18 },
  { id: 'i06', dept: 'ALL', name: 'Perez, Carlos M.', role: 'Part-Time', maxUnits: 12 },
  { id: 'i07', dept: 'DIT', name: 'Gomez, Patricia S.', role: 'Instructor I', maxUnits: 18 },
  { id: 'i08', dept: 'DIT', name: 'Reyes, Elena D.', role: 'Asst. Professor', maxUnits: 18 },
  { id: 'i09', dept: 'DIT', name: 'Santos, Marco A.', role: 'Assoc. Professor', maxUnits: 18 },
  { id: 'i10', dept: 'DIT', name: 'Mendoza, Carlo J.', role: 'Instructor II', maxUnits: 18 },
  { id: 'i11', dept: 'ALL', name: 'Bautista, Nina R.', role: 'Instructor I', maxUnits: 18 },
  { id: 'i12', dept: 'ALL', name: 'Torres, Paolo L.', role: 'Part-Time', maxUnits: 12 },
  { id: 'i13', dept: 'ALL', name: 'Ramos, Elena V.', role: 'Instructor I', maxUnits: 18 },
  { id: 'i14', dept: 'DIT', name: 'Navarro, Luis T.', role: 'Instructor I', maxUnits: 18 },
  // ---- DABM ----
  { id: 'i15', dept: 'DABM', name: 'Navarro, Roberto C.', role: 'Chairperson', maxUnits: 9 },
  { id: 'i16', dept: 'DABM', name: 'Garcia, Paolo C.', role: 'Asst. Professor', maxUnits: 18 },
  { id: 'i17', dept: 'DABM', name: 'Ramos, Elena R.', role: 'Instructor I', maxUnits: 18 },
  { id: 'i18', dept: 'DABM', name: 'Aquino, Grace M.', role: 'Instructor II', maxUnits: 18 },
  { id: 'i19', dept: 'DABM', name: 'Salazar, Irene F.', role: 'Asst. Professor', maxUnits: 18 },
  // ---- DHM ----
  { id: 'i20', dept: 'DHM', name: 'Domingo, Teresita G.', role: 'Chairperson', maxUnits: 9 },
  { id: 'i21', dept: 'DHM', name: 'Rivera, Tomas B.', role: 'Instructor I', maxUnits: 18 },
  { id: 'i22', dept: 'DHM', name: 'Bautista, Julia S.', role: 'Asst. Professor', maxUnits: 18 },
  { id: 'i23', dept: 'DHM', name: 'Castro, Henry D.', role: 'Instructor II', maxUnits: 18 },
  { id: 'i24', dept: 'DHM', name: 'Mercado, Sofia H.', role: 'Instructor I', maxUnits: 18 },
]

export const ROOMS: Room[] = [
  { id: 'C-301', name: 'C-301', capacity: 40, type: 'Lecture' },
  { id: 'C-302', name: 'C-302', capacity: 40, type: 'Lecture' },
  { id: 'C-303', name: 'C-303', capacity: 40, type: 'Lecture' },
  { id: 'R-104', name: 'R-104', capacity: 45, type: 'Lecture' },
  { id: 'R-202', name: 'R-202', capacity: 45, type: 'Lecture' },
  { id: 'LAB1', name: 'Computer Lab 1', capacity: 30, type: 'Lab' },
  { id: 'LAB2', name: 'Computer Lab 2', capacity: 30, type: 'Lab' },
  // DABM rooms
  { id: 'B-101', name: 'B-101', capacity: 45, type: 'Lecture' },
  { id: 'B-102', name: 'B-102', capacity: 45, type: 'Lecture' },
  { id: 'B-103', name: 'B-103', capacity: 45, type: 'Lecture' },
  // DHM rooms
  { id: 'H-101', name: 'H-101', capacity: 45, type: 'Lecture' },
  { id: 'H-102', name: 'H-102', capacity: 45, type: 'Lecture' },
  { id: 'KITCHEN', name: 'Culinary Lab', capacity: 40, type: 'Lab' },
]

const h = (hh: number, mm = 0) => hh * 60 + mm

// id, code, title, block, year, units, days, start, end, room, instructor, students
type Row = [string, string, string, string, number, number, Day[], number, number, string, string | null, number]
const rows: Row[] = [
  // Seeded issues (matches the Figma "Conflict inspector" frames):
  //  1) room double-booking  C-301 (s01 vs s02)   2) Santos 21/18 units   3) BSIT 2A no break (s03→s04)   4) Reyes travel buffer (s01→s25)
  ['s01', 'IT 201', 'Object-Oriented Programming', 'BSIT 2A', 2, 3, MWF, h(8), h(9, 30), 'C-301', 'i08', 32],
  ['s02', 'IT 203', 'Data Structures', 'BSIT 2B', 2, 6, MWF, h(8), h(9, 30), 'C-301', 'i09', 34],
  ['s03', 'IT 202', 'Discrete Structures', 'BSIT 2A', 2, 3, MWF, h(10, 30), h(11, 30), 'R-104', 'i03', 32],
  ['s04', 'IT 204', 'Database Systems (Lab)', 'BSIT 2A', 2, 3, MWF, h(11, 30), h(13), 'LAB1', 'i08', 32],
  ['s05', 'GE 105', 'Readings in Philippine History', 'BSIT 2A', 2, 3, TTH, h(9), h(10, 30), 'R-104', 'i11', 32],
  ['s06', 'MATH 101', 'Calculus 1', 'BSIT 2B', 2, 3, MWF, h(13), h(14, 30), 'R-202', 'i12', 34],
  ['s07', 'IT 205', 'Web Fundamentals', 'BSIT 2B', 2, 3, TTH, h(13), h(14, 30), 'LAB1', 'i09', 34],
  ['s08', 'IT 206', 'Computer Networks', 'BSIT 2B', 2, 3, TTH, h(9), h(10, 30), 'C-303', 'i09', 34],
  ['s14', 'IT 207', 'Systems Analysis', 'BSIT 2B', 2, 3, MWF, h(15, 30), h(17), 'C-303', 'i09', 34],
  ['s15', 'IT 208', 'Information Management', 'BSIT 2B', 2, 3, TTH, h(15, 30), h(17), 'C-302', 'i09', 34],
  ['s24', 'GE-Math 2', 'Discrete Mathematics', 'BSIT 2C', 2, 3, TTH, h(9), h(10, 30), 'R-202', 'i06', 30],
  // Year 1
  ['s09', 'IT 101', 'Introduction to Computing', 'BSIT 1A', 1, 3, MWF, h(8), h(9), 'C-302', 'i02', 38],
  ['s10', 'IT 102', 'Computer Programming 1', 'BSIT 1A', 1, 3, MWF, h(10), h(11), 'LAB1', 'i02', 38],
  ['s11', 'IT 102', 'Computer Programming 1', 'BSIT 1B', 1, 3, TTH, h(10, 30), h(12), 'LAB2', 'i05', 36],
  ['s12', 'GE 101', 'Understanding the Self', 'BSIT 1A', 1, 3, TTH, h(13), h(14, 30), 'R-104', 'i13', 38],
  // Year 3
  ['s16', 'IT 301', 'Web Systems & Technologies', 'BSIT 3A', 3, 3, MWF, h(13), h(14), 'C-301', 'i03', 30],
  ['s17', 'IT 302', 'Advanced Web Development', 'BSIT 3A', 3, 3, TTH, h(9), h(12), 'LAB1', 'i03', 30],
  ['s25', 'IT 303', 'Human-Computer Interaction', 'BSIT 3A', 3, 3, MWF, h(9, 30), h(11), 'LAB2', 'i08', 30],
  ['s18', 'IT 304', 'Network Administration', 'BSIT 3B', 3, 3, MWF, h(11), h(12), 'C-303', 'i04', 28],
  ['s19', 'IT 305', 'Systems Integration & Architecture', 'BSIT 3A', 3, 3, TTH, h(13, 30), h(16, 30), 'LAB2', 'i04', 30],
  ['s20', 'IT 306', 'Information Assurance', 'BSIT 3B', 3, 3, TTH, h(9), h(10, 30), 'C-301', 'i14', 28],
  // Year 4
  ['s21', 'IT 401', 'Technopreneurship', 'BSIT 4A', 4, 3, MWF, h(9), h(11), 'C-302', 'i10', 26],
  ['s22', 'IT 499', 'Capstone Project 2', 'BSIT 4A', 4, 3, MWF, h(15, 30), h(17), 'LAB1', 'i07', 26],
  ['s23', 'IT 402', 'IT Professional Ethics', 'BSIT 4A', 4, 3, TTH, h(15), h(16, 30), 'R-202', 'i07', 26],

  // ---- DABM · BSBA sample blocks (edit freely) ----
  ['b01', 'BA 101', 'Principles of Management', 'BSBA 1A', 1, 3, MWF, h(8), h(9, 30), 'B-101', 'i16', 40],
  ['b02', 'BA 102', 'Business Mathematics', 'BSBA 1A', 1, 3, TTH, h(9), h(10, 30), 'B-101', 'i18', 40],
  ['b03', 'BA 103', 'Fundamentals of Accounting', 'BSBA 1B', 1, 3, MWF, h(10, 30), h(12), 'B-102', 'i18', 38],
  ['b04', 'BA 203', 'Marketing Management', 'BSBA 2A', 2, 3, TTH, h(9), h(10, 30), 'B-102', 'i17', 36],
  ['b05', 'BA 204', 'Human Resource Management', 'BSBA 2A', 2, 3, MWF, h(13), h(14, 30), 'B-101', 'i19', 36],
  ['b06', 'BA 205', 'Financial Management', 'BSBA 2B', 2, 3, TTH, h(13), h(14, 30), 'B-103', 'i18', 34],
  ['b07', 'BA 305', 'Business Analytics', 'BSBA 3A', 3, 3, MWF, h(13), h(14, 30), 'B-102', 'i16', 32],
  ['b08', 'BA 306', 'Operations Management', 'BSBA 3A', 3, 3, TTH, h(10, 30), h(12), 'B-103', 'i19', 32],
  ['b09', 'BA 401', 'Strategic Management', 'BSBA 4A', 4, 3, MWF, h(9, 30), h(11), 'B-103', 'i17', 28],

  // ---- DHM · BSHM sample blocks (edit freely) ----
  ['h01', 'HM 101', 'Introduction to Hospitality', 'BSHM 1A', 1, 3, MWF, h(9), h(10, 30), 'H-101', 'i22', 39],
  ['h02', 'HM 102', 'Kitchen Essentials (Lab)', 'BSHM 1A', 1, 3, TTH, h(13), h(14, 30), 'KITCHEN', 'i24', 39],
  ['h03', 'HM 103', 'Food Safety & Sanitation', 'BSHM 1A', 1, 3, TTH, h(9), h(10, 30), 'H-101', 'i21', 39],
  ['h04', 'HM 201', 'Front Office Operations', 'BSHM 2A', 2, 3, MWF, h(13), h(14, 30), 'H-102', 'i22', 34],
  ['h05', 'HM 211', 'Culinary Arts (Lab)', 'BSHM 2A', 2, 3, TTH, h(9), h(12), 'KITCHEN', 'i24', 34],
  ['h06', 'HM 212', 'Food & Beverage Service', 'BSHM 2A', 2, 3, MWF, h(9), h(10, 30), 'H-102', 'i21', 34],
  ['h07', 'HM 202', 'Tourism Planning', 'BSHM 2A', 2, 3, TTH, h(13, 30), h(15), 'H-102', 'i23', 34],
  ['h08', 'HM 301', 'Menu Planning (Lab)', 'BSHM 3A', 3, 3, MWF, h(10, 30), h(12), 'KITCHEN', 'i24', 30],
  ['h09', 'HM 310', 'Events Management', 'BSHM 3A', 3, 3, MWF, h(13), h(14, 30), 'H-101', 'i23', 30],
  ['h10', 'HM 401', 'Hospitality Capstone', 'BSHM 4A', 4, 3, TTH, h(10, 30), h(12), 'H-101', 'i23', 24],
]

const LAB_IDS = new Set(['s04', 's07', 's10', 's11', 's17', 's19', 's25', 'h02', 'h05', 'h08'])

export const INITIAL_SECTIONS: Section[] = rows.map(
  ([id, code, title, block, year, units, days, start, end, roomId, instructorId, students]) =>
    ({ id, code, title, block, dept: deptOfBlock(block), year, units, days, start, end, roomId, instructorId, students, lab: LAB_IDS.has(id) }),
)

/** Recorded subject qualifications per instructor (SRS FR-09, FR-14, VR-07). */
export const QUALIFICATIONS: Record<string, string[]> = {
  i01: ['IT 101', 'IT 102'],
  i02: ['IT 101', 'IT 102', 'IT 205', 'IT 206'],
  i03: ['IT 202', 'IT 207', 'IT 301', 'IT 302', 'IT 303', 'IT 401'],
  i04: ['IT 205', 'IT 206', 'IT 207', 'IT 208', 'IT 304', 'IT 305', 'IT 306'],
  i05: ['IT 101', 'IT 102', 'IT 201', 'IT 304'],
  i06: ['GE-Math 2', 'MATH 101'],
  i07: ['IT 302', 'IT 401', 'IT 402', 'IT 499'],
  i08: ['IT 201', 'IT 202', 'IT 203', 'IT 204', 'IT 303'],
  i09: ['IT 203', 'IT 204', 'IT 205', 'IT 206', 'IT 207', 'IT 208'],
  i10: ['IT 207', 'IT 208', 'IT 301', 'IT 401', 'IT 402', 'IT 499'],
  i11: ['GE 101', 'GE 105', 'GE-Math 2'],
  i12: ['GE-Math 2', 'MATH 101'],
  i13: ['GE 101', 'GE 105'],
  i14: ['IT 304', 'IT 305', 'IT 306'],
  // DABM
  i15: ['BA 101'],
  i16: ['BA 101', 'BA 102', 'BA 305', 'BA 401'],
  i17: ['BA 203', 'BA 306', 'BA 401'],
  i18: ['BA 102', 'BA 103', 'BA 205'],
  i19: ['BA 204', 'BA 305', 'BA 306'],
  // DHM
  i20: ['HM 101'],
  i21: ['HM 102', 'HM 103', 'HM 212'],
  i22: ['HM 101', 'HM 201', 'HM 310'],
  i23: ['HM 202', 'HM 310', 'HM 401'],
  i24: ['HM 102', 'HM 211', 'HM 301'],
}

// Admin/teaching items not tied to a scheduled slot (keeps the demo loads realistic)
export const BASE_UNITS: Record<string, number> = {
  i01: 9, i02: 12, i03: 9, i04: 9, i05: 15, i06: 6, i07: 12,
  i08: 9, i09: 3, i10: 15, i11: 15, i12: 6, i13: 15, i14: 15,
  i15: 9, i16: 6, i17: 6, i18: 6, i19: 6,
  i20: 9, i21: 6, i22: 6, i23: 6, i24: 6,
}

export const PARTNER_DEPTS = [
  { name: 'Department of Physical Science & Mathematics (CFMS)', email: 'andrew.santiago@msunaawan.edu.ph' },
  { name: 'Department of Hospitality Management', email: 'teresita.domingo@msunaawan.edu.ph' },
  { name: 'Department of Languages & Humanities (CSSH)', email: 'lourdes.garcia@msunaawan.edu.ph' },
]

export const fmtTime = (m: number) => {
  const hh = Math.floor(m / 60), mm = m % 60
  const ap = hh >= 12 ? 'PM' : 'AM'
  const h12 = hh % 12 === 0 ? 12 : hh % 12
  return `${h12}:${String(mm).padStart(2, '0')} ${ap}`
}
export const fmtRange = (s: number, e: number) => `${fmtTime(s)}–${fmtTime(e)}`
export const fmt24 = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const dayPattern = (d: Day[]) => (d.join() === MWF.join() ? 'MWF' : d.join() === TTH.join() ? 'TTh' : d.join('/'))