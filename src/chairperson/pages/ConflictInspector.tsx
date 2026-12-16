import { useState } from 'react'
import { INSTRUCTORS, ROOMS } from '../data'
import { useChair } from '../useChair'
import type { Conflict } from '../types'
import { AmberBtn, Banner, Card, Modal, OutlineBtn, PrimaryBtn } from '../ui'

export default function ConflictInspector() {
  const c = useChair()
  const [target, setTarget] = useState<Conflict | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const n = c.conflicts.length
  const crit = c.conflicts.filter((x) => x.severity === 'critical').length

  const apply = () => {
    if (!target) return
    const r = c.resolve(target.id)
    setMsg({ ok: r.ok, text: r.message ?? '' }); setTarget(null)
  }

  return (
    <div className="grid grid-cols-[1fr_300px] gap-5">
      {n === 0 ? (
        <Card className="border-green-300 p-6">
          <div className="text-lg font-extrabold text-green-800">✓ Conflict Inspector · 0 active conflicts</div>
          <p className="mt-1 text-sm text-slate-600">All room, instructor, break and load checks pass for draft v{c.draftVersion}. You can publish when ready.</p>
          {msg && <div className="mt-4"><Banner tone={msg.ok ? 'green' : 'red'}>{msg.text}</Banner></div>}
        </Card>
      ) : (
        <Card className="border-red-200 p-5">
          <div className="flex items-start justify-between">
            <div><h2 className="text-lg font-extrabold text-[#14224f]">Conflict Inspector · Draft v{c.draftVersion} ({n} Active Issue{n > 1 ? 's' : ''})</h2>
              <p className="text-xs text-slate-500">Plain-English policy diagnostics with 1-click conflict resolution</p></div>
            <AmberBtn onClick={() => { const r = c.resolveAll(); setMsg({ ok: r.ok, text: r.message ?? '' }) }}>Auto-Resolve All ({n})</AmberBtn>
          </div>
          {msg && <div className="mt-3"><Banner tone={msg.ok ? 'green' : 'red'}>{msg.text}</Banner></div>}
          <div className="mt-4 space-y-3">
            {c.conflicts.map((x) => (
              <div key={x.id} className={`rounded-xl border p-4 ${x.severity === 'critical' ? 'border-red-300 bg-red-50/40' : 'border-slate-200'}`}>
                <span className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${x.severity === 'critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>{x.label}</span>
                {x.hard && <span className="ml-2 rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-white">Blocks publishing</span>}
                <div className="mt-2 flex items-end justify-between gap-4">
                  <div><div className="text-sm font-extrabold text-[#14224f]">{x.title}</div><div className="text-xs text-slate-500">{x.detail}</div>
                    <div className="mt-1 text-xs font-bold text-green-700">Recommended fix: {x.fix}</div></div>
                  <PrimaryBtn onClick={() => { setMsg(null); setTarget(x) }}>Resolve</PrimaryBtn>
                </div>
              </div>))}
          </div>
        </Card>
      )}
      <Card className="h-fit p-5 text-sm">
        <div className="mb-3 font-extrabold">Audit Coverage</div>
        {[['Sections checked', `${c.sections.length} / ${c.sections.length} sections`], ['Faculty loads audited', `${INSTRUCTORS.length} faculty (${INSTRUCTORS.reduce((a, i) => a + c.unitsOf(i.id), 0)} units)`], ['Rooms & labs verified', `${ROOMS.length} spaces`]].map(([k, v]) => (
          <div key={k} className="mb-2 flex justify-between text-xs"><span className="text-slate-500">{k}</span><b>{v}</b></div>))}
        <div className="flex justify-between border-t border-slate-100 pt-2 text-xs font-bold"><span>Active conflicts</span><span className={n ? 'text-red-600' : 'text-green-700'}>{n} issue{n === 1 ? '' : 's'}{crit ? ` (${crit} critical)` : ''}</span></div>
        <div className="mt-1 flex justify-between text-xs"><span className="text-slate-500">Hard conflicts (block publishing)</span><b className={c.hardConflicts.length ? 'text-red-600' : 'text-green-700'}>{c.hardConflicts.length}</b></div>
      </Card>

      {target && (
        <Modal title="Resolve conflict" subtitle={target.label.replace(/ · /, ' — ')} onClose={() => setTarget(null)}>
          <div className="text-sm font-extrabold text-[#14224f]">{target.title}</div>
          <div className="mt-1 text-xs text-slate-500">{target.detail}</div>
          <div className="mt-4 rounded-xl border border-green-300 bg-green-50 p-3 text-xs"><b className="text-green-800">Recommended fix</b><div className="mt-1 text-green-900">{target.fix}</div></div>
          <p className="mt-3 text-[11px] text-slate-500">Applying the fix updates draft v{c.draftVersion} only. The published schedule is not changed.</p>
          <div className="mt-5 flex justify-end gap-3"><OutlineBtn onClick={() => setTarget(null)}>Cancel</OutlineBtn><PrimaryBtn onClick={apply}>Apply fix</PrimaryBtn></div>
        </Modal>
      )}
    </div>
  )
}
