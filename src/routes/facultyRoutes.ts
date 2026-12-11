import type { ComponentType } from 'react'
import FacultyDashboard from '../pages/faculty/Dashboard'
import TeachingSchedule from '../pages/faculty/TeachingSchedule'
import Unpublished from '../pages/faculty/Unpublished'
import NotificationsPage from '../pages/NotificationsPage'

// Owner: lead.
export const facultyRoutes: Record<string, ComponentType> = {
  '/faculty/dashboard': FacultyDashboard,
  '/faculty/schedule': TeachingSchedule,
  '/faculty/unpublished': Unpublished,
  '/faculty/notifications': NotificationsPage,
}