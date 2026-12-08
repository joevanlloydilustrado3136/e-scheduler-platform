import type { Role } from '../types'

export interface Portal {
  role: Role
  department: string
}

const KEY = 'escheduler_portal'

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

export function clearPortal() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
}