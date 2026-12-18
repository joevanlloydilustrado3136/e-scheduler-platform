import type { ReactElement } from 'react'
import Dashboard from './pages/Dashboard'
import FTLList from './pages/FTLList'
import OverrideScheduling from './pages/OverrideScheduling'

export function deanPage(label: string): ReactElement | undefined {
  if (/dashboard/i.test(label)) return <Dashboard />

  if (/pending/i.test(label)) {
    return <FTLList mode="pending" />
  }

  if (/completed/i.test(label)) {
    return <FTLList mode="completed" />
  }

  if (/override/i.test(label)) {
    return <OverrideScheduling />
  }

  return undefined
}