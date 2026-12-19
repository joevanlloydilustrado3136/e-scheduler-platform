// Session helpers: inactivity timeout (NFR-S04) and persistent sign-in lockout (NFR-S05).
// Everything is stored in the browser because this prototype has no backend.

export const IDLE_LIMIT_MS = 30 * 60 * 1000 // 30 minutes without activity

const ACTIVITY_KEY = 'escheduler_last_activity'
const TIMEOUT_FLAG = 'escheduler_timed_out'
const ATTEMPTS_KEY = 'escheduler:v1:login-attempts'

export type Attempt = { count: number; lockedUntil: number }

// ---------- Inactivity ----------

export function touchActivity(now: number = Date.now()) {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(now))
  } catch {
    /* storage unavailable */
  }
}

export function lastActivity(): number | null {
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    const value = raw ? Number(raw) : NaN
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

export function clearActivity() {
  try {
    localStorage.removeItem(ACTIVITY_KEY)
  } catch {
    /* storage unavailable */
  }
}

export function isSessionExpired(now: number = Date.now()): boolean {
  const last = lastActivity()
  return last !== null && now - last > IDLE_LIMIT_MS
}

export function flagTimedOut() {
  try {
    sessionStorage.setItem(TIMEOUT_FLAG, '1')
  } catch {
    /* storage unavailable */
  }
}

export function clearTimedOut() {
  try {
    sessionStorage.removeItem(TIMEOUT_FLAG)
  } catch {
    /* storage unavailable */
  }
}

export function wasTimedOut(): boolean {
  try {
    return sessionStorage.getItem(TIMEOUT_FLAG) === '1'
  } catch {
    return false
  }
}

// ---------- Sign-in attempts ----------

export function readAttempts(): Record<string, Attempt> {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY)
    return raw ? (JSON.parse(raw) as Record<string, Attempt>) : {}
  } catch {
    return {}
  }
}

export function writeAttempts(all: Record<string, Attempt>) {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all))
  } catch {
    /* storage unavailable */
  }
}