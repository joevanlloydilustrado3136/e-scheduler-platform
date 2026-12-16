import { Outlet } from 'react-router-dom'
import { ChairProvider } from './ChairProvider'

/** Layout route: gives all Chairperson pages one shared schedule state. */
export function ChairState() {
  return (
    <ChairProvider>
      <Outlet />
    </ChairProvider>
  )
}
