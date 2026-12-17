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
    window.addEventListener('escheduler:notifications-updated', sync)

    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('escheduler:notifications-updated', sync)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(extra))
  }, [extra])

  useEffect(() => {
    localStorage.setItem(READ_KEY, JSON.stringify([...readIds]))
  }, [readIds])

  const value = useMemo<NotificationsCtx>(() => {
    const all = [...extra, ...notes]

    const matches = (
      note: Note,
      role: Role,
      department?: string,
    ) =>
      note.role === role &&
      (!note.department ||
        !department ||
        note.department === department)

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

      markRead: (id) =>
        setReadIds((previous) => new Set(previous).add(id)),

      markAllRead: (role, department) =>
        setReadIds((previous) => {
          const next = new Set(previous)

          all
            .filter((note) => matches(note, role, department))
            .forEach((note) => next.add(note.id))

          return next
        }),

      push: (note) => {
        const created: Note = {
          ...note,
          id: `x${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          time: 'Just now',
          unread: true,
        }

        setExtra((previous) => [created, ...previous])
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