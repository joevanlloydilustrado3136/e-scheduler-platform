import { Outlet } from 'react-router-dom'
import { ChairProvider } from './ChairProvider'
import { useAuth } from '../context/AuthContext'

/** Layout route: gives all Chairperson pages one shared schedule state. */
export function ChairState() {
  const { user } = useAuth()
  return (
    <ChairProvider key={user?.id}>
      <Outlet />
    </ChairProvider>
  )
}