import type { ComponentType } from 'react'
import NotificationsPage from '../pages/NotificationsPage'

// Owner: Member B (Dean pages). Add one line per finished page, for example:
//   import DeanDashboard from '../pages/dean/Dashboard'
//   '/dean/dashboard': DeanDashboard,
export const deanRoutes: Record<string, ComponentType> = {
  '/dean/notifications': NotificationsPage,
}