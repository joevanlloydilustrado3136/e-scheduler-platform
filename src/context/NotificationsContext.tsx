import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { notes, type Note } from '../data/notifications'
import type { Role } from '../types'

export type NoteView = Note & { isUnread: boolean }

interface NotificationsCtx {
  list: (role: Role) => NoteView[]
  unread: (role: Role) => number
  markRead: (id: string) => void
  markAllRead: (role: Role) => void
}

const NotificationsContext = createContext<NotificationsCtx | null>(null)

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [readIds, setReadIds] = useState<Set<string>>(new Set())

  const value = useMemo<NotificationsCtx>(() => {
    const isUnread = (n: Note) => n.unread && !readIds.has(n.id)
    return {
      list: (role) => notes.filter((n) => n.role === role).map((n) => ({ ...n, isUnread: isUnread(n) })),
      unread: (role) => notes.filter((n) => n.role === role && isUnread(n)).length,
      markRead: (id) => setReadIds((prev) => new Set(prev).add(id)),
      markAllRead: (role) =>
        setReadIds((prev) => {
          const next = new Set(prev)
          notes.filter((n) => n.role === role).forEach((n) => next.add(n.id))
          return next
        }),
    }
  }, [readIds])

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  if (!ctx) throw new Error('useNotifications must be used inside NotificationsProvider')
  return ctx
}