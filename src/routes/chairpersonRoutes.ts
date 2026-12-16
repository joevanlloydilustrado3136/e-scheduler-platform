import type { ComponentType } from 'react'
import NotificationsPage from '../pages/NotificationsPage'
import Scheduling from '../chairperson/pages/Scheduling'
import TeachingLoads from '../chairperson/pages/TeachingLoads'

// Owner: lead (Scheduling, Teaching loads). Member A uses chairpersonSupportRoutes.ts instead.
export const chairpersonRoutes: Record<string, ComponentType> = {
  '/chairperson/scheduling': Scheduling,
  '/chairperson/teaching-loads': TeachingLoads,
  '/chairperson/notifications': NotificationsPage,
}