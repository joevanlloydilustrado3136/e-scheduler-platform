import { useState } from 'react'
import { dayPattern, fmt24 } from '../data'
import { useChair } from '../useChair'
import type { Instructor } from '../types'
import { Banner, Card, Modal, OutlineBtn, Pager, Pill, PrimaryBtn } from '../ui'

const PER = 7

export default function FtlSubmissions() {
  const c = useChair()
  const [page, setPage] = useState(1)
  const [preview, setPreview] = useState<Instructor | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const alerts = c.overloadAlerts.map((a) => a.id)
  const status = c.ftl.status
  const submitted = status === 'pending_dean' || status === 'approved'
  const itemFor = (name: string) => c.ftlItems.find((x) => x.faculty === name)
  const withClasses = c.instructors.filter((i) => c.sections.some((s) => s.instructorId === i.id)).length
  const pages = Math.ceil(c.instructors.length / PER)
  const rows = c.instructors.slice((page - 1) * PER, page * PER)
  const ready = c.instructors.filter((i) => !alerts.includes(i.id)).length

  return (
    <>
      {status === 'pending_dean' ? <Banner tone="amber">FTL packet v{c.ftl.version} was submitted to the Dean at {c.ftl.submittedAt}. Review is separate from schedule publication.</Banner>
        : status === 'approved' ? <Banner tone="green">✓ FTL packet v{c.ftl.version} was approved by the Dean ({c.ftl.approved} of {c.ftl.total} FTLs). Schedule publication remains with you.</Banner>
        : status === 'declined' ? <Banner tone="red">⚠ The Dean declined {c.ftl.declined} FTL(s) in packet v{c.ftl.version}.{c.ftl.remarks ? ` Dean remarks: “${c.ftl.remarks}”` : ''} Fix the issues, then resubmit.</Banner>
        : alerts.length ? <Banner tone="red" right={`${ready} / ${c.instructors.length} FTLs Ready`}>⚠ {alerts.length} FTL(s) need fixes before compiling (overload alerts).</Banner>
        : <Banner tone="green" right={`${ready} / ${c.instructors.length} FTLs Ready`}>✓ {withClasses} individual FTL forms generated from the finalized schedule and ready to compile into 1 packet for the Dean.</Banner>}
      {msg && <div className="mt-3"><Banner tone={msg.ok ? 'green' : 'red'}>{msg.text}</Banner></div>}
      <div className="mt-3 flex justify-end">
        <PrimaryBtn disabled={submitted} onClick={() => { const r = c.submitPacket(); setMsg({ ok: r.ok, text: r.message ?? '' }) }}>
          {status === 'pending_dean' ? 'Packet submitted ✓' : status === 'approved' ? 'Approved by Dean ✓' : status === 'declined' ? `Fix & Resubmit ${withClasses} FTLs →` : alerts.length ? `FTL Submissions (Fix ${alerts.length} Alert${alerts.length > 1 ? 's' : ''})` : `Compile & Submit ${withClasses} FTLs as 1 Packet →`}</PrimaryBtn>
      </div>
      <Card className="mt-3 p-5">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold"><tr><th className="rounded-l-lg px-4 py-3">Instructor</th><th>Role</th><th>Total Load</th><th>FTL Status</th><th className="rounded-r-lg text-center">Document</th></tr></thead>
          <tbody>
            {rows.map((i) => {
              const bad = alerts.includes(i.id)
              return (
                <tr key={i.id} className="border-t border-slate-100">
                  <td className="px-4 py-3.5 font-bold">{i.name}</td><td className="text-slate-600">{i.role}</td><td className="font-bold">{c.unitsOf(i.id)} / {i.maxUnits} units</td>
                  <td>{itemFor(i.name) ? <Pill tone={itemFor(i.name)!.status === 'Approved' ? 'green' : itemFor(i.name)!.status === 'Declined' ? 'red' : 'amber'}>{itemFor(i.name)!.status === 'Approved' ? 'Approved by Dean' : itemFor(i.name)!.status === 'Declined' ? 'Declined by Dean' : 'Pending dean review'}</Pill> : <Pill tone={bad ? 'red' : 'green'}>{bad ? 'Fix overload' : 'Ready for Dean'}</Pill>}</td>
                  <td className="text-center"><OutlineBtn className="!px-4 !py-1.5 !text-xs" onClick={() => setPreview(i)}>Preview FTL ›</OutlineBtn></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>Showing {rows.length} of {c.instructors.length} faculty FTL forms</span>
          <div className="flex items-center gap-3"><Pager page={page} pages={pages} onChange={setPage} />
            <OutlineBtn onClick={() => setMsg({ ok: false, text: 'ZIP export needs a backend and is not part of this prototype. Use Preview FTL › → Download Individual PDF for each faculty.' })}>Download All FTLs (ZIP)</OutlineBtn></div>
        </div>
      </Card>
      {preview && <PreviewModal ins={preview} onClose={() => setPreview(null)} />}
    </>
  )
}

function PreviewModal({ ins, onClose }: { ins: Instructor; onClose: () => void }) {
  const c = useChair()
  const mine = c.sections.filter((s) => s.instructorId === ins.id)
  const u = c.unitsOf(ins.id)
  const idx = c.instructors.findIndex((i) => i.id === ins.id) + 1

  const print = () => {
    const rows = mine.map((s) => `<tr><td>${s.code}</td><td>${s.title}</td><td>${s.block} · ${dayPattern(s.days)} ${fmt24(s.start)}–${fmt24(s.end)}</td><td style="text-align:right">${s.units.toFixed(1)}</td></tr>`).join('')
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write(`<html><head><title>FTL ${ins.name}</title><style>body{font-family:Arial;padding:32px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px;font-size:13px}h2,p{text-align:center;margin:4px}</style></head><body><h2>MINDANAO STATE UNIVERSITY AT NAAWAN</h2><p>College of Business and Information Technology · Faculty Teaching Load (FTL)</p><p>1st Semester, AY 2026–2027 | ${ins.role} | Total Assigned: ${u.toFixed(1)} Units</p><br/><table><tr><th>Course</th><th>Title</th><th>Sections & Schedule</th><th>Units</th></tr>${rows}</table><br/><p>Prepared & Endorsed by: ${c.chairName}, Chairperson</p><p>For Approval by: Dean, CBIT</p></body></html>`)
    w.document.close(); w.print()
  }

  return (
    <Modal title={`Official FTL Preview · ${ins.name}`} onClose={onClose} width="max-w-2xl">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs">
        <div className="text-sm font-extrabold">MINDANAO STATE UNIVERSITY AT NAAWAN</div>
        <div className="text-slate-600">College of Business and Information Technology · Faculty Teaching Load (FTL)</div>
        <b className="text-blue-900">1st Semester, AY 2026–2027 | Role: {ins.role} | Total Assigned: {u.toFixed(1)} Units</b></div>
      <table className="mt-4 w-full text-left text-xs">
        <thead className="bg-slate-50 font-bold"><tr><th className="px-3 py-2">Course</th><th>Descriptive Title</th><th>Sections &amp; Schedule</th><th className="text-right">Units</th></tr></thead>
        <tbody>{mine.map((s) => <tr key={s.id} className="border-t border-slate-100"><td className="px-3 py-2 font-bold">{s.code}</td><td>{s.title}</td><td>{s.block} · {dayPattern(s.days)} {fmt24(s.start)}–{fmt24(s.end)}</td><td className="text-right font-bold">{s.units.toFixed(1)}</td></tr>)}</tbody>
      </table>
      {mine.length === 0 && <p className="py-4 text-center text-xs text-slate-500">No sections in this timetable; load is from other programs.</p>}
      <div className={`mt-3 flex justify-between rounded-xl border p-3 text-xs font-bold ${u > ins.maxUnits && !c.waivers[ins.id] ? 'border-red-300 bg-red-50 text-red-700' : 'border-green-300 bg-green-50 text-green-800'}`}>
        <span>Total Assigned Teaching Load: {u.toFixed(1)} Units ({mine.length} Section{mine.length === 1 ? '' : 's'} in this timetable)</span><span>{u > ins.maxUnits && !c.waivers[ins.id] ? 'Fix overload' : 'Ready for Dean'}</span></div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
        <div className="rounded-xl border border-slate-200 p-3"><div className="text-slate-500">Prepared &amp; Endorsed by:</div><b>{c.chairName}, Chairperson</b></div>
        <div className="rounded-xl border border-slate-200 p-3"><div className="text-slate-500">For Approval by:</div><b>Dean, CBIT (Department FTL Packet)</b></div></div>
      <div className="mt-4 grid grid-cols-2 gap-3"><OutlineBtn onClick={print}>Download Individual PDF</OutlineBtn><PrimaryBtn onClick={onClose}>Done / Close</PrimaryBtn></div>
      <div className="mt-3 text-center text-[10px] text-slate-500">Document ID: FTL-2026-CBIT-{String(idx).padStart(3, '0')} · Compiled automatically into Department FTL Packet</div>
    </Modal>
  )
}