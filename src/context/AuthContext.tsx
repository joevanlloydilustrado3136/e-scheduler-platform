import { createContext, useContext, useState, type ReactNode } from 'react'
import type { User } from '../types'
import { findByEmail, findById } from '../data/mockUsers'

const KEY = 'escheduler_session'
const MAX_ATTEMPTS = 5
const LOCK_MS = 15 * 60 * 1000
const attempts: Record<string, { count: number; lockedUntil: number }> = {}

type LoginResult = { ok: true; user: User } | { ok: false; error: string }

interface AuthCtx {
  user: User | null
  login: (email: string, password: string) => LoginResult
  logout: () => void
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

  const login = (email: string, password: string): LoginResult => {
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
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* storage unavailable */
    }
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}