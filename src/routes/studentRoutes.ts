import type { ComponentType } from 'react'
import NotificationsPage from '../pages/NotificationsPage'
import MySchedule from '../pages/student/MySchedule'

// Owner: lead. To add a page: '/path': ComponentName
export const studentRoutes: Record<string, ComponentType> = {
  '/student/schedule': MySchedule,
  '/student/notifications': NotificationsPage,
}