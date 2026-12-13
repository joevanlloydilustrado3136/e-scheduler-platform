import { createContext, useContext } from 'react';
import type { FTL, OverrideRequest } from './data';

export interface Ctx {
  ftls: FTL[]; pending: FTL[]; decided: FTL[];
  counts: { pending: number; approved: number; declined: number; total: number };
  overrides: OverrideRequest[]; addOverride: (r: OverrideRequest) => void;
  approve: (ref: string, remarks?: string) => { ok: boolean; error?: string };
  decline: (ref: string, remarks: string) => { ok: boolean; error?: string };
  term: { ay: string; sem: string }; setTerm: (t: { ay: string; sem: string }) => void;
}
export const DeanCtx = createContext<Ctx | null>(null);
export const useDean = () => { const c = useContext(DeanCtx); if (!c) throw new Error('useDean outside DeanProvider'); return c; };
