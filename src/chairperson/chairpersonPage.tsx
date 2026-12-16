import type { ReactElement } from 'react'
import Scheduling from './pages/Scheduling'
import TeachingLoads from './pages/TeachingLoads'

/** Chairperson page for a nav item, matched by label (follows your navigation config). */
export function chairpersonPage(label: string): ReactElement | undefined {
  if (/scheduling/i.test(label)) return <Scheduling />
  if (/teaching/i.test(label)) return <TeachingLoads />
  return undefined // Dashboard, Faculty & sections, Rooms, Prospectus, Notifications: unchanged
}
