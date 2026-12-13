import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDean } from './useDean';
import { fmtDate, totalUnits, type FTL } from './data';
import { Modal, StatusPill, inputCls } from './ui';

/** Shared review body used by the quick-review drawer and the full review page. */
export default function ReviewPanel({ ftl, fullPageLink, onDone }: { ftl: FTL; fullPageLink?: string; onDone?: () => void }) {
  const { approve, decline } = useDean();
  const nav = useNavigate();
  const [remarks, setRemarks] = useState('');
  const [modal, setModal] = useState<'approve' | 'decline' | null>(null);
  const [error, setError] = useState('');
  const [recorded, setRecorded] = useState('');
  const pending = ftl.status === 'Pending';
  const passed = ftl.conflicts.length === 0;

  const doApprove = () => {
    const r = approve(ftl.ref, remarks);
    setModal(null);
    if (!r.ok) return setError(r.error ?? 'Unable to approve.');
    setError(''); setRecorded(`${ftl.ref} approved. Dean endorsement recorded; Chairperson ${ftl.chair} has been notified.`);
    onDone?.();
  };
  const doDecline = () => {
    const r = decline(ftl.ref, remarks);
    if (!r.ok) return setError(r.error ?? 'Unable to decline.');
    setModal(null); setError(''); setRecorded(`${ftl.ref} declined and returned to Chairperson ${ftl.chair}.`);
    onDone?.();
  };

  return (
    <div className="space-y-4">
      {recorded && <div role="status" className="rounded-xl border border-green-300 bg-green-50 p-3 text-sm font-semibold text-green-800">✓ {recorded}</div>}
      {error && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm font-semibold text-red-700">✕ {error}</div>}

      {passed
        ? <div className="rounded-xl border border-green-300 bg-green-50 p-3"><div className="text-sm font-bold text-green-800">✓ System-Assisted Checks Passed (0 Conflicts)</div><div className="text-xs text-green-700">No faculty overlaps, room clashes, or 1-hour interval violations detected.</div></div>
        : <div className="rounded-xl border border-red-300 bg-red-50 p-3"><div className="text-sm font-bold text-red-700">⚠ {ftl.conflicts.length} Conflict{ftl.conflicts.length > 1 ? 's' : ''} Detected</div>{ftl.conflicts.map(c => <div key={c} className="text-xs text-red-700">{c}</div>)}</div>}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-3"><StatusPill status={ftl.status} /><span>{pending ? 'Submitted' : 'Decided'} {fmtDate(pending ? ftl.submittedAt : ftl.decidedAt ?? ftl.submittedAt)}</span></div>
        {fullPageLink && <button onClick={() => nav(fullPageLink)} className="font-bold text-blue-900">Open Full Review Page ↗</button>}
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[['Total units', `${totalUnits(ftl)} units`], ['Blocks', `${ftl.subjects.length} blocks`], ['Preparations', `${ftl.subjects.length} subjects`]].map(([k, v]) =>
          <div key={k} className="rounded-xl border border-slate-200 p-3"><div className="text-[10px] font-bold uppercase text-slate-500">{k}</div><div className="mt-1 text-lg font-extrabold text-[#14224f]">{v}</div></div>)}
      </div>

      <div>
        <div className="text-[11px] font-bold uppercase text-blue-900">Assigned subjects &amp; blocks ({ftl.semester} AY {ftl.academicYear})</div>
        <div className="mb-2 text-xs text-slate-500">{totalUnits(ftl)} contact hours/wk · 1-hour interval {passed ? 'compliant' : 'violation flagged'}</div>
        <div className="space-y-2 border-t border-slate-200 pt-3">
          {ftl.subjects.map(s => (
            <div key={s.code} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <div><div className="text-sm font-bold text-[#14224f]"><span className="mr-3 text-blue-900">{s.code}</span>{s.title}</div><div className="text-[11px] text-slate-500">{s.section} · {s.schedule}</div></div>
              <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-900">{s.units} u</span>
            </div>))}
        </div>
      </div>

      {pending ? (
        <>
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"><b>Scope Reminder: Approving this FTL records your Dean endorsement only.</b><br />Schedule publication remains with Chairperson {ftl.chair}.</div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#14224f]" htmlFor="rm">Optional Remarks / Return Instructions for Chairperson</label>
            <textarea id="rm" value={remarks} onChange={e => setRemarks(e.target.value)} rows={3} className={inputCls} placeholder="Add optional approval note or required revision feedback if declining..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setModal('decline')} className="rounded-xl border border-red-300 py-3 text-sm font-bold text-red-700 hover:bg-red-50">Decline &amp; Return FTL</button>
            <button onClick={() => setModal('approve')} className="rounded-xl bg-blue-900 py-3 text-sm font-bold text-white hover:bg-blue-800">✓ Approve FTL</button>
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"><div className="text-[10px] font-bold uppercase text-slate-500">Dean remarks</div><div className="mt-1 text-[#14224f]">{ftl.remarks || 'No remarks recorded.'}</div><div className="mt-2 text-xs text-slate-500">Completed records are read-only.</div></div>
      )}

      {modal === 'approve' && (
        <Modal title={`Approve ${ftl.ref}?`} onClose={() => setModal(null)}>
          <p className="text-sm text-slate-600">This records your Dean endorsement for <b>{ftl.faculty}</b>. Schedule publication remains with the Chairperson.</p>
          <div className="mt-5 flex justify-end gap-3">
            <button onClick={() => setModal(null)} className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold">Cancel</button>
            <button onClick={doApprove} className="rounded-xl bg-blue-900 px-5 py-2 text-sm font-bold text-white">Confirm Approval</button>
          </div>
        </Modal>)}
      {modal === 'decline' && (
        <Modal title={`Decline & return ${ftl.ref}`} onClose={() => setModal(null)}>
          <label htmlFor="dm" className="mb-1 block text-xs font-bold text-[#14224f]">Revision feedback for the Chairperson (required)</label>
          <textarea id="dm" value={remarks} onChange={e => setRemarks(e.target.value)} rows={4} className={inputCls} />
          {error && <div className="mt-2 text-xs font-semibold text-red-700">{error}</div>}
          <div className="mt-5 flex justify-end gap-3">
            <button onClick={() => setModal(null)} className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold">Cancel</button>
            <button onClick={doDecline} className="rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white">Decline &amp; Return</button>
          </div>
        </Modal>)}
    </div>
  );
}
