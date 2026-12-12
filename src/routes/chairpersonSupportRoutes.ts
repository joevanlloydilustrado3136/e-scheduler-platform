import type { ComponentType } from 'react'
import FacultySections from '../pages/chairperson/FacultySections'

// Owner: Member A (Dashboard, Faculty & sections, Rooms, Prospectus).
// Add one line per finished page, for example:
//   import FacultySections from '../pages/chairperson/FacultySections'
//   '/chairperson/faculty': FacultySections,

export const chairpersonSupportRoutes: Record<string, ComponentType> = {
  '/chairperson/faculty': FacultySections
}