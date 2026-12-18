import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { ChairProvider } from '../../chairperson/ChairProvider'
import Scheduling from '../../chairperson/pages/Scheduling'

const departments = [
  { code: 'DIT', name: 'Information Technology' },
  { code: 'DABM', name: 'Business Administration' },
  { code: 'DHM', name: 'Hospitality Management' },
] as const

type DepartmentCode = (typeof departments)[number]['code']

export default function OverrideScheduling() {
  const { user } = useAuth()
  const [department, setDepartment] = useState<DepartmentCode>('DIT')
  const [reason, setReason] = useState('')
  const [chairpersonUnavailable, setChairpersonUnavailable] = useState(false)

  if (!user || user.role !== 'dean') return null

  const selected = departments.find((item) => item.code === department)!

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-blue-200 bg-white p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-blue-700">Dean · Authorized schedule change</p>
        <h1 className="mt-1 text-2xl font-extrabold text-blue-950">Schedule Override</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Select a department to view its weekly timetable. You may directly edit schedule entries without waiting for Chairperson approval. Emergency publication is available only when the Chairperson is officially unavailable.</p>

        <label htmlFor="override-department" className="mt-5 block text-xs font-bold text-slate-700">Department</label>
        <select id="override-department" value={department} onChange={(event) => setDepartment(event.target.value as DepartmentCode)} className="mt-2 h-11 w-full max-w-md rounded-lg border border-slate-300 bg-white px-3 text-sm">
          {departments.map((item) => <option key={item.code} value={item.code}>{item.code} — {item.name}</option>)}
        </select>

        <label htmlFor="override-reason" className="mt-4 block text-xs font-bold text-slate-700">Reason / emergency justification</label>
        <textarea id="override-reason" value={reason} onChange={(event) => setReason(event.target.value)} rows={3} placeholder="Explain why this schedule change or emergency publication is necessary..." className="mt-2 w-full max-w-2xl rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-blue-700" />
        <p className="mt-1 text-xs text-slate-500">Required for emergency publication and included in the audit history and Chairperson notification.</p>

        <label className="mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          <input type="checkbox" checked={chairpersonUnavailable} onChange={(event) => setChairpersonUnavailable(event.target.checked)} className="mt-1" />
          <span><strong>Chairperson officially unavailable</strong><span className="mt-1 block text-xs">Check only when the Chairperson is formally unavailable. This enables Emergency Publish after hard conflicts are resolved.</span></span>
        </label>
      </section>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><b>Governance rule:</b> The Dean can save direct schedule changes. Only when the Chairperson is marked unavailable can the Dean emergency-publish the complete timetable. All changes and publication actions are recorded.</div>

      <ChairProvider key={department} dept={department} chairName="Department Chairperson" canPublish={chairpersonUnavailable} canEmergencyPublish={chairpersonUnavailable} actorLabel={`${user.name} (Dean · Schedule Override)`} overrideReason={reason.trim()}>
        <Scheduling />
      </ChairProvider>

      <p className="text-xs text-slate-500">Selected department: {selected.name}. The Chairperson can review the change history when they next access this department workspace.</p>
    </div>
  )
}
