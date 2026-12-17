import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ChairProvider } from './ChairProvider'

/** Layout route: gives all Chairperson pages one shared schedule state, scoped to the chairperson's department. */
export function ChairState() {
  const { user } = useAuth()
  const dept = user?.department ?? 'DIT'
  return (
    <ChairProvider key={user?.id ?? dept} dept={dept} chairName={user?.name ?? 'Chairperson'}>
      <Outlet />
    </ChairProvider>
  )
}