import { useState } from 'react'
import { useChair } from '../useChair'
import { Card, PageTitle, Pill, Tabs } from '../ui'
import Availability from './Availability'
import ConflictInspector from './ConflictInspector'
import Timetable from './Timetable'
import Versions from './Versions'

type Tab = 'timetable' | 'availability' | 'conflicts' | 'versions'

export default function Scheduling() {
  const c = useChair()
  const [tab, setTab] = useState<Tab>('timetable')
  const n = c.conflicts.length
  const assigned = c.sections.filter((s) => s.instructorId).length
  const totalUnits = c.instructors.reduce((a, i) => a + c.unitsOf(i.id), 0)

  return (
    <>
      <PageTitle eyebrow="Department workspace" title="Build a better semester." subtitle="Manage CBIT schedules, resources and teaching loads. Prototype · Sample academic data" />
      <div className="mb-4 grid grid-cols-3 gap-4">
        <Card className="p-4"><div className="text-xs text-slate-600">Scheduled sections</div><div className="text-3xl font-extrabold">{assigned} / {c.sections.length}</div><div className="text-[11px] text-slate-500">Rooms, instructors and time slots assigned</div></Card>
        <Card className="p-4"><div className="text-xs text-slate-600">Faculty teaching load</div><div className="text-3xl font-extrabold">{totalUnits} units</div><div className="text-[11px] text-slate-500">Across {c.instructors.length} faculty members</div></Card>
        <Card className={`p-4 ${n ? 'border-red-300' : ''}`}><div className="text-xs text-slate-600">Schedule conflicts</div><div className="text-3xl font-extrabold">{n}</div>
          <div className={`text-[11px] ${n ? 'font-bold text-red-600' : 'text-slate-500'}`}>{n ? `${c.hardConflicts.length} hard conflict${c.hardConflicts.length === 1 ? '' : 's'}, ${n - c.hardConflicts.length} rule warning${n - c.hardConflicts.length === 1 ? '' : 's'}` : 'Room, instructor and section checks passed'}</div></Card>
      </div>
      <div className="mb-5 grid grid-cols-[1fr_330px] gap-4">
        <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 px-5 py-3"><div><div className="font-extrabold">Current schedule</div><div className="text-xs text-slate-600">Live since {c.published.since} · Visible to students and faculty. FTL approval is not required to publish.</div></div><Pill tone="green">Published · v{c.published.version}</Pill></div>
        <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 px-5 py-3"><div><div className="font-extrabold">FTL · v{c.ftl.version}</div><div className="text-xs text-slate-600">{c.ftl.status === 'pending_dean' ? 'Submitted to the dean. Publication remains live.' : c.ftl.status === 'approved' ? 'Approved by the dean.' : c.ftl.status === 'declined' ? 'Declined by the dean. Revise and resubmit.' : 'Not yet submitted to the dean.'}</div></div><Pill tone={c.ftl.status === 'pending_dean' ? 'amber' : c.ftl.status === 'approved' ? 'green' : c.ftl.status === 'declined' ? 'red' : 'slate'}>{c.ftl.status === 'pending_dean' ? 'Pending review' : c.ftl.status === 'approved' ? 'Approved' : c.ftl.status === 'declined' ? 'Declined' : 'Draft'}</Pill></div>
      </div>
      <div className="mb-4">
        <Tabs value={tab} onChange={setTab} tabs={[{ id: 'timetable', label: 'Timetable' }, { id: 'availability', label: 'Availability' }, { id: 'conflicts', label: n ? `Conflict inspector (${n})` : 'Conflict inspector', danger: n > 0 }, { id: 'versions', label: `Versions & drafts (${c.drafts.length})` }]} />
      </div>
      {tab === 'timetable' && <Timetable />}
      {tab === 'availability' && <Availability />}
      {tab === 'conflicts' && <ConflictInspector />}
      {tab === 'versions' && <Versions />}
    </>
  )
}