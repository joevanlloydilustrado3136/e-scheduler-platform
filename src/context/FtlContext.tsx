import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { seedFtl, type Ftl, type FtlStatus } from '../data/ftl'

interface FtlCtx {
  items: Ftl[]
  counts: { pending: number; approved: number; declined: number; total: number }
  decide: (id: string, status: Exclude<FtlStatus, 'Pending'>, note?: string) => void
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