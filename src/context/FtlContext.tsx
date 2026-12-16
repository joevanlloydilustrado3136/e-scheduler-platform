import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { seedFtl, type Ftl, type FtlStatus } from '../data/ftl'

export interface FtlDraft {
  faculty: string
  department: string
  units: number
  subjects: number
}

interface FtlCtx {
  items: Ftl[]
  counts: { pending: number; approved: number; declined: number; total: number }
  decide: (id: string, status: Exclude<FtlStatus, 'Pending'>, note?: string) => void
  submit: (records: FtlDraft[]) => number
}

const FtlContext = createContext<FtlCtx | null>(null)

export function FtlProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Ftl[]>(seedFtl)

  const value = useMemo<FtlCtx>(
    () => ({
      items,
      counts: {
        pending: items.filter((x) => x.status === 'Pending').length,
        approved: items.filter((x) => x.status === 'Approved').length,
        declined: items.filter((x) => x.status === 'Declined').length,
        total: items.length,
      },
      decide: (id, status, note) =>
        setItems((prev) => prev.map((x) => (x.id === id ? { ...x, status, decisionNote: note } : x))),
      submit: (records) => {
        const numbers = items.map((x) => Number(x.ref.slice(-3))).filter((n) => !Number.isNaN(n))
        let next = Math.max(0, ...numbers) + 1
        const today = new Date().toISOString().slice(0, 10)
        const fresh: Ftl[] = records.map((r) => {
          const n = next++
          return {
            id: `ftl${n}`,
            ref: `FTL-2026-${String(n).padStart(3, '0')}`,
            faculty: r.faculty,
            department: r.department,
            ay: '2026–2027',
            semester: '1st Semester',
            submitted: today,
            status: 'Pending',
            units: r.units,
            subjects: r.subjects,
          }
        })
        setItems((prev) => [...prev, ...fresh])
        return fresh.length
      },
    }),
    [items],
  )

  return <FtlContext.Provider value={value}>{children}</FtlContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFtl() {
  const ctx = useContext(FtlContext)
  if (!ctx) throw new Error('useFtl must be used inside FtlProvider')
  return ctx
}