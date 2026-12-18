
/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { notes, type Note } from '../data/notifications'
import type { Role } from '../types'

export type NoteView = Note & { isUnread: boolean }

type NewNote = Pick<
  Note,
  'role' | 'kind' | 'title' | 'detail' | 'tone' | 'link'
> & {
  department?: string
}

interface NotificationsCtx {
  list: (role: Role, department?: string) => NoteView[]
  unread: (role: Role, department?: string) => number
  markRead: (id: string) => void
  markAllRead: (role: Role, department?: string) => void
  push: (note: NewNote) => void
}

const STORAGE_KEY = 'escheduler:v1:notifications'
const READ_KEY = 'escheduler:v1:notifications-read'
const UPDATE_EVENT = 'escheduler:notifications-updated'

const NotificationsContext = createContext<NotificationsCtx | null>(null)

function loadNotes(): Note[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value ? (JSON.parse(value) as Note[]) : []
  } catch {
    return []
  }
}

function loadReadIds(): string[] {
  try {
    const value = localStorage.getItem(READ_KEY)
    return value ? (JSON.parse(value) as string[]) : []
  } catch {
    return []
  }
}

function normalizeDepartment(value?: string) {
  return value?.trim().toLowerCase().replace(/\s+/g, ' ') ?? ''
}

function departmentMatches(
  noteDepartment?: string,
  userDepartment?: string,
) {
  if (!noteDepartment || !userDepartment) return true

  return (
    normalizeDepartment(noteDepartment) ===
    normalizeDepartment(userDepartment)
  )
}

export function NotificationsProvider({
  children,
}: {
  children: ReactNode
}) {
  const [readIds, setReadIds] = useState<Set<string>>(
    () => new Set(loadReadIds()),
  )

  const [extra, setExtra] = useState<Note[]>(loadNotes)

  useEffect(() => {
    const sync = () => {
      setExtra(loadNotes())
      setReadIds(new Set(loadReadIds()))
    }

    window.addEventListener('storage', sync)
    window.addEventListener(UPDATE_EVENT, sync)

    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener(UPDATE_EVENT, sync)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(extra))
    } catch {
      // Storage blocked or full.
    }
  }, [extra])

  useEffect(() => {
    try {
      localStorage.setItem(READ_KEY, JSON.stringify([...readIds]))
    } catch {
      // Storage blocked or full.
    }
  }, [readIds])

  const value = useMemo<NotificationsCtx>(() => {
    const all = [...extra, ...notes]

    const matches = (
      note: Note,
      role: Role,
      department?: string,
    ) =>
      note.role === role &&
      departmentMatches(note.department, department)

    const isUnread = (note: Note) =>
      note.unread && !readIds.has(note.id)

    return {
      list: (role, department) =>
        all
          .filter((note) => matches(note, role, department))
          .map((note) => ({
            ...note,
            isUnread: isUnread(note),
          })),

      unread: (role, department) =>
        all.filter(
          (note) =>
            matches(note, role, department) && isUnread(note),
        ).length,

      markRead: (id) => {
        setReadIds((previous) => {
          const next = new Set(previous)
          next.add(id)

          try {
            localStorage.setItem(READ_KEY, JSON.stringify([...next]))
          } catch {
            // Storage blocked or full.
          }

          return next
        })
      },

      markAllRead: (role, department) => {
        const matching = all
          .filter((note) => matches(note, role, department))
          .map((note) => note.id)

        setReadIds((previous) => {
          const next = new Set(previous)

          matching.forEach((id) => next.add(id))

          try {
            localStorage.setItem(READ_KEY, JSON.stringify([...next]))
          } catch {
            // Storage blocked or full.
          }

          return next
        })
      },

      push: (note) => {
        const created: Note = {
          ...note,
          id: `x${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          time: 'Just now',
          unread: true,
        }

        // Save immediately so the notification is available
        // even when the Chairperson opens the account later.
        const current = loadNotes()
        const next = [created, ...current]

        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {
          // Storage blocked or full.
        }

        setExtra(next)

        // Refresh other notification views in this browser tab.
        window.dispatchEvent(new Event(UPDATE_EVENT))
      },
    }
  }, [readIds, extra])

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationsContext)

  if (!context) {
    throw new Error(
      'useNotifications must be used inside NotificationsProvider',
    )
  }

  return context
}
