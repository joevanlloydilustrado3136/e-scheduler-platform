import { useEffect, type ReactNode } from 'react';
import type { FTLStatus } from './data';

export function StatusPill({ status }: { status: FTLStatus }) {
  const m = { Pending: 'bg-amber-100 text-amber-800', Approved: 'bg-green-100 text-green-800', Declined: 'bg-red-100 text-red-700' }[status];
  return <span className={`inline-block min-w-[92px] rounded-full px-3 py-1 text-center text-[11px] font-semibold ${m}`}>• {status}</span>;
}

export function PageHeader({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-4">
      <div>
        {eyebrow && <div className="text-[11px] font-bold uppercase tracking-wide text-blue-900">{eyebrow}</div>}
        <h1 className="text-3xl font-extrabold text-[#14224f]">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      {right}
    </div>
  );
}

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) =>
  <div className={`rounded-2xl border border-slate-200/70 bg-white shadow-sm ${className}`}>{children}</div>;

export function FooterNote({ title, text }: { title: string; text: string }) {
  return (
    <Card className="mt-5 flex items-center justify-between px-6 py-4">
      <div><div className="text-sm font-bold text-[#14224f]">{title}</div><div className="text-xs text-slate-500">{text}</div></div>
      <div className="text-xs font-bold text-blue-900">CBIT / MSU-Naawan</div>
    </Card>
  );
}

export function Pager({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  const b = 'h-8 min-w-8 rounded-lg border border-slate-200 px-2 text-sm text-blue-900 disabled:opacity-40';
  return (
    <div className="flex items-center gap-2">
      <button className={b} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">←</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map(p =>
        <button key={p} onClick={() => onChange(p)} className={`${b} ${p === page ? 'border-blue-900 bg-blue-900 text-white' : ''}`}>{p}</button>)}
      <button className={b} disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Next page">→</button>
    </div>
  );
}

export function Modal({ title, onClose, children, width = 'max-w-lg' }: { title: string; onClose: () => void; children: ReactNode; width?: string }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className={`w-full ${width} rounded-2xl bg-white p-6 shadow-xl`} onClick={e => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#14224f]">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-700">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Drawer({ eyebrow, title, onClose, children, footer }: { eyebrow: string; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/40" onClick={onClose}>
      <aside className="flex h-full w-full max-w-[520px] flex-col bg-white shadow-2xl" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <header className="flex items-start justify-between bg-[#14224f] px-6 py-5 text-white">
          <div><div className="text-[10px] font-bold uppercase tracking-wide text-amber-400">{eyebrow}</div><div className="mt-1 text-lg font-bold">{title}</div></div>
          <button onClick={onClose} aria-label="Close" className="text-xl text-white/80 hover:text-white">✕</button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="border-t border-slate-200 p-5">{footer}</footer>}
      </aside>
    </div>
  );
}

export const inputCls = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#14224f] outline-none focus:border-blue-900 focus:ring-2 focus:ring-blue-900/10';
export const Label = ({ children }: { children: ReactNode }) => <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">{children}</div>;
