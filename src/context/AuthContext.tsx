import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Role, User } from '../types'
import { findByEmail, findById, saveProfile, updatePassword, type ProfilePrefs } from '../data/mockUsers'
import { roleLabel } from '../lib/roles'
import { clearPortal } from '../lib/portal'

const KEY = 'escheduler_session'
const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000
const attempts: Record<string, { count: number; lockedUntil: number }> = {}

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
    return id ? (findById(id) ?? null) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession)

  const login = (email: string, password: string, expected?: Expected): LoginResult => {
    const key = email.trim().toLowerCase()
    const a = attempts[key] ?? { count: 0, lockedUntil: 0 }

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
      attempts[key] = a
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

    attempts[key] = { count: 0, lockedUntil: 0 }
    setUser(found)
    try {
      localStorage.setItem(KEY, found.id)
    } catch {
      /* storage unavailable */
    }
    return { ok: true, user: found }
  }

  const logout = () => {
    setUser(null)
    clearPortal()
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* storage unavailable */
    }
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