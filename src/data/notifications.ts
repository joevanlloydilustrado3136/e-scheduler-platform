import type { Role } from '../types'

export interface Note {
  id: string
  role: Role
  department?: string
  kind: string
  title: string
  detail: string
  time: string
  tone: 'blue' | 'amber' | 'green' | 'slate' | 'red'
  change?: { from: string; to: string }
  link?: { label: string; to: string }
  unread: boolean
}

export const notes: Note[] = [
  // ---------- Student ----------
  {
    id: 's1', role: 'student', kind: 'ROOM CHANGE', tone: 'blue', unread: true,
    title: 'IT 312 has a new classroom',
    detail: 'Database Management Systems · Tue & Thu, 10:00 AM – 12:00 PM',
    time: 'Today · 8:45 AM',
    change: { from: 'CL 1 · CBIT Building, 1st floor', to: 'DIT-201 · DIT Building, 2nd floor' },
  },
  {
    id: 's2', role: 'student', kind: 'TIME CHANGE', tone: 'amber', unread: true,
    title: 'IT 313 now starts at 1:00 PM',
    detail: 'Networking 2 · Monday · BSIT 3A',
    time: 'Yesterday · 3:10 PM',
    change: { from: '12:00 PM – 2:00 PM', to: '1:00 PM – 3:00 PM' },
  },
  {
    id: 's3', role: 'student', kind: 'SCHEDULE CHANGE', tone: 'blue', unread: true,
    title: 'IT 314 has a new time',
    detail: 'Systems Analysis & Design · Wednesday & Friday',
    time: 'Yesterday · 11:20 AM',
    change: { from: 'Wed 10:00a–12:00p', to: 'Wed 8:00a–10:00a' },
  },
  {
    id: 's4', role: 'student', kind: 'SCHEDULE PUBLISHED', tone: 'green', unread: false,
    title: 'Your 1st semester schedule is ready',
    detail: 'Published Nov 9, 2026 · 7 subjects · BSIT 3A',
    time: 'Nov 9, 2026',
    link: { label: 'View schedule →', to: '/student/schedule' },
  },
  {
    id: 's5', role: 'student', kind: 'ANNOUNCEMENT', tone: 'slate', unread: false,
    title: 'Check your schedule before heading to class.',
    detail: 'Any published changes will appear here. For conflicts, contact the CBIT office.',
    time: 'Nov 9, 2026',
  },

  // ---------- Faculty ----------
  {
    id: 'f1', role: 'faculty', kind: 'SCHEDULE PUBLISHED', tone: 'green', unread: true,
    title: 'Schedule published',
    detail: 'Semester 1 is ready to view.',
    time: 'Today · 7:30 AM',
    link: { label: 'View schedule →', to: '/faculty/schedule' },
  },
  {
    id: 'f2', role: 'faculty', kind: 'ROOM CHANGE', tone: 'blue', unread: true,
    title: 'Room change',
    detail: 'CC 202 · Mon, 10:00 – 11:00 AM',
    time: 'Yesterday · 3:15 PM',
    change: { from: 'CL 1', to: 'CL 2' },
  },
  {
    id: 'f3', role: 'faculty', kind: 'ASSIGNMENT UPDATED', tone: 'amber', unread: true,
    title: 'Teaching assignment updated',
    detail: 'CS 301 was added to Friday, 10:00 – 11:00 AM.',
    time: 'Nov 6 · 10:00 AM',
  },
  {
    id: 'f4', role: 'faculty', kind: 'TIME CHANGE', tone: 'slate', unread: false,
    title: 'Time change',
    detail: 'IT 203 moved to 8:00 – 9:00 AM.',
    time: 'Nov 5',
  },
  {
    id: 'f5', role: 'faculty', kind: 'DRAFT SHARED', tone: 'amber', unread: false,
    title: 'Draft v2 shared for your review',
    detail: 'Preview it and add remarks before the Chairperson publishes.',
    time: 'Nov 9 · 4:30 PM',
    link: { label: 'Preview draft →', to: '/faculty/unpublished' },
  },

  // ---------- Chairperson ----------
  {
    id: 'c1', role: 'chairperson', kind: 'CONFLICT', tone: 'red', unread: true,
    title: 'Conflict detected in Draft v3',
    detail: 'C-301 room overlap: IT 201 · 2B and GE 105.',
    time: 'Today · 8:42 AM',
    link: { label: 'Open Scheduling →', to: '/chairperson/scheduling' },
  },
  {
    id: 'c2', role: 'chairperson', kind: 'FTL', tone: 'amber', unread: true,
    title: 'FTL v2 is pending review by the Dean',
    detail: 'Publication stays live while the Dean reviews.',
    time: 'Yesterday · 2:10 PM',
    link: { label: 'Open Teaching loads →', to: '/chairperson/teaching-loads' },
  },
  {
    id: 'c3', role: 'chairperson', kind: 'REMARK', tone: 'blue', unread: false,
    title: 'A faculty member sent a remark on Draft v3',
    detail: 'Review it before you publish the schedule.',
    time: 'Nov 8 · 5:05 PM',
  },

  // ---------- Dean ----------
  {
    id: 'd1', role: 'dean', kind: 'FTL', tone: 'amber', unread: true,
    title: 'FTL submitted by the DIT Chairperson',
    detail: 'Faculty teaching load v2 · 12 faculty · 180 units.',
    time: 'Today · 9:10 AM',
    link: { label: 'Review →', to: '/dean/pending-approvals' },
  },
  {
    id: 'd2', role: 'dean', kind: 'FTL', tone: 'amber', unread: true,
    title: 'FTL submitted by the DABM Chairperson',
    detail: 'Faculty teaching load v1 · 9 faculty · 126 units.',
    time: 'Yesterday · 4:40 PM',
    link: { label: 'Review →', to: '/dean/pending-approvals' },
  },
  {
    id: 'd3', role: 'dean', kind: 'FTL', tone: 'amber', unread: true,
    title: 'FTL submitted by the DHM Chairperson',
    detail: 'Faculty teaching load v1 · 7 faculty · 98 units.',
    time: 'Nov 8 · 1:30 PM',
    link: { label: 'Review →', to: '/dean/pending-approvals' },
  },
  {
    id: 'd4', role: 'dean', kind: 'OVERRIDE', tone: 'slate', unread: false,
    title: 'Schedule override recorded',
    detail: 'BSIT override request was submitted successfully.',
    time: 'Nov 5',
  },
]