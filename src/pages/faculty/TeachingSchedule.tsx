import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getCoursesByDepartment, subscribeToProspectusUpdates, type ProspectusCourse, type ProspectusDepartment } from '../../data/prospectus'
import TeachingGrid from '../../components/TeachingGrid'
import { MAX_PREPS, hoursOf, intervalSummary, prepsOn, teachEntries, ALL_DAYS, type TeachEntry } from '../../data/facultySchedule'
import { formatTime } from '../../data/studentSchedule'
import { downloadCsv } from '../../lib/exportCsv'

const select =
  'h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-800'

export default function TeachingSchedule() {
  const { user } = useAuth()
  const department = (user?.department ?? 'DIT') as ProspectusDepartment
  const [prospectusCourses, setProspectusCourses] = useState<ProspectusCourse[]>(
    () => getCoursesByDepartment(department),
  )
  const [subject, setSubject] = useState('all')
  const [block, setBlock] = useState('all')
  const [selected, setSelected] = useState<TeachEntry | null>(null)

  useEffect(() => {
    const refresh = () => setProspectusCourses(getCoursesByDepartment(department))
    const unsubscribe = subscribeToProspectusUpdates(refresh)
    return unsubscribe
  }, [department])

  const subjects = prospectusCourses
  const courseByCode = new Map(
    prospectusCourses.map((course) => [course.courseCode.toLowerCase(), course]),
  )
  const scheduleEntries = teachEntries.map((entry) => ({
    ...entry,
    title: courseByCode.get(entry.code.toLowerCase())?.courseTitle ?? entry.code,
    courseId: courseByCode.get(entry.code.toLowerCase())?.id,
  }))
  const blocks = [...new Set(scheduleEntries.map((e) => e.block))]
  const shown = scheduleEntries.filter(
    (e) => (subject === 'all' || e.code === subject) && (block === 'all' || e.block === block),
  )
  const intervals = intervalSummary()
  const hasFilters = subject !== 'all' || block !== 'all'

  const clear = () => {
    setSubject('all')
    setBlock('all')
  }

  const exportExcel = () =>
    downloadCsv('my-teaching-schedule.csv', [
      ['Day', 'Start', 'End', 'Code', 'Subject', 'Block', 'Room'],
      ...shown.map((e) => [e.day, formatTime(e.start), formatTime(e.end), e.code, e.title, e.block, e.room]),
    ])

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold tracking-wide text-slate-500">FACULTY PORTAL</p>
          <h1 className="mt-1 text-[30px] font-bold text-blue-950">My Teaching Schedule</h1>
          <p className="text-sm text-slate-500">Official published schedule · November 9–13, 2026 · 1st Semester, AY 2026–2027</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-blue-950 hover:bg-slate-50">
            Print / PDF
          </button>
          <button type="button" onClick={exportExcel} className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800">
            Export Excel
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Assignments', String(teachEntries.length)],
          ['Prospectus courses', String(subjects.length)],
          ['Teaching hours / week', String(hoursOf(teachEntries))],
          ['Intervals met', `${intervals.met} of ${intervals.total}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{k}</p>
            <p className="mt-1 text-2xl font-bold text-blue-950">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 print:hidden">
        <span className="text-xs text-slate-500">Filter by</span>
        <select aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={select}>
          <option value="all">All prospectus subjects</option>
          {subjects.map((course) => (
            <option key={course.id} value={course.courseCode}>{course.courseCode} · {course.courseTitle}</option>
          ))}
        </select>
        <select aria-label="Block" value={block} onChange={(e) => setBlock(e.target.value)} className={select}>
          <option value="all">All blocks</option>
          {blocks.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" onClick={clear} className="text-xs font-bold text-blue-900 underline">
            Clear filters
          </button>
        )}
        {subjects.length === 0 && (
          <span className="text-xs text-amber-700">
            No courses have been added to the {department} Prospectus yet.
          </span>
        )}
        <span className="ml-auto text-xs text-slate-500">
          Daily preparations: {ALL_DAYS.map((d) => `${d} ${prepsOn(d)}/${MAX_PREPS}`).join(' · ')}
        </span>
      </div>

      {shown.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-bold text-blue-950">No assignments match your filters</p>
          <button type="button" onClick={clear} className="mt-4 rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800">
            Clear filters
          </button>
        </div>
      ) : (
        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
          <TeachingGrid entries={shown} row={64} onSelect={setSelected} />
          <p className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
            <span>All times in Philippine Standard Time · View-only access</span>
            <span className="font-bold text-blue-950 print:hidden">Select an assignment to see its details.</span>
          </p>
        </section>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 print:hidden" onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-label="Assignment details" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-[11px] font-bold tracking-wide text-slate-500">{selected.code}</p>
            <h3 className="mt-1 text-xl font-bold text-blue-950">{selected.title}</h3>
            <dl className="mt-4 space-y-2 text-sm">
              {[
                ['Day', selected.day],
                ['Time', `${formatTime(selected.start)} – ${formatTime(selected.end)}`],
                ['Block', selected.block],
                ['Room', selected.room],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <dt className="text-slate-500">{k}</dt>
                  <dd className="font-bold text-blue-950">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
              View-only. Contact your Chairperson to request a change.
            </p>
            <button type="button" onClick={() => setSelected(null)} className="mt-4 h-10 w-full rounded-lg bg-blue-900 text-sm font-bold text-white hover:bg-blue-800">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}