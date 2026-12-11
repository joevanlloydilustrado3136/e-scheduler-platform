import type { ComponentType } from 'react'
import NotificationsPage from '../pages/NotificationsPage'

// Owner: lead (Scheduling, Teaching loads). Member A uses chairpersonSupportRoutes.ts instead.
export const chairpersonRoutes: Record<string, ComponentType> = {
  '/chairperson/notifications': NotificationsPage,
}