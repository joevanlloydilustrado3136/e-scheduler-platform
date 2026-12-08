import type { Role } from '../types'
import { roleHome } from './roles'

export interface Portal {
  role: Role
  department: string
}

const KEY = 'escheduler_portal'
const ENTERED = 'escheduler_entered'

export function getPortal(): Portal | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Portal) : null
  } catch {
    return null
  }
}

export function setPortal(p: Portal) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    /* storage unavailable */
  }
}

// true once the user has passed the "Signing you in" and "Welcome back" screens in this tab
export function hasEntered(): boolean {
  try {
    return sessionStorage.getItem(ENTERED) === '1'
  } catch {
    return false
  }
}

export function markEntered() {
  try {
    sessionStorage.setItem(ENTERED, '1')
  } catch {
    /* storage unavailable */
  }
}

// where to send a signed-in user: the transition screens first, then the dashboard
export function afterLoginPath(role: Role): string {
  return hasEntered() ? roleHome[role] : '/signing-in'
}

export function clearPortal() {
  try {
    sessionStorage.removeItem(KEY)
    sessionStorage.removeItem(ENTERED)
  } catch {
    /* storage unavailable */
  }
}