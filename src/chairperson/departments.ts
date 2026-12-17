import { BASE_UNITS, INITIAL_SECTIONS, INSTRUCTORS, MWF, PARTNER_DEPTS, QUALIFICATIONS, ROOMS, TTH } from './data'
import type { Day, DeptData, Section } from './types'

const h = (hh: number, mm = 0) => hh * 60 + mm

// id, code, title, block, year, units, days, start, end, room, instructor, students, lab?
type Row = [string, string, string, string, number, number, Day[], number, number, string, string | null, number, boolean?]
const build = (rows: Row[]): Section[] =>
  rows.map(([id, code, title, block, year, units, days, start, end, roomId, instructorId, students, lab]) =>
    ({ id, code, title, block, year, units, days, start, end, roomId, instructorId, students, lab: !!lab }))

// ───────── DIT · Information Technology (BSIT) ─────────
const DIT: DeptData = {
  code: 'DIT',
  name: 'Information Technology',
  defaultBlock: 'BSIT 2A',
  instructors: INSTRUCTORS,
  rooms: ROOMS,
  qualifications: QUALIFICATIONS,
  baseUnits: BASE_UNITS,
  sections: INITIAL_SECTIONS,
  partners: PARTNER_DEPTS,
  seedLink: { dept: 'Hospitality Management', email: 'teresita.domingo@msunaawan.edu.ph', version: 'Published v2', access: 'View only', expires: '7 Dec 2026', url: 'https://escheduler.msunaawan.edu.ph/ext/cbit-v2-hm01', sentAt: '8:35 AM' },
}

// ───────── DABM · Business Administration (BSBA) ─────────
const DABM: DeptData = {
  code: 'DABM',
  name: 'Business Administration',
  defaultBlock: 'BSBA 2A',
  instructors: [
    { id: 'i01', name: 'Navarro, Roberto C.', role: 'Chairperson', maxUnits: 9 },
    { id: 'i02', name: 'Garcia, Paolo C.', role: 'Asst. Professor I', maxUnits: 18 },
    { id: 'i03', name: 'Ramos, Elena R.', role: 'Instructor I', maxUnits: 18 },
    { id: 'i04', name: 'Aquino, Grace M.', role: 'Instructor II', maxUnits: 18 },
    { id: 'i05', name: 'Salazar, Irene F.', role: 'Asst. Professor II', maxUnits: 18 },
    { id: 'i06', name: 'Villanueva, Carlos M.', role: 'Instructor I', maxUnits: 18 },
    { id: 'i07', name: 'Bautista, Nina R.', role: 'Instructor I', maxUnits: 18 },
    { id: 'i08', name: 'Torres, Paolo L.', role: 'Part-Time', maxUnits: 12 },
  ],
  rooms: [
    { id: 'DABM-101', name: 'DABM-101', capacity: 40, type: 'Lecture' },
    { id: 'DABM-102', name: 'DABM-102', capacity: 35, type: 'Lecture' },
    { id: 'DABM-103', name: 'DABM-103', capacity: 35, type: 'Lecture' },
    { id: 'R-104', name: 'R-104', capacity: 45, type: 'Lecture' },
    { id: 'R-202', name: 'R-202', capacity: 45, type: 'Lecture' },
    { id: 'LAB1', name: 'Computer Lab 1', capacity: 40, type: 'Lab' },
  ],
  qualifications: {
    i01: ['BM 101', 'BM 401'],
    i02: ['BM 101', 'BM 401', 'BM 499', 'HRM 301'],
    i03: ['MKT 201', 'MKT 301'],
    i04: ['ACC 101', 'ACC 201', 'FIN 201'],
    i05: ['HRM 301', 'BM 401', 'BM 499', 'BA 305'],
    i06: ['BA 305', 'MKT 301', 'BM 101'],
    i07: ['GE 101', 'GE 105'],
    i08: ['MATH 102'],
  },
  baseUnits: { i01: 6, i02: 9, i03: 9, i04: 3, i05: 6, i06: 9, i07: 3, i08: 6 },
  sections: build([
    ['b01', 'BM 101', 'Introduction to Business Management', 'BSBA 1A', 1, 3, MWF, h(8), h(9), 'DABM-101', 'i02', 40],
    ['b02', 'ACC 101', 'Fundamentals of Accounting', 'BSBA 1A', 1, 3, MWF, h(10), h(11), 'DABM-101', 'i04', 40],
    ['b03', 'GE 101', 'Understanding the Self', 'BSBA 1A', 1, 3, TTH, h(9), h(10, 30), 'R-104', 'i07', 40],
    ['b04', 'MATH 102', 'Business Mathematics', 'BSBA 1A', 1, 3, TTH, h(13), h(14, 30), 'R-104', 'i08', 40],
    ['b05', 'BM 101', 'Introduction to Business Management', 'BSBA 1B', 1, 3, MWF, h(9), h(10), 'R-202', 'i01', 38],
    ['b06', 'ACC 101', 'Fundamentals of Accounting', 'BSBA 1B', 1, 3, MWF, h(13), h(14), 'DABM-101', 'i04', 38],
    ['b07', 'GE 101', 'Understanding the Self', 'BSBA 1B', 1, 3, TTH, h(10, 30), h(12), 'R-104', 'i07', 38],
    ['b08', 'FIN 201', 'Financial Management', 'BSBA 2A', 2, 3, TTH, h(8), h(9, 30), 'R-202', 'i04', 36],
    ['b09', 'GE 105', 'Readings in Philippine History', 'BSBA 2A', 2, 3, MWF, h(9), h(10), 'R-104', 'i07', 36],
    ['b10', 'ACC 201', 'Intermediate Accounting', 'BSBA 2A', 2, 3, MWF, h(15), h(16), 'R-202', 'i04', 36],
    ['b11', 'MKT 201', 'Consumer Behavior', 'BSBA 2B', 2, 3, MWF, h(10), h(11), 'DABM-102', 'i03', 35],
    ['b12', 'FIN 201', 'Financial Management', 'BSBA 2B', 2, 3, TTH, h(10), h(11, 30), 'DABM-102', 'i04', 35],
    ['b13', 'GE 105', 'Readings in Philippine History', 'BSBA 2B', 2, 3, MWF, h(13), h(14), 'R-104', 'i07', 35],
    ['b14', 'HRM 301', 'Human Resource Management', 'BSBA 3A', 3, 3, TTH, h(9), h(10, 30), 'DABM-103', 'i05', 32],
    ['b15', 'MKT 301', 'Marketing Strategy', 'BSBA 3A', 3, 3, TTH, h(13), h(14, 30), 'DABM-102', 'i03', 32],
    ['b16', 'BA 305', 'Business Analytics', 'BSBA 3A', 3, 3, MWF, h(14), h(15), 'LAB1', 'i06', 32, true],
    ['b17', 'BA 305', 'Business Analytics', 'BSBA 3B', 3, 3, MWF, h(10), h(11), 'LAB1', 'i05', 30, true],
    ['b18', 'MKT 301', 'Marketing Strategy', 'BSBA 3B', 3, 3, TTH, h(10, 30), h(12), 'DABM-103', 'i06', 30],
    ['b19', 'BM 401', 'Strategic Business Management', 'BSBA 4A', 4, 3, TTH, h(8), h(9, 30), 'DABM-101', 'i02', 28],
    ['b20', 'BM 499', 'Business Research and Capstone', 'BSBA 4A', 4, 3, MWF, h(13), h(14), 'DABM-103', 'i05', 28],
  ]),
  partners: [
    { name: 'Department of Physical Science & Mathematics (CFMS)', email: 'andrew.santiago@msunaawan.edu.ph' },
    { name: 'Department of Languages & Humanities (CSSH)', email: 'lourdes.garcia@msunaawan.edu.ph' },
    { name: 'Department of Information Technology', email: 'vivian.alfonso@msunaawan.edu.ph' },
    { name: 'Department of Hospitality Management', email: 'teresita.domingo@msunaawan.edu.ph' },
  ],
  seedLink: { dept: 'Physical Science & Mathematics', email: 'andrew.santiago@msunaawan.edu.ph', version: 'Published v2', access: 'View only', expires: '7 Dec 2026', url: 'https://escheduler.msunaawan.edu.ph/ext/cbit-v2-ma01', sentAt: '8:35 AM' },
}

