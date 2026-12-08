import type { Role, User } from '../types'

export const roleHome: Record<Role, string> = {
  chairperson: '/chairperson/dashboard',
  dean: '/dean/dashboard',
  faculty: '/faculty/dashboard',
  student: '/student/schedule',
}

export const roleLabel: Record<Role, string> = {
  chairperson: 'Chairperson',
  dean: 'Dean',
  faculty: 'Faculty',
  student: 'Student',
}

export function badgeText(u: User): string {
  if (u.role === 'dean') return 'Dean · CBIT'
  if (u.role === 'student') return `Student · ${u.program}`
  return `${roleLabel[u.role]} · ${u.department}`
}