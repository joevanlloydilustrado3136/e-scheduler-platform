import type { User } from '../types'

export const users: User[] = [
  { id: 'u1', name: 'Vivian B. Alfonso', email: 'vivian.alfonso@msunaawan.edu.ph', password: 'Demo@1234', role: 'chairperson', college: 'CBIT', department: 'DIT' },
  { id: 'u2', name: 'Lilibeth P. Coronel', email: 'lilibeth.coronel@msunaawan.edu.ph', password: 'Demo@1234', role: 'dean', college: 'CBIT' },
  { id: 'u3', name: 'Maria B. Clara', email: 'maria.clara@msunaawan.edu.ph', password: 'Demo@1234', role: 'faculty', college: 'CBIT', department: 'DIT' },
  { id: 'u4', name: 'Juan Dela D. Cruz', email: 'juan.delacruz@msunaawan.edu.ph', password: 'Demo@1234', role: 'student', college: 'CBIT', department: 'DIT', program: 'BSIT 3A' },
]

export const findByEmail = (email: string) =>
  users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())

export const findById = (id: string) => users.find((u) => u.id === id)
