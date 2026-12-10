import type { User } from '../types'

const PASSWORD = 'Demo@1234' // mock data only; never use real passwords in frontend code

export const users: User[] = [
  // ---- Dean (all CBIT departments) ----
  { id: 'u2', name: 'Lilibeth P. Coronel', email: 'lilibeth.coronel@msunaawan.edu.ph', password: PASSWORD, role: 'dean', college: 'CBIT' },

  // ---- DIT: Information Technology ----
  { id: 'u1', name: 'Vivian B. Alfonso', email: 'vivian.alfonso@msunaawan.edu.ph', password: PASSWORD, role: 'chairperson', college: 'CBIT', department: 'DIT' },
  { id: 'u3', name: 'Maria B. Clara', email: 'maria.clara@msunaawan.edu.ph', password: PASSWORD, role: 'faculty', college: 'CBIT', department: 'DIT' },
  { id: 'u4', name: 'Juan Dela D. Cruz', email: 'juan.delacruz@msunaawan.edu.ph', password: PASSWORD, role: 'student', college: 'CBIT', department: 'DIT', program: 'BSIT 3A' },

  // ---- DABM: Accountancy and Business Management ----
  { id: 'u5', name: 'Roberto C. Navarro', email: 'roberto.navarro@msunaawan.edu.ph', password: PASSWORD, role: 'chairperson', college: 'CBIT', department: 'DABM' },
  { id: 'u7', name: 'Carlos M. Villanueva', email: 'carlos.villanueva@msunaawan.edu.ph', password: PASSWORD, role: 'faculty', college: 'CBIT', department: 'DABM' },
  { id: 'u8', name: 'Patricia Mae S. Lopez', email: 'patricia.lopez@msunaawan.edu.ph', password: PASSWORD, role: 'student', college: 'CBIT', department: 'DABM', program: 'BSBA 2A' },

  // ---- DHM: Hospitality Management ----
  { id: 'u6', name: 'Teresita G. Domingo', email: 'teresita.domingo@msunaawan.edu.ph', password: PASSWORD, role: 'chairperson', college: 'CBIT', department: 'DHM' },
  { id: 'u9', name: 'Angelica R. Tan', email: 'angelica.tan@msunaawan.edu.ph', password: PASSWORD, role: 'faculty', college: 'CBIT', department: 'DHM' },
  { id: 'u10', name: 'Miguel Angelo T. Bautista', email: 'miguel.bautista@msunaawan.edu.ph', password: PASSWORD, role: 'student', college: 'CBIT', department: 'DHM', program: 'BSHM 3A' },
]

// ---------- Saved profile changes (mock only: kept in this browser) ----------
const PROFILE_KEY = 'escheduler_profiles'

export interface ProfilePrefs {
  name?: string
  year?: string
  semester?: string
}

function readProfiles(): Record<string, ProfilePrefs> {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, ProfilePrefs>) : {}
  } catch {
    return {}
  }
}

// Apply the names saved earlier, so they survive a page refresh
const savedProfiles = readProfiles()
for (const u of users) {
  const savedName = savedProfiles[u.id]?.name
  if (savedName) u.name = savedName
}

export const getProfilePrefs = (id: string): ProfilePrefs => readProfiles()[id] ?? {}

export function saveProfile(id: string, changes: ProfilePrefs) {
  const all = readProfiles()
  all[id] = { ...all[id], ...changes }
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(all))
  } catch {
    /* storage unavailable */
  }
  const u = users.find((x) => x.id === id)
  if (u && changes.name) u.name = changes.name
}

export const findByEmail = (email: string) =>
  users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())

export const findById = (id: string) => users.find((u) => u.id === id)

// Mock only: the new password lasts until the page is reloaded
export function updatePassword(id: string, newPassword: string) {
  const u = users.find((x) => x.id === id)
  if (u) u.password = newPassword
}