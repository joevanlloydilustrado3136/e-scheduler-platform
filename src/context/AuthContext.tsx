import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Role, User } from '../types'
import { findByEmail, findById, saveProfile, updatePassword, type ProfilePrefs } from '../data/mockUsers'
import { roleLabel } from '../lib/roles'
import { clearPortal } from '../lib/portal'
import {
  IDLE_LIMIT_MS,
  clearActivity,
  clearTimedOut,
  flagTimedOut,
  isSessionExpired,
  lastActivity,
  readAttempts,
  touchActivity,
  writeAttempts,
} from '../lib/session'

const KEY = 'escheduler_session'
const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000

// Events that count as user activity for the 30-minute inactivity timeout
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'] as const

type Expected = { role: Role; department?: string }
type LoginResult = { ok: true; user: User } | { ok: false; error: string }

interface AuthCtx {
  user: User | null
  login: (email: string, password: string, expected?: Expected) => LoginResult
  logout: () => void
  updateProfile: (changes: ProfilePrefs) => void
  changePassword: (newPassword: string) => void
}

const AuthContext = createContext<AuthCtx | null>(null)

function readSession(): User | null {
  try {
    const id = localStorage.getItem(KEY)
    if (!id) return null

    // A saved session that has been idle for more than 30 minutes is no longer valid
    if (isSessionExpired()) {
      localStorage.removeItem(KEY)
      clearActivity()
      flagTimedOut()
      return null
    }

    return findById(id) ?? null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession)

  // Ends the session but keeps the chosen portal, so the user lands back on the sign-in form
  const endSession = useCallback(() => {
    setUser(null)
    clearActivity()
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* storage unavailable */
    }
  }, [])

  // Sign the user out after 30 minutes without activity (NFR-S04)
  useEffect(() => {
    if (!user) return

    let timer = 0
    let lastWrite = 0

    function check() {
      if (isSessionExpired()) {
        flagTimedOut()
        endSession()
      } else {
        schedule()
      }
    }

    function schedule() {
      window.clearTimeout(timer)
      const last = lastActivity() ?? Date.now()
      const wait = Math.max(IDLE_LIMIT_MS - (Date.now() - last), 0) + 100
      timer = window.setTimeout(check, wait)
    }

    function onActivity() {
      const now = Date.now()
      if (now - lastWrite < 5000) return // save at most once every 5 seconds
      lastWrite = now
      touchActivity(now)
    }

    touchActivity()
    schedule()
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, onActivity, { passive: true }))

    return () => {
      window.clearTimeout(timer)
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, onActivity))
    }
  }, [user, endSession])

  const login = (email: string, password: string, expected?: Expected): LoginResult => {
    const key = email.trim().toLowerCase()
    const all = readAttempts()
    const a = all[key] ?? { count: 0, lockedUntil: 0 }

    if (a.lockedUntil > Date.now()) {
      return { ok: false, error: 'Too many attempts. Account locked for 15 minutes.' }
    }

    const found = findByEmail(key)
    if (!found || found.password !== password) {
      a.count += 1
      if (a.count >= MAX_ATTEMPTS) {
        a.lockedUntil = Date.now() + LOCK_MS
        a.count = 0
      }
      all[key] = a
      writeAttempts(all)
      return { ok: false, error: 'Authentication failed. Incorrect password or email.' }
    }

    // The portal choice is only a hint: the real account decides.
    if (expected) {
      if (found.role !== expected.role) {
        return { ok: false, error: `This account is not a ${roleLabel[expected.role]} account.` }
      }
      if (expected.role !== 'dean' && expected.department && found.department !== expected.department) {
        return { ok: false, error: `This account does not belong to ${expected.department}.` }
      }
    }

    all[key] = { count: 0, lockedUntil: 0 }
    writeAttempts(all)
    clearTimedOut()
    touchActivity()
    setUser(found)
    try {
      localStorage.setItem(KEY, found.id)
    } catch {
      /* storage unavailable */
    }
    return { ok: true, user: found }
  }

  const logout = () => {
    clearTimedOut()
    clearPortal()
    endSession()
  }

  // Re-read the account so every screen (sidebar, greeting) shows the new values at once
  const refresh = (id: string) => {
    const fresh = findById(id)
    if (fresh) setUser({ ...fresh })
  }

  const updateProfile = (changes: ProfilePrefs) => {
    if (!user) return
    saveProfile(user.id, changes)
    refresh(user.id)
  }

  const changePassword = (newPassword: string) => {
    if (!user) return
    updatePassword(user.id, newPassword)
    refresh(user.id)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, changePassword }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}