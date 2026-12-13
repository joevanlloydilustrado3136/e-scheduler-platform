import type { ComponentType } from 'react'
import FacultySections from '../pages/chairperson/FacultySections'
import Rooms from '../pages/chairperson/Rooms'
import Dashboard from '../pages/chairperson/Dashboard'
import Prospectus from '../pages/chairperson/Prospectus'
import Scheduling from '../pages/chairperson/Scheduling'

// Owner: Member A (Dashboard, Faculty & sections, Rooms, Prospectus).
// Add one line per finished page, for example:
//   import FacultySections from '../pages/chairperson/FacultySections'
//   '/chairperson/faculty': FacultySections,

export const chairpersonSupportRoutes: Record<string, ComponentType> = {
  '/chairperson/faculty': FacultySections,
    '/chairperson/rooms': Rooms,
    '/chairperson/dashboard': Dashboard,
    '/chairperson/prospectus': Prospectus,
    '/chairperson/scheduling': Scheduling
}