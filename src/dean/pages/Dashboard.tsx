import { deanPaths } from '../paths'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDean } from '../useDean';
import { TERM, fmtDate, type FTL } from '../data';
import { Card, Drawer, FooterNote, PageHeader, StatusPill } from '../ui';
import ReviewPanel from '../ReviewPanel';

export default function Dashboard() {
  const { counts, ftls, term } = useDean();
  const nav = useNavigate();
  const [open, setOpen] = useState<string | null>(null);
  const recent = [...ftls].sort((a, b) => +new Date(b.submittedAt) - +new Date(a.submittedAt) || b.ref.localeCompare(a.ref)).slice(0, 5);
  const sel = ftls.find(f => f.ref === open);
  const stat = (label: string, n: number, pill: string, pc: string, sub: string) => (
    <Card className="p-5"><div className="flex items-center justify-between"><span className="text-sm font-bold">{label}</span><span className={`rounded-full px-3 py-1 text-[11px] font-bold ${pc}`}>{pill}</span></div>
      <div className="mt-3 text-4xl font-extrabold">{n}</div><div className="text-xs text-slate-500">{sub}</div></Card>);
  return (
    <>
      <PageHeader eyebrow="Overview" title="Your approval desk." subtitle="Review faculty teaching loads. Keep academic work moving."
        right={<div className="text-right"><div className="rounded-xl border border-slate-200 bg-white px-8 py-2.5 text-sm font-bold">{term.sem}</div><div className="mt-2 text-xs text-slate-500">{new Date(TERM.today).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div></div>} />
      <div className="grid grid-cols-3 gap-5">
        {stat('Pending FTLs', counts.pending, 'Needs review', 'bg-amber-100 text-amber-800', 'Awaiting your decision')}
        {stat('Approved FTLs', counts.approved, 'This semester', 'bg-green-100 text-green-800', 'Teaching loads approved')}
        {stat('Declined FTLs', counts.declined, 'This semester', 'bg-red-100 text-red-700', 'Returned to Chairperson')}
      </div>
      {counts.pending > 0 && <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm"><b className="text-amber-900">{counts.pending} FTL submissions are ready for review</b><div className="text-xs text-amber-800">Start with the oldest request. System-assisted checks are available in every review.</div></div>}
      <Card className="mt-5 p-6">
        <div className="mb-3 flex items-start justify-between">
          <div><h2 className="text-lg font-extrabold">Recently submitted requests</h2><p className="text-xs text-slate-500">Latest faculty teaching load submissions across CBIT</p></div>
          <button onClick={() => nav(deanPaths.pending)} className="rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold">View all requests →</button>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-[10px] font-bold uppercase tracking-wide text-slate-500"><tr><th className="py-2">FTL Reference</th><th>Faculty</th><th>Academic year</th><th>Semester</th><th>Submitted</th><th className="text-center">Status</th><th /></tr></thead>
          <tbody>{recent.map((f: FTL) => (
            <tr key={f.ref} className="border-t border-slate-100">
              <td className="py-4 font-bold text-blue-900">{f.ref}</td><td className="font-bold">{f.faculty}</td>
              <td className="text-slate-600">{f.academicYear}</td><td className="text-slate-600">{f.semester}</td><td className="text-slate-600">{fmtDate(f.submittedAt)}</td>
              <td className="text-center"><StatusPill status={f.status} /></td>
              <td className="text-right"><button onClick={() => setOpen(f.ref)} className="text-xs font-bold text-blue-900">{f.status === 'Pending' ? 'Review' : 'View'} →</button></td>
            </tr>))}</tbody>
        </table>
        <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-xs text-slate-500"><span>Showing {recent.length} of {counts.total} submissions</span><span>Updated just now</span></div>
      </Card>
      <FooterNote title="FTL approval does not publish a schedule." text="The Chairperson manages scheduling and publication. Takeover requires an authorized request." />
      {sel && <Drawer eyebrow="Quick FTL review · from dashboard" title={`${sel.ref} · ${sel.faculty}`} onClose={() => setOpen(null)}>
        <ReviewPanel ftl={sel} fullPageLink={`${sel.status === 'Pending' ? deanPaths.pending : deanPaths.completed}/${sel.ref}`} /></Drawer>}
    </>
  );
}
