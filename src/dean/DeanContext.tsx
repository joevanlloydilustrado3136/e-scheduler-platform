import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { DeanCtx as C, type Ctx } from './useDean'
import { BASELINE, INITIAL_FTLS, INITIAL_OVERRIDES, TERM, type OverrideRequest } from './data'
import { readOverrideRequests, saveOverrideRequest } from './overrideStore'

export function DeanProvider({ children }: { children: ReactNode }) {
  const [ftls, setFtls] = useState(INITIAL_FTLS)
  const [overrides, setOverrides] = useState<OverrideRequest[]>(() => {
    const saved = readOverrideRequests()
    return saved.length ? saved : INITIAL_OVERRIDES
  })
  const [term, setTerm] = useState({ ay: TERM.ayRaw, sem: TERM.sem })

  useEffect(() => {
    const sync = () => setOverrides(readOverrideRequests())
    window.addEventListener('storage', sync)
    window.addEventListener('escheduler:override-requests-updated', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('escheduler:override-requests-updated', sync)
    }
  }, [])

  const value = useMemo<Ctx>(() => {
    const pending = ftls.filter((item) => item.status === 'Pending')
    const decided = ftls.filter((item) => item.status !== 'Pending')
    const approved = decided.filter((item) => item.status === 'Approved').length
    const declined = decided.filter((item) => item.status === 'Declined').length
    const counts = {
      pending: pending.length,
      approved: BASELINE.approved + approved,
      declined: BASELINE.declined + declined,
      total: BASELINE.total + ftls.length,
    }

    const decide = (ref: string, status: 'Approved' | 'Declined', remarks?: string) =>
      setFtls((previous) => previous.map((item) => item.ref === ref
        ? { ...item, status, remarks: remarks || item.remarks, decidedAt: new Date().toISOString() }
        : item))

    return {
      ftls,
      pending,
      decided,
      counts,
      overrides,
      addOverride: (request) => {
        const next = saveOverrideRequest(request)
        setOverrides(next)
      },
      approve: (ref, remarks) => {
        const item = ftls.find((entry) => entry.ref === ref)
        if (!item) return { ok: false, error: 'FTL not found.' }
        if (item.conflicts.length) return { ok: false, error: 'Approval blocked: unresolved scheduling conflicts. Return the FTL to the Chairperson.' }
        decide(ref, 'Approved', remarks)
        return { ok: true }
      },
      decline: (ref, remarks) => {
        if (!remarks.trim()) return { ok: false, error: 'Revision feedback is required when declining an FTL.' }
        decide(ref, 'Declined', remarks.trim())
        return { ok: true }
      },
      term,
      setTerm,
    }
  }, [ftls, overrides, term])

  return <C.Provider value={value}>{children}</C.Provider>
}