import { useState } from 'react';
import { useDean } from '../useDean';
import { OVERRIDE_DEPTS, OVERRIDE_REASONS } from '../data';
import { Card, FooterNote, Label, PageHeader, inputCls } from '../ui';

function FieldError({ msg }: { msg?: string }) {
  return msg ? <div role="alert" className="mt-1 text-[11px] font-semibold text-red-600">{msg}</div> : null;
}

const depts = Object.keys(OVERRIDE_DEPTS);
const blank = { dept: depts[0], reason: OVERRIDE_REASONS[0], start: '', end: '', notes: '', ack: false };

export default function ScheduleOverride() {
  const { overrides, addOverride } = useDean();
  const [f, setF] = useState(blank);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<string | null>(null);
  const info = OVERRIDE_DEPTS[f.dept];
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF(p => ({ ...p, [k]: v })); setErrs(p => ({ ...p, [k]: '' })); };

  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.start) e.start = 'Select a start date and time.';
    if (!f.end) e.end = 'Select an auto-expiration date and time.';
    else if (f.start && new Date(f.end) <= new Date(f.start)) e.end = 'Expiration must be after the start.';
    if (f.notes.trim().length < 20) e.notes = 'Governance justification is required (at least 20 characters).';
    if (!f.ack) e.ack = 'You must acknowledge the governance terms.';
    setErrs(e);
    if (Object.keys(e).length) return setSubmitted(null);
    const id = `REQ-2026-${String(21 + overrides.filter(o => o.id.startsWith('REQ-2026-02')).length).padStart(3, '0')}`;
    const code = f.dept.split(' ')[0];
    addOverride({ id, dept: `${code} Department`, chair: info.chair, status: 'Pending', note: `Chair: ${info.chair} · Awaiting SysAdmin approval`,
      reason: f.reason, scope: info.scope, start: f.start, end: f.end, justification: f.notes });
    setSubmitted(`${id} — Routed to System Administrator & ${info.chair.replace(/ \(.*/, '')} (${code} Chairperson).`);
  };
  const pendingN = overrides.filter(o => o.status === 'Pending').length;
  const tone = { Active: 'border-green-300 bg-green-50', Pending: 'border-amber-300 bg-amber-50', Normal: 'border-slate-200 bg-slate-50' };

  return (
    <>
      <PageHeader eyebrow="Governance & takeover" title="Schedule override" subtitle="Request temporary authorization to modify a department schedule when a Chairperson is unavailable."
        right={<span className="rounded-full bg-amber-100 px-5 py-2 text-xs font-bold text-amber-800">• {pendingN} Pending Authorization</span>} />
      {submitted && <div role="status" className="mb-5 rounded-xl border border-green-300 bg-green-50 px-5 py-3 text-sm font-semibold text-green-800">✓ Override Request Submitted ({submitted})</div>}
      <div className="grid grid-cols-[1fr_340px] gap-5">
        <Card className="p-6">
          <h2 className="text-lg font-extrabold">Request department schedule override</h2>
          <p className="mb-4 border-b border-slate-100 pb-4 text-xs text-slate-500">Select the target department and Chairperson, override window, and governance justification.</p>
          <div className="grid grid-cols-2 gap-x-5 gap-y-4">
            <div><Label>Target department</Label><select className={inputCls} value={f.dept} onChange={e => set('dept', e.target.value)}>{depts.map(d => <option key={d}>{d}</option>)}</select></div>
            <div><Label>Department chairperson</Label><input className={`${inputCls} bg-slate-50`} readOnly value={info.chair} /></div>
            <div><Label>Override reason category</Label><select className={inputCls} value={f.reason} onChange={e => set('reason', e.target.value)}>{OVERRIDE_REASONS.map(r => <option key={r}>{r}</option>)}</select></div>
            <div><Label>Affected blocks / scope</Label><input className={`${inputCls} bg-slate-50`} readOnly value={info.scope} /></div>
            <div><Label>Override start date &amp; time</Label><input type="datetime-local" className={inputCls} value={f.start} onChange={e => set('start', e.target.value)} /><FieldError msg={errs.start} /></div>
            <div><Label>Auto-expiration date &amp; time</Label><input type="datetime-local" className={inputCls} value={f.end} onChange={e => set('end', e.target.value)} /><FieldError msg={errs.end} /></div>
          </div>
          <div className="mt-4"><div className="flex justify-between"><Label>Governance justification &amp; audit notes</Label><span className="text-[10px] font-bold text-blue-900">Required · Visible to System Admin &amp; Chairperson</span></div>
            <textarea rows={5} className={`${inputCls} ${errs.notes ? 'border-red-400' : ''}`} value={f.notes} onChange={e => set('notes', e.target.value)} placeholder="Explain why the override is needed…" /><FieldError msg={errs.notes} /></div>
          <label className="mt-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
            <input type="checkbox" checked={f.ack} onChange={e => set('ack', e.target.checked)} className="mt-0.5" />
            <span><b>I acknowledge that schedule publication remains with the Chairperson, and all override</b> modifications will be permanently recorded in the CBIT governance audit trail.</span></label><FieldError msg={errs.ack} />
          <div className="mt-5 flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button onClick={() => { setF(blank); setErrs({}); setSubmitted(null); }} className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-bold">Reset Form</button>
            <button onClick={submit} className="rounded-xl bg-blue-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-800">Submit Override Request</button>
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="p-5"><h3 className="font-extrabold">Department override status</h3><p className="mb-3 text-xs text-slate-500">1st Semester · AY 2026–2027</p>
            <div className="space-y-3">{overrides.map(o => (
              <div key={o.id} className={`rounded-xl border p-3 text-xs ${tone[o.status]}`}>
                <div className="flex items-center justify-between"><b>{o.id.startsWith('REQ') ? `${o.id} · ${o.dept}` : `${o.dept} · Chairperson Control`}</b>{o.status !== 'Normal' && <span className="rounded-full bg-white/70 px-2 py-0.5 font-bold">{o.status === 'Active' ? '● Active' : '• Pending'}</span>}</div>
                <div className="mt-1 text-slate-600">{o.note}</div>
              </div>))}</div></Card>
          <Card className="p-5"><h3 className="mb-3 font-extrabold">Override governance safeguards</h3>
            {[['1. Explicit Authorization Required', 'Takeover requires a logged reason and expiry time.'], ['2. Time-Bounded & Auto-Expiring', 'Control automatically reverts to the Chairperson.'], ['3. Full Audit Transparency', 'Every room or time edit is logged and notified.']].map(([a, b]) =>
              <div key={a} className="mb-3 text-xs"><div className="font-bold">{a}</div><div className="text-slate-500">{b}</div></div>)}</Card>
        </div>
      </div>
      <FooterNote title="Separation of duties preserved." text="The Dean approves FTLs by default; Schedule Override is strictly an exception workflow with full auditability." />
    </>
  );
}
