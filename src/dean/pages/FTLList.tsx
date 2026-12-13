import { deanPaths } from '../paths'
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDean } from '../useDean';
import { Card, Drawer, FooterNote, PageHeader, Pager, inputCls } from '../ui';
import ReviewPanel from '../ReviewPanel';
import FTLTable from './FTLTable';

const PAGE = 8;
type Mode = 'pending' | 'completed';

export default function FTLList({ mode }: { mode: Mode }) {
  const { pending, decided, counts, term } = useDean();
  const nav = useNavigate();
  const base = mode === 'pending' ? pending : decided;
  const [q, setQ] = useState(''); const [ay, setAy] = useState(term.ay); const [sem, setSem] = useState(term.sem);
  const [decision, setDecision] = useState<'All' | 'Approved' | 'Declined'>('All');
  const [sort, setSort] = useState<'old' | 'new'>(mode === 'pending' ? 'old' : 'new');
  const [page, setPage] = useState(1); const [drawer, setDrawer] = useState<string | null>(null);

  const rows = useMemo(() => {
    const k = (f: typeof base[number]) => +new Date(mode === 'completed' ? f.decidedAt ?? f.submittedAt : f.submittedAt);
    return base.filter(f => f.academicYear === ay && f.semester === sem && (decision === 'All' || f.status === decision) &&
      `${f.ref} ${f.faculty}`.toLowerCase().includes(q.trim().toLowerCase()))
      .sort((a, b) => (sort === 'old' ? k(a) - k(b) : k(b) - k(a)));
  }, [base, q, ay, sem, decision, sort, mode]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages);
  const slice = rows.slice((cur - 1) * PAGE, cur * PAGE);
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };
  const sel = base.find(f => f.ref === drawer);
  const done = counts.approved + counts.declined;

  return (
    <>
      <PageHeader eyebrow={mode === 'pending' ? 'Approval queue' : 'Decision history'}
        title={mode === 'pending' ? 'Pending FTL approvals' : 'Completed FTL approvals'}
        subtitle={mode === 'pending' ? 'Review each faculty teaching load before making your decision.' : 'Review past FTL decisions and recorded comments.'}
        right={mode === 'pending'
          ? <span className="rounded-full bg-amber-100 px-5 py-2 text-xs font-bold text-amber-800">{counts.pending} pending</span>
          : <div className="flex gap-2"><span className="rounded-full bg-green-100 px-5 py-2 text-xs font-bold text-green-800">{counts.approved} approved</span><span className="rounded-full bg-red-100 px-5 py-2 text-xs font-bold text-red-700">{counts.declined} declined</span></div>} />
      <Card className="p-6">
        <div className="flex flex-wrap gap-3">
          <input aria-label="Search" value={q} onChange={e => reset(setQ)(e.target.value)} placeholder="🔍 Search reference or faculty..." className={`${inputCls} min-w-[240px] flex-1 bg-slate-50`} />
          <select aria-label="Academic year" value={ay} onChange={e => reset(setAy)(e.target.value)} className={`${inputCls} w-auto font-bold`}><option value="2026–2027">AY 2026–2027</option><option value="2025–2026">AY 2025–2026</option></select>
          <select aria-label="Semester" value={sem} onChange={e => reset(setSem)(e.target.value)} className={`${inputCls} w-auto font-bold`}><option>1st Semester</option><option>2nd Semester</option></select>
          {mode === 'completed' && <select aria-label="Decision" value={decision} onChange={e => reset(setDecision)(e.target.value as typeof decision)} className={`${inputCls} w-auto border-blue-300 bg-blue-50 font-bold`}><option value="All">All Decisions ({done})</option><option value="Approved">Approved ({counts.approved})</option><option value="Declined">Declined ({counts.declined})</option></select>}
          <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value as typeof sort)} className={`${inputCls} w-auto font-bold`}>
            {mode === 'pending' ? <><option value="old">Oldest first</option><option value="new">Newest first</option></> : <><option value="new">Most recent</option><option value="old">Oldest first</option></>}</select>
        </div>
        <div className="mt-4 flex justify-between text-xs"><b>{rows.length} {mode === 'pending' ? 'submissions' : 'completed records'}</b>
          <span className="text-slate-500">{mode === 'pending' ? `Showing ${sort === 'old' ? 'oldest' : 'newest'} requests first` : `Sorted by ${sort === 'new' ? 'most recent' : 'oldest'} decision`}</span></div>
        <div className="min-h-[430px]">
          <FTLTable rows={slice} dateLabel={mode === 'pending' ? 'Submission date' : 'Decision date'} statusLabel={mode === 'pending' ? 'Status' : 'Final status'}
            useDecisionDate={mode === 'completed'} actionLabel={f => (mode === 'pending' ? 'Review' : f.status === 'Approved' ? 'View' : 'View')}
            onOpen={f => mode === 'pending' ? nav(`${deanPaths.pending}/${f.ref}`) : setDrawer(f.ref)}
            empty={`No ${mode === 'pending' ? 'pending FTLs' : 'records'} match "${q}". Try a different reference or faculty name.`} />
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>{rows.length ? `Showing ${(cur - 1) * PAGE + 1}–${(cur - 1) * PAGE + slice.length} of ${rows.length} ${mode === 'pending' ? 'pending FTLs' : 'completed FTL decisions'}` : 'No results'}</span>
          <Pager page={cur} pages={pages} onChange={setPage} />
        </div>
      </Card>
      <FooterNote title={mode === 'pending' ? 'Review the FTL, not the entire schedule.' : 'Completed records are read-only.'}
        text={mode === 'pending' ? 'Check subjects, teaching units, daily preparations and interval compliance before approving.' : 'Declined FTLs return to the Chairperson and reappear under Pending once resubmitted.'} />
      {sel && <Drawer eyebrow="Decision detail" title={`${sel.ref} · ${sel.faculty}`} onClose={() => setDrawer(null)}><ReviewPanel ftl={sel} fullPageLink={`${deanPaths.completed}/${sel.ref}`} /></Drawer>}
    </>
  );
}
