import { createContext, useContext } from 'react'

import type {
  AuditEntry,
  Conflict,
  DraftVersion,
  Instructor,
  Room,
  Section,
  Unplaced,
} from './types'

export interface ExternalLink {
  id: string
  dept: string
  email: string
  version: string
  access: string
  expires: string
  url: string
  sentAt: string
}

export type Result = {
  ok: boolean
  message?: string
}

export interface ChairCtx {
  dept: 'DIT' | 'DABM' | 'DHM'
  deptName: string
  chairName: string

  canPublish: boolean
  canEmergencyPublish: boolean
  actorLabel: string
  overrideReason: string

  defaultBlock: string
  sections: Section[]
  instructors: Instructor[]
  rooms: Room[]
  baseUnits: Record<string, number>
  partners: { name: string; email: string }[]

  isQualified: (insId: string, code: string) => boolean

  conflicts: Conflict[]
  hardConflicts: Conflict[]
  unassignedSections: Section[]
  unplaced: Unplaced[]
  audit: AuditEntry[]

  unitsOf: (insId: string) => number
  overloadAlerts: Instructor[]
  waivers: Record<string, string>

  published: {
    version: number
    since: string
  }

  draftVersion: number
  generatedAt: string

  ftl: {
    status: 'not_submitted' | 'pending_dean' | 'approved' | 'declined'
    version: number
    submittedAt?: string
    remarks?: string
    total?: number
    approved?: number
    declined?: number
  }

  /** Per-faculty FTL status for the most recent submitted packet. */
  ftlItems: { faculty: string; status: 'Pending' | 'Approved' | 'Declined'; remarks?: string }[]

  links: ExternalLink[]

  updates: {
    id: string
    title: string
    detail: string
    tag: string
    time: string
  }[]

  saveAssignment: (
    id: string,
    patch: Partial<Section>,
  ) => Result

  assignInstructor: (
    sectionId: string,
    insId: string | null,
  ) => Result

  resolve: (conflictId: string) => Result
  resolveAll: () => Result
  generate: () => Result

  drafts: DraftVersion[]
  saveDraft: (name?: string) => Result
  restoreDraft: (id: string) => Result
  deleteDraft: (id: string) => Result
  publish: () => Result
  emergencyPublish: () => Result

  sendLink: (
    link: Omit<ExternalLink, 'id' | 'sentAt'>,
  ) => void

  addWaiver: (
    insId: string,
    file: string,
  ) => void

  reassignExcess: (insId: string) => Result
  submitPacket: () => Result
}

export const ChairContext = createContext<ChairCtx | null>(null)

export const useChair = () => {
  const context = useContext(ChairContext)

  if (!context) {
    throw new Error(
      'useChair must be used inside ChairProvider',
    )
  }

  return context
}