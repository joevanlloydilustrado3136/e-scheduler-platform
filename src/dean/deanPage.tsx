import type { ReactElement } from 'react'
import Dashboard from './pages/Dashboard'
import FTLList from './pages/FTLList'
import ScheduleOverride from './pages/ScheduleOverride'

/** Dean page for a nav item, matched by label (so it follows your navigation config). */
export function deanPage(label: string): ReactElement | undefined {
  if (/dashboard/i.test(label)) return <Dashboard />
  if (/pending/i.test(label)) return <FTLList mode="pending" />
  if (/completed/i.test(label)) return <FTLList mode="completed" />
  if (/override/i.test(label)) return <ScheduleOverride />
  return undefined // notifications + profile keep your shared pages
}
