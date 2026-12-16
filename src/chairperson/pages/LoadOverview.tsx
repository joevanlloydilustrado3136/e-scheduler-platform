import { useRef, useState } from 'react'
import { BASE_UNITS, dayPattern, fmtRange } from '../data'
import { useChair } from '../useChair'
import type { Instructor } from '../types'
import { AmberBtn, Banner, Card, Modal, OutlineBtn, Pager, Pill } from '../ui'

const PER = 7

function loadStatus(units: number, max: number) {
  if (units > max) return { tone: 'red' as const, label: `Overload (+${units - max}u)` }
  if (units < max && max - units >= 3) return { tone: 'blue' as const, label: `Underload (-${max - units}u)` }
  return { tone: 'green' as const, label: 'Balanced' }
}

export default function LoadOverview({ goTo }: { goTo: (t: 'assign' | 'ftl') => void }) {
  const c = useChair()
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<Instructor | null>(null)
  const alerts = c.overloadAlerts
  const unassigned = c.sections.filter((s) => !s.instructorId).length
  const pages = Math.ceil(c.instructors.length / PER)
  const rows = c.instructors.slice((page - 1) * PER, page * PER)

  return (
    <>
      {alerts.length ? (
        <Banner tone="red">⚠ {alerts.length} instructor{alerts.length > 1 ? 's have' : ' has'} overload alerts ({alerts.map((a) => a.name.split(',')[0]).join(', ')}). Click 'View Loads ›' to inspect or fix.</Banner>
      ) : (
        <Banner tone="green" right={`${c.instructors.length} Faculty · 0 Overloads · ${unassigned} Unassigned Sections`}>✓ All {c.instructors.length} faculty loads are balanced and all {c.sections.length - unassigned} sections are assigned.</Banner>
      )}
      <Card className="mt-4 p-5">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold"><tr><th className="rounded-l-lg px-4 py-3">Instructor</th><th>Role</th><th>Total Load</th><th>Subjects</th><th>Status</th><th className="rounded-r-lg text-center">Details</th></tr></thead>
          <tbody>
            {rows.map((i) => {
              const u = c.unitsOf(i.id), st = loadStatus(u, i.maxUnits), waived = !!c.waivers[i.id] && u > i.maxUnits
              const subj = c.sections.filter((s) => s.instructorId === i.id).length + Math.round((BASE_UNITS[i.id] ?? 0) / 3)
              return (
                <tr key={i.id} className={`border-t border-slate-100 ${st.tone === 'red' && !waived ? 'bg-red-50' : ''}`}>
                  <td className="px-4 py-3.5 font-bold">{i.name}</td><td className="text-slate-600">{i.role}</td>
                  <td className="font-bold">{u} / {i.maxUnits} units</td><td className="text-slate-600">{subj} subjects</td>
                  <td>{waived ? <Pill tone="amber">Overload · waiver on file</Pill> : <Pill tone={st.tone}>{st.label}</Pill>}</td>
                  <td className="text-center"><OutlineBtn className="!px-4 !py-1.5 !text-xs" onClick={() => setOpen(i)}>View Loads ›</OutlineBtn></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>Showing {rows.length} of {c.instructors.length} faculty members</span>
          <div className="flex items-center gap-3"><Pager page={page} pages={pages} onChange={setPage} /><OutlineBtn onClick={() => goTo('assign')}>Edit in Assign Instructors</OutlineBtn></div>
        </div>
      </Card>
      {open && <LoadsModal ins={open} onClose={() => setOpen(null)} />}
    </>
  )
}

function LoadsModal({ ins, onClose }: { ins: Instructor; onClose: () => void }) {
  const c = useChair()
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const u = c.unitsOf(ins.id)
  const over = u > ins.maxUnits
  const mine = c.sections.filter((s) => s.instructorId === ins.id)
  const base = BASE_UNITS[ins.id] ?? 0
  const excess = [...mine].sort((a, b) => b.start - a.start)[0]

  return (
    <Modal title={`${ins.name} · Assigned Loads`} onClose={onClose}>
      {over && !c.waivers[ins.id] && <div role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-bold text-red-700">⚠ Overload (+{u - ins.maxUnits} units): {u} / {ins.maxUnits} units assigned.</div>}
      {c.waivers[ins.id] && over && <div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-900">Overload approved with waiver: {c.waivers[ins.id]}</div>}
      {!over && <div className="rounded-xl border border-green-300 bg-green-50 p-3 text-xs font-bold text-green-800">✓ {u} / {ins.maxUnits} units assigned.</div>}
      <div className="mb-2 mt-4 text-[10px] font-bold uppercase text-slate-500">Assigned subjects ({u} units)</div>
      <div className="space-y-2">
        {mine.map((s) => (
          <div key={s.id} className={`flex justify-between rounded-xl border px-4 py-2.5 text-xs font-bold ${over && s.id === excess?.id ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-slate-200 bg-slate-50'}`}>
            <span>{s.code} · {s.block} ({dayPattern(s.days)} {fmtRange(s.start, s.end)}){over && s.id === excess?.id ? ` · Excess +${Math.min(s.units, u - ins.maxUnits)}u` : ''}</span><span>{s.units} units</span></div>
        ))}
        {base > 0 && <div className="flex justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-600"><span>Other assigned teaching (outside this timetable)</span><span>{base} units</span></div>}
      </div>
      {msg && <div className="mt-3"><Banner tone={msg.ok ? 'green' : 'red'}>{msg.text}</Banner></div>}
      {over && !c.waivers[ins.id] && (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <AmberBtn onClick={() => { const r = c.reassignExcess(ins.id); setMsg({ ok: r.ok, text: r.message ?? '' }) }}>Reassign Excess Subject</AmberBtn>
          <OutlineBtn onClick={() => file.current?.click()}>Upload Overload Waiver</OutlineBtn>
          <input ref={file} type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { c.addWaiver(ins.id, f.name); setMsg({ ok: true, text: `Waiver "${f.name}" recorded for ${ins.name}.` }) } }} />
        </div>
      )}
      <div className="mt-5 text-right"><OutlineBtn onClick={onClose}>Close</OutlineBtn></div>
    </Modal>
  )
}
