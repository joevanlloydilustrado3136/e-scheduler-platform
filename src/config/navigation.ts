import type { Role } from '../types'

export interface NavItem {
  label: string
  path: string
  badge?: number
}

export const navByRole: Record<Role, NavItem[]> = {
  chairperson: [
    { label: 'Dashboard', path: '/chairperson/dashboard' },
    { label: 'Scheduling', path: '/chairperson/scheduling' },
    { label: 'Teaching loads', path: '/chairperson/teaching-loads' },
    { label: 'Faculty & sections', path: '/chairperson/faculty' },
    { label: 'Rooms', path: '/chairperson/rooms' },
    { label: 'Prospectus', path: '/chairperson/prospectus' },
    { label: 'Override Requests', path: '/chairperson/override-requests' },
    { label: 'Notifications', path: '/chairperson/notifications', badge: 2 },
  ],
  dean: [
    { label: 'Dashboard', path: '/dean/dashboard' },
    { label: 'Pending FTL Approvals', path: '/dean/pending-approvals' },
    { label: 'Completed FTL Approvals', path: '/dean/completed-approvals' },
    { label: 'Schedule Override', path: '/dean/schedule-override' },
    { label: 'Notifications', path: '/dean/notifications', badge: 3 },
  ],
  faculty: [
    { label: 'Dashboard', path: '/faculty/dashboard' },
    { label: 'My Teaching Schedule', path: '/faculty/schedule' },
    { label: 'Unpublished Schedules', path: '/faculty/unpublished' },
    { label: 'Notifications', path: '/faculty/notifications', badge: 3 },
  ],
  student: [
    { label: 'My Schedule', path: '/student/schedule' },
    { label: 'Notifications', path: '/student/notifications', badge: 3 },
  ],
}

export const profilePath: Record<Role, string> = {
  chairperson: '/chairperson/profile',
  dean: '/dean/profile',
  faculty: '/faculty/profile',
  student: '/student/profile',
}

export const accessNote: Record<Role, { title: string; text: string }> = {
  chairperson: {
    title: 'Chairperson access',
    text: 'Manage, generate and publish schedules. Review Dean override requests.',
  },
  dean: {
    title: 'Dean access',
    text: 'Review FTL submissions and schedule overrides for all CBIT departments.',
  },
  faculty: {
    title: 'View-only access',
    text: 'Assignments are managed by your Chairperson. Contact Chair for edits.',
  },
  student: {
    title: 'Student access',
    text: 'Published schedules only. Your schedule is read-only.',
  },
}