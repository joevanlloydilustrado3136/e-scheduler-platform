import { useState } from 'react'
import { INSTRUCTORS, ROOMS, fmtRange } from '../data'
import { useChair } from '../useChair'
import type { Day } from '../types'
import { Card, Pill, inputCls } from '../ui'

const WINDOWS: [number, number][] = [[8 * 60, 9.5 * 60], [9.5 * 60, 11 * 60], [13 * 60, 14.5 * 60], [14.5 * 60, 16 * 60]]
const DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

function Cell({ busy }: { busy: boolean }) {
  return (
    <td className="px-3 py-2"><span className={`block rounded-lg py-1.5 text-center text-[11px] font-bold ${busy ? 'bg-blue-200 text-blue-900' : 'bg-green-100 text-green-800'}`}>{busy ? 'Assigned' : 'Available'}</span></td>
  )
}

export default function Availability() {
  const c = useChair()
  const [year, setYear] = useState(2)
  const [day, setDay] = useState<Day>('Mon')
  const [room, setRoom] = useState('C-301')

  const taken = (key: 'roomId' | 'instructorId', id: string, [s, e]: [number, number]) =>
    c.sections.some((x) => x[key] === id && x.days.includes(day) && x.start < e && s < x.end)
  const facultyForYear = INSTRUCTORS.filter((i) => c.sections.some((s) => s.instructorId === i.id && s.year === year))

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
        <select className={`${inputCls} w-auto`} aria-label="Term"><option>1st semester · 2026-2027</option></select>
        <Pill tone="amber">Draft v{c.draftVersion}</Pill>
        <span className="text-slate-500">Year Level:</span>
        {[1, 2, 3, 4].map((y) => <button key={y} onClick={() => setYear(y)} className={`border-b-2 pb-1 ${year === y ? 'border-blue-900 text-[#14224f]' : 'border-transparent text-slate-500'}`}>Year {y}</button>)}
        <span className="text-slate-500">Day:</span>
        <select className={`${inputCls} w-auto`} value={day} onChange={(e) => setDay(e.target.value as Day)} aria-label="Day">{DAYS.map((d) => <option key={d}>{d}</option>)}</select>
      </div>
      <h2 className="mt-5 text-lg font-extrabold text-[#14224f]">Weekly Availability Grid for <select aria-label="Room" value={room} onChange={(e) => setRoom(e.target.value)} className="rounded-md border border-slate-200 px-2 py-0.5 text-base">{ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></h2>
      <p className="mb-4 text-xs text-slate-500">Real-time system validation checks for teaching windows and room loads · {day}</p>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 font-bold"><tr><th className="px-4 py-3">Room &amp; Faculty Availability Matrix</th>{WINDOWS.map((w) => <th key={w[0]} className="px-3 py-3 text-center">{fmtRange(w[0], w[1]).replace(/ (AM|PM)/g, '')}</th>)}</tr></thead>
          <tbody>
            {ROOMS.map((r) => <tr key={r.id} className={`border-t border-slate-100 ${r.id === room ? 'bg-amber-50/50' : ''}`}><td className="px-4 py-2 font-bold">{r.id.startsWith('LAB') ? r.name : `Room ${r.name}`}</td>{WINDOWS.map((w) => <Cell key={w[0]} busy={taken('roomId', r.id, w)} />)}</tr>)}
            {facultyForYear.map((i) => <tr key={i.id} className="border-t border-slate-100"><td className="px-4 py-2 font-bold">{i.name}</td>{WINDOWS.map((w) => <Cell key={w[0]} busy={taken('instructorId', i.id, w)} />)}</tr>)}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
