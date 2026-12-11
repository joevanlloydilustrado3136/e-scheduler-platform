export type FtlStatus = 'Pending' | 'Approved' | 'Declined'

export interface Ftl {
  id: string
  ref: string
  faculty: string
  department: string
  ay: string
  semester: string
  submitted: string // YYYY-MM-DD
  status: FtlStatus
  units: number
  subjects: number
  decisionNote?: string
}

const row = (
  n: number,
  faculty: string,
  department: string,
  submitted: string,
  status: FtlStatus,
  units = 18,
  subjects = 6,
): Ftl => ({
  id: `ftl${n}`,
  ref: `FTL-2026-${String(n).padStart(3, '0')}`,
  faculty,
  department,
  ay: '2026–2027',
  semester: '1st Semester',
  submitted,
  status,
  units,
  subjects,
})

// 25 records: 12 pending, 10 approved, 3 declined. The counters on the Dean pages are computed from this list.
export const seedFtl: Ftl[] = [
  row(46, 'Maria L. Santos', 'Information Technology', '2026-11-10', 'Pending'),
  row(45, 'James R. Dela Cruz', 'Information Technology', '2026-11-10', 'Pending'),
  row(44, 'Rafael B. Lim', 'Information Technology', '2026-11-09', 'Approved'),
  row(43, 'Carlo M. Reyes', 'Business Administration', '2026-11-09', 'Declined'),
  row(42, 'Lea P. Mendoza', 'Information Technology', '2026-11-08', 'Approved'),
  row(41, 'Ana P. Villanueva', 'Information Technology', '2026-11-06', 'Pending'),
  row(40, 'Nina A. Torres', 'Information Technology', '2026-11-06', 'Pending'),
  row(39, 'Paolo C. Garcia', 'Business Administration', '2026-11-06', 'Pending'),
  row(38, 'Elena R. Ramos', 'Business Administration', '2026-11-07', 'Pending'),
  row(37, 'Luis T. Navarro', 'Information Technology', '2026-11-07', 'Pending'),
  row(36, 'Grace M. Aquino', 'Business Administration', '2026-11-08', 'Pending'),
  row(35, 'Mario G. Flores', 'Information Technology', '2026-11-04', 'Approved'),
  row(34, 'Sofia H. Mercado', 'Hospitality Management', '2026-11-04', 'Declined'),
  row(33, 'Tomas B. Rivera', 'Hospitality Management', '2026-11-05', 'Pending'),
  row(32, 'Julia S. Bautista', 'Hospitality Management', '2026-11-05', 'Pending'),
  row(31, 'Henry D. Castro', 'Hospitality Management', '2026-11-05', 'Pending'),
  row(30, 'Irene F. Salazar', 'Business Administration', '2026-11-05', 'Pending'),
  row(29, 'Oscar J. Pineda', 'Information Technology', '2026-11-03', 'Approved'),
  row(28, 'Diana K. Soriano', 'Business Administration', '2026-11-03', 'Declined'),
  row(27, 'Ramon E. Valdez', 'Hospitality Management', '2026-11-02', 'Approved'),
  row(26, 'Teresa N. Ocampo', 'Information Technology', '2026-11-02', 'Approved'),
  row(25, 'Victor A. Lazaro', 'Business Administration', '2026-10-30', 'Approved'),
  row(24, 'Beatriz C. Mina', 'Hospitality Management', '2026-10-29', 'Approved'),
  row(23, 'Felix O. Abad', 'Information Technology', '2026-10-28', 'Approved'),
  row(22, 'Gina V. Cruz', 'Business Administration', '2026-10-27', 'Approved'),
]