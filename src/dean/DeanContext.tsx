import { useMemo, useState, type ReactNode } from 'react';
import { DeanCtx as C, type Ctx } from './useDean';
import {
  BASELINE, INITIAL_FTLS, INITIAL_OVERRIDES, TERM,
} from './data';


export function DeanProvider({ children }: { children: ReactNode }) {
  const [ftls, setFtls] = useState(INITIAL_FTLS);
  const [overrides, setOverrides] = useState(INITIAL_OVERRIDES);
  const [term, setTerm] = useState({ ay: TERM.ayRaw, sem: TERM.sem });

  const value = useMemo<Ctx>(() => {
    const pending = ftls.filter(f => f.status === 'Pending');
    const decided = ftls.filter(f => f.status !== 'Pending');
    const ap = decided.filter(f => f.status === 'Approved').length;
    const de = decided.filter(f => f.status === 'Declined').length;
    // pending count shown in Figma is 12 (== mock pending list), approved/declined add baseline
    const counts = { pending: pending.length, approved: BASELINE.approved + ap, declined: BASELINE.declined + de,
      total: BASELINE.total + ftls.length };

    const decide = (ref: string, status: 'Approved' | 'Declined', remarks?: string) =>
      setFtls(p => p.map(f => f.ref === ref
        ? { ...f, status, remarks: remarks || f.remarks, decidedAt: new Date().toISOString() } : f));

    return {
      ftls, pending, decided, counts,
      overrides, addOverride: r => setOverrides(p => [r, ...p]),
      approve: (ref, remarks) => {
        const f = ftls.find(x => x.ref === ref);
        if (!f) return { ok: false, error: 'FTL not found.' };
        if (f.conflicts.length) return { ok: false, error: 'Approval blocked: unresolved scheduling conflicts. Return the FTL to the Chairperson.' };
        decide(ref, 'Approved', remarks); return { ok: true };
      },
      decline: (ref, remarks) => {
        if (!remarks.trim()) return { ok: false, error: 'Revision feedback is required when declining an FTL.' };
        decide(ref, 'Declined', remarks.trim()); return { ok: true };
      },
      term, setTerm,
    };
  }, [ftls, overrides, term]);

  return <C.Provider value={value}>{children}</C.Provider>;
}
