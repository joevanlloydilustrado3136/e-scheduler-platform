import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { DeanCtx as C, type Ctx } from './useDean'
import { BASELINE, INITIAL_FTLS, INITIAL_OVERRIDES, TERM, type OverrideRequest } from './data'
import { readOverrideRequests, saveOverrideRequest } from './overrideStore'
import { useNotifications } from '../context/NotificationsContext'
import { decideStoredFtl, readStoredFtls, subscribeToStoredFtls } from '../data/ftlStore'

export function DeanProvider({ children }: { children: ReactNode }) {
  const { push } = useNotifications()
  const [seedFtls, setSeedFtls] = useState(INITIAL_FTLS)
  const [stored, setStored] = useState(readStoredFtls)
  const [overrides, setOverrides] = useState<OverrideRequest[]>(() => {
    const saved = readOverrideRequests()
    return saved.length ? saved : INITIAL_OVERRIDES
  })
  const [term, setTerm] = useState({ ay: TERM.ayRaw, sem: TERM.sem })

  // FTLs submitted by Chairpersons arrive through the shared store.
  useEffect(() => subscribeToStoredFtls(() => setStored(readStoredFtls())), [])

  const ftls = useMemo(() => [...stored, ...seedFtls], [stored, seedFtls])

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

    const decide = (ref: string, status: 'Approved' | 'Declined', remarks?: string) => {
      const submitted = stored.find((item) => item.ref === ref)

      if (!submitted) {
        setSeedFtls((previous) => previous.map((item) => item.ref === ref
          ? { ...item, status, remarks: remarks || item.remarks, decidedAt: new Date().toISOString() }
          : item))
        return
      }

      // Submitted by a real Chairperson: save the decision and notify them.
      decideStoredFtl(ref, status, remarks)
      push({
        role: 'chairperson',
        department: submitted.deptCode,
        kind: 'FTL',
        tone: status === 'Approved' ? 'green' : 'red',
        title: `${submitted.ref} (${submitted.faculty}) was ${status.toLowerCase()} by the Dean`,
        detail: remarks?.trim()
          ? `Dean remarks: “${remarks.trim()}”`
          : status === 'Approved'
            ? 'Dean endorsement recorded. Schedule publication remains with you.'
            : 'Returned for revision.',
        link: { label: 'Open Teaching loads →', to: '/chairperson/teaching-loads' },
      })
    }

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
  }, [ftls, stored, overrides, term, push])

  return <C.Provider value={value}>{children}</C.Provider>
}