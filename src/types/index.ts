export type Role = 'student' | 'faculty' | 'chairperson' | 'dean'

export interface User {
  id: string
  name: string
  email: string
  password: string // mock data only; a real system never keeps this in the frontend
  role: Role
  college: string
  department?: string
  program?: string
}