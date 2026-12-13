import { fmtDate, type FTL } from '../data';
import { StatusPill } from '../ui';

export default function FTLTable({ rows, dateLabel, statusLabel, useDecisionDate, actionLabel, onOpen, empty }:
  { rows: FTL[]; dateLabel: string; statusLabel: string; useDecisionDate?: boolean; actionLabel: (f: FTL) => string; onOpen: (f: FTL) => void; empty: string }) {
  if (!rows.length) return <div className="py-16 text-center text-sm text-slate-500" role="status">{empty}</div>;
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
        <tr><th className="py-2">FTL Reference</th><th>Faculty name</th><th>Academic year</th><th>Semester</th><th>{dateLabel}</th><th className="text-center">{statusLabel}</th><th /></tr>
      </thead>
      <tbody>
        {rows.map(f => (
          <tr key={f.ref} className="border-t border-slate-100">
            <td className="py-3.5 font-bold text-blue-900">{f.ref}</td>
            <td><div className="font-bold">{f.faculty}</div><div className="text-[11px] text-slate-500">{f.dept}</div></td>
            <td className="text-slate-600">{f.academicYear}</td><td className="text-slate-600">{f.semester}</td>
            <td className="text-slate-600">{fmtDate(useDecisionDate ? f.decidedAt ?? f.submittedAt : f.submittedAt)}</td>
            <td className="text-center"><StatusPill status={f.status} /></td>
            <td className="text-right"><button onClick={() => onOpen(f)} className="text-xs font-bold text-blue-900">{actionLabel(f)} →</button></td>
          </tr>))}
      </tbody>
    </table>
  );
}
