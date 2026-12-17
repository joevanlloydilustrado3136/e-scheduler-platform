
import type { ComponentType } from 'react'

import NotificationsPage from '../pages/NotificationsPage'

import Scheduling from '../chairperson/pages/Scheduling'
import TeachingLoads from '../chairperson/pages/TeachingLoads'
import OverrideRequests from '../chairperson/pages/OverrideRequests'

export const chairpersonRoutes: Record<string, ComponentType> = {
  '/chairperson/scheduling': Scheduling,

  '/chairperson/teaching-loads': TeachingLoads,

  '/chairperson/notifications': NotificationsPage,

  '/chairperson/override-requests': OverrideRequests,
}
