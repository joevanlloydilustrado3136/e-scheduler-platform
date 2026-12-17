import { createContext, useContext } from 'react'
import type { AuditEntry, Conflict, Instructor, Room, Section, Unplaced } from './types'

export interface ExternalLink {
  id: string; dept: string; email: string; version: string; access: string; expires: string; url: string; sentAt: string
}
export type Result = { ok: boolean; message?: string }

export interface ChairCtx {
  dept: 'DIT' | 'DABM' | 'DHM'          // the chairperson's own department
  deptName: string                       // e.g. "Hospitality Management"
  chairName: string
  defaultBlock: string                   // block shown first in the timetable
  sections: Section[]
  instructors: Instructor[]
  rooms: Room[]
  baseUnits: Record<string, number>
  partners: { name: string; email: string }[]
  isQualified: (insId: string, code: string) => boolean
  conflicts: Conflict[]
  hardConflicts: Conflict[]            // block finalization/publication (SRS FR-27)
  unplaced: Unplaced[]                 // classes the last generation could not place (SRS FR-21)
  audit: AuditEntry[]                  // schedule-change history (SRS FR-32)
  unitsOf: (insId: string) => number
  overloadAlerts: Instructor[]          // overloaded and no waiver on file
  waivers: Record<string, string>
  published: { version: number; since: string }
  draftVersion: number
  generatedAt: string
  ftl: { status: 'not_submitted' | 'pending_dean'; version: number; submittedAt?: string }
  links: ExternalLink[]
  updates: { id: string; title: string; detail: string; tag: string; time: string }[]
  saveAssignment: (id: string, patch: Partial<Section>) => Result
  assignInstructor: (sectionId: string, insId: string | null) => Result
  resolve: (conflictId: string) => Result
  resolveAll: () => Result
  generate: () => Result
  publish: () => Result
  sendLink: (l: Omit<ExternalLink, 'id' | 'sentAt'>) => void
  addWaiver: (insId: string, file: string) => void
  reassignExcess: (insId: string) => Result
  submitPacket: () => Result
}

export const ChairContext = createContext<ChairCtx | null>(null)
export const useChair = () => {
  const c = useContext(ChairContext)
  if (!c) throw new Error('useChair must be used inside ChairProvider')
  return c
}