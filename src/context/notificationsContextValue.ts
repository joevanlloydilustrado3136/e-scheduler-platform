
import { createContext } from 'react'
import type { Note } from '../data/notifications'
import type { Role } from '../types'

export type NoteView = Note & { isUnread: boolean }

export type NewNote = Pick<
  Note,
  'role' | 'kind' | 'title' | 'detail' | 'tone' | 'link'
> & {
  department?: string
}

export interface NotificationsCtx {
  list: (role: Role, department?: string) => NoteView[]
  unread: (role: Role, department?: string) => number
  markRead: (id: string) => void
  markAllRead: (role: Role, department?: string) => void
  push: (note: NewNote) => void
}

export const NotificationsContext =
  createContext<NotificationsCtx | null>(null)
