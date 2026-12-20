import { TERM, type Dept, type FTL, type Subject } from '../dean/data'

export type DeptCode = 'DIT' | 'DABM' | 'DHM'

/** An FTL submitted by a Chairperson. Shared between the Chairperson and Dean portals. */
export interface StoredFtl extends FTL {
  deptCode: DeptCode
  packetId: string
  packetVersion: number
}

export interface PacketStatus {
  status: 'pending_dean' | 'approved' | 'declined'
  version: number
  submittedAt: string
  total: number
  pending: number
  approved: number
  declined: number
  remarks?: string
  items: { faculty: string; status: FTL['status']; remarks?: string }[]
}

const KEY = 'escheduler:v1:ftl-submissions'
const EVENT = 'escheduler:ftl-submissions-updated'

export function readStoredFtls(): StoredFtl[] {
  try {
    const raw = localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as StoredFtl[]) : []
  } catch {
    return []
  }
}

function writeStoredFtls(list: StoredFtl[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // Storage blocked or full.
  }
  window.dispatchEvent(new Event(EVENT))
}

export function subscribeToStoredFtls(callback: () => void): () => void {
  window.addEventListener(EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

/** Chairperson submits one FTL per instructor, compiled as one packet. */
export function submitFtlPacket(input: {
  deptCode: DeptCode
  dept: Dept
  chair: string
  version: number
  items: { faculty: string; subjects: Subject[]; conflicts: string[] }[]
}): StoredFtl[] {
  const current = readStoredFtls()
  // The Dean's sample records use refs up to FTL-2026-050.
  const numbers = current.map((f) => Number(f.ref.slice(-3))).filter((n) => !Number.isNaN(n))
  let next = Math.max(50, ...numbers) + 1
  const submittedAt = new Date().toISOString()
  const packetId = `p${Date.now()}`

  const created: StoredFtl[] = input.items.map((item) => ({
    ref: `FTL-2026-${String(next++).padStart(3, '0')}`,
    faculty: item.faculty,
    dept: input.dept,
    chair: input.chair,
    academicYear: TERM.ayRaw,
    semester: TERM.sem,
    submittedAt,
    status: 'Pending',
    subjects: item.subjects,
    conflicts: item.conflicts,
    deptCode: input.deptCode,
    packetId,
    packetVersion: input.version,
  }))

  writeStoredFtls([...created, ...current])
  return created
}

/** Record the Dean's decision on one submitted FTL. Returns the updated record. */
export function decideStoredFtl(
  ref: string,
  status: 'Approved' | 'Declined',
  remarks?: string,
): StoredFtl | null {
  const current = readStoredFtls()
  const target = current.find((f) => f.ref === ref)
  if (!target) return null

  const updated: StoredFtl = {
    ...target,
    status,
    remarks: remarks?.trim() || target.remarks,
    decidedAt: new Date().toISOString(),
  }

  writeStoredFtls(current.map((f) => (f.ref === ref ? updated : f)))
  return updated
}

/** Status of the department's most recent FTL packet, or null if none was submitted. */
export function packetStatusFor(list: StoredFtl[], deptCode: string): PacketStatus | null {
  const mine = list.filter((f) => f.deptCode === deptCode)
  if (!mine.length) return null

  const latest = [...mine].sort((a, b) => +new Date(b.submittedAt) - +new Date(a.submittedAt))[0]
  const packet = mine.filter((f) => f.packetId === latest.packetId)
  const pending = packet.filter((f) => f.status === 'Pending').length
  const approved = packet.filter((f) => f.status === 'Approved').length
  const declined = packet.filter((f) => f.status === 'Declined').length

  return {
    status: pending ? 'pending_dean' : declined ? 'declined' : 'approved',
    version: latest.packetVersion,
    submittedAt: latest.submittedAt,
    total: packet.length,
    pending,
    approved,
    declined,
    remarks: packet.find((f) => f.status === 'Declined' && f.remarks)?.remarks,
    items: packet.map((f) => ({ faculty: f.faculty, status: f.status, remarks: f.remarks })),
  }
}