// ───────── DHM · Hospitality Management (BSHM) ─────────
const DHM: DeptData = {
  code: 'DHM',
  name: 'Hospitality Management',
  defaultBlock: 'BSHM 2A',
  instructors: [
    { id: 'i01', name: 'Domingo, Teresita G.', role: 'Chairperson', maxUnits: 9 },
    { id: 'i02', name: 'Rivera, Tomas B.', role: 'Instructor I', maxUnits: 18 },
    { id: 'i03', name: 'Bautista, Julia S.', role: 'Asst. Professor I', maxUnits: 18 },
    { id: 'i04', name: 'Castro, Henry D.', role: 'Instructor II', maxUnits: 18 },
    { id: 'i05', name: 'Mercado, Sofia H.', role: 'Instructor I', maxUnits: 18 },
    { id: 'i06', name: 'Tan, Angelica R.', role: 'Instructor I', maxUnits: 18 },
    { id: 'i07', name: 'Ramos, Elena V.', role: 'Instructor I', maxUnits: 18 },
  ],
  rooms: [
    { id: 'DHM-101', name: 'DHM-101', capacity: 40, type: 'Lecture' },
    { id: 'DHM-102', name: 'DHM-102', capacity: 40, type: 'Lecture' },
    { id: 'R-104', name: 'R-104', capacity: 45, type: 'Lecture' },
    { id: 'R-202', name: 'R-202', capacity: 45, type: 'Lecture' },
    { id: 'KLAB', name: 'Kitchen Lab', capacity: 40, type: 'Lab' },
    { id: 'SLAB', name: 'Service & Bar Lab', capacity: 40, type: 'Lab' },
  ],
  qualifications: {
    i01: ['HM 101', 'HM 102'],
    i02: ['HM 102', 'FBS 201', 'FBS 301'],
    i03: ['HM 101', 'HM 201', 'HM 310', 'HM 401', 'HM 499'],
    i04: ['TM 301', 'HM 310', 'HM 401', 'HM 499'],
    i05: ['CA 101', 'FBS 201', 'HM 102'],
    i06: ['HM 101', 'HM 201', 'TM 301', 'FBS 301', 'HM 310'],
    i07: ['GE 101', 'GE 105'],
  },
  baseUnits: { i01: 6, i02: 6, i03: 6, i04: 9, i05: 6, i06: 9, i07: 3 },
  sections: build([
    ['h01', 'HM 101', 'Introduction to Hospitality Management', 'BSHM 1A', 1, 3, MWF, h(8), h(9), 'DHM-101', 'i03', 39],
    ['h02', 'HM 102', 'Safety, Sanitation and Hygiene', 'BSHM 1A', 1, 3, MWF, h(10), h(11), 'DHM-101', 'i02', 39],
    ['h03', 'GE 101', 'Understanding the Self', 'BSHM 1A', 1, 3, TTH, h(9), h(10, 30), 'R-104', 'i07', 39],
    ['h04', 'CA 101', 'Kitchen Essentials and Basic Food Preparation', 'BSHM 1A', 1, 3, TTH, h(13), h(16), 'KLAB', 'i05', 39, true],
    ['h05', 'HM 101', 'Introduction to Hospitality Management', 'BSHM 1B', 1, 3, MWF, h(9), h(10), 'DHM-102', 'i01', 36],
    ['h06', 'GE 101', 'Understanding the Self', 'BSHM 1B', 1, 3, TTH, h(10, 30), h(12), 'R-104', 'i07', 36],
    ['h07', 'CA 101', 'Kitchen Essentials and Basic Food Preparation', 'BSHM 1B', 1, 3, MWF, h(13), h(15), 'KLAB', 'i05', 36, true],
    ['h08', 'HM 201', 'Hospitality Operations', 'BSHM 2A', 2, 3, TTH, h(8), h(9, 30), 'DHM-102', 'i03', 34],
    ['h09', 'GE 105', 'Readings in Philippine History', 'BSHM 2A', 2, 3, MWF, h(9), h(10), 'R-104', 'i07', 34],
    ['h10', 'FBS 201', 'Food and Beverage Service', 'BSHM 2A', 2, 3, MWF, h(14), h(15), 'SLAB', 'i02', 34, true],
    ['h11', 'HM 201', 'Hospitality Operations', 'BSHM 2B', 2, 3, MWF, h(10), h(11), 'DHM-102', 'i06', 32],
    ['h12', 'GE 105', 'Readings in Philippine History', 'BSHM 2B', 2, 3, MWF, h(13), h(14), 'R-104', 'i07', 32],
    ['h13', 'FBS 201', 'Food and Beverage Service', 'BSHM 2B', 2, 3, MWF, h(16), h(17), 'SLAB', 'i05', 32, true],
    ['h14', 'TM 301', 'Tourism Management', 'BSHM 3A', 3, 3, TTH, h(9), h(10, 30), 'DHM-101', 'i04', 30],
    ['h15', 'HM 310', 'Events Management', 'BSHM 3A', 3, 3, TTH, h(13), h(14, 30), 'DHM-102', 'i06', 30],
    ['h16', 'FBS 301', 'Bar and Beverage Management', 'BSHM 3A', 3, 3, MWF, h(8), h(9), 'SLAB', 'i02', 30, true],
    ['h17', 'HM 401', 'Hospitality Strategic Management', 'BSHM 4A', 4, 3, MWF, h(13), h(14), 'DHM-102', 'i04', 26],
    ['h18', 'HM 499', 'Practicum Seminar', 'BSHM 4A', 4, 3, TTH, h(10, 30), h(12), 'DHM-101', 'i03', 26],
  ]),
  partners: [
    { name: 'Department of Physical Science & Mathematics (CFMS)', email: 'andrew.santiago@msunaawan.edu.ph' },
    { name: 'Department of Languages & Humanities (CSSH)', email: 'lourdes.garcia@msunaawan.edu.ph' },
    { name: 'Department of Information Technology', email: 'vivian.alfonso@msunaawan.edu.ph' },
    { name: 'Department of Business Administration', email: 'roberto.navarro@msunaawan.edu.ph' },
  ],
  seedLink: { dept: 'Languages & Humanities', email: 'lourdes.garcia@msunaawan.edu.ph', version: 'Published v2', access: 'View only', expires: '7 Dec 2026', url: 'https://escheduler.msunaawan.edu.ph/ext/cbit-v2-lh01', sentAt: '8:35 AM' },
}

export const DEPARTMENTS: Record<string, DeptData> = { DIT, DABM, DHM }