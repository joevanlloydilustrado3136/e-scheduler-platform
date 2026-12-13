import { Outlet } from 'react-router-dom'
import type { Role } from '../types'
import { DeanProvider } from './DeanContext'
import ReviewPage from './pages/ReviewPage'

export { ReviewPage }

/** Wrap each role's routes with this; only the Dean gets the shared FTL state. */
export function RoleState({ role }: { role: Role }) {
  return role === 'dean' ? (
    <DeanProvider>
      <Outlet />
    </DeanProvider>
  ) : (
    <Outlet />
  )
}
