import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  DAYS,
  DEMO,
  SECTION,
  WEEK_LABEL,
  classStatus,
  entries as scheduleEntries,
  formatTime,
  roomLabel,
  toMinutes,
  type ClassEntry,
  type Day,
} from '../../data/studentSchedule'
import { downloadCsv } from '../../lib/exportCsv'
import { getCoursesByCurriculum, subscribeToProspectusUpdates, type ProspectusCourse, type ProspectusDepartment } from '../../data/prospectus'

const HOUR_START = 8
const HOUR_END = 16
const ROW = 64
const hours = Array.from({ length: HOUR_END - HOUR_START }, (_, i) => HOUR_START + i)
const hourLabel = (h: number) => `${h % 12 || 12} ${h >= 12 ? 'PM' : 'AM'}`

function tone(e: ClassEntry, isNext: boolean) {
  if (isNext) return 'border-amber-400 border-l-amber-500 bg-amber-50 text-amber-900'
  if (e.code.startsWith('GE')) return 'border-slate-200 border-l-slate-600 bg-slate-50 text-slate-800'
  if (e.code.startsWith('PATHFIT')) return 'border-yellow-200 border-l-yellow-500 bg-yellow-50 text-yellow-900'
  return 'border-blue-200 border-l-blue-900 bg-blue-50 text-blue-950'
}

const statusStyle = {
  Done: 'text-slate-400',
  'In progress': 'text-blue-900',
  'Up next': 'text-amber-700',
  Later: 'text-slate-500',
}

const select =
  'h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-800'

export default function MySchedule() {
  const { user } = useAuth()
  const department = (user?.department ?? 'DIT') as ProspectusDepartment
  const [prospectusCourses, setProspectusCourses] = useState<ProspectusCourse[]>(
    () => getCoursesByCurriculum(department, 3, '1st Semester'),
  )
  const [dayFilter, setDayFilter] = useState<'all' | Day>('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [roomFilter, setRoomFilter] = useState('all')
  const [selected, setSelected] = useState<ClassEntry | null>(null)

  useEffect(() => {
    const refresh = () => setProspectusCourses(
      getCoursesByCurriculum(department, 3, '1st Semester'),
    )
    const unsubscribe = subscribeToProspectusUpdates(refresh)
    return unsubscribe
  }, [department])

  const subjects = prospectusCourses.map((course) => ({
    code: course.courseCode,
    title: course.courseTitle,
    units: course.units,
  }))
  const totalUnits = subjects.reduce((sum, course) => sum + course.units, 0)
  const courseByCode = new Map(subjects.map((course) => [course.code.toLowerCase(), course]))
  const entries: ClassEntry[] = scheduleEntries.map((entry) => ({
    ...entry,
    title: courseByCode.get(entry.code.toLowerCase())?.title ?? entry.code,
    courseId: prospectusCourses.find((course) => course.courseCode.toLowerCase() === entry.code.toLowerCase())?.id,
  }))

  const rooms = useMemo(() => [...new Set(scheduleEntries.map(roomLabel))], [])
  const today = entries
    .filter((entry) => entry.day === DEMO.day)
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
  const next = today.find((entry) => toMinutes(entry.start) > DEMO.minutes)
  const firstName = user?.name.split(' ')[0] ?? ''

  const visibleDays = dayFilter === 'all' ? DAYS : DAYS.filter((d) => d.key === dayFilter)
  const shown = entries.filter(
    (e) =>
      visibleDays.some((d) => d.key === e.day) &&
      (subjectFilter === 'all' || e.code === subjectFilter) &&
      (roomFilter === 'all' || roomLabel(e) === roomFilter),
  )
  const hasFilters = dayFilter !== 'all' || subjectFilter !== 'all' || roomFilter !== 'all'

  const clearFilters = () => {
    setDayFilter('all')
    setSubjectFilter('all')
    setRoomFilter('all')
  }

  const exportExcel = () =>
    downloadCsv('my-schedule-bsit-3a.csv', [
      ['Day', 'Start', 'End', 'Code', 'Subject', 'Room', 'Building'],
      ...shown.map((e) => [e.day, formatTime(e.start), formatTime(e.end), e.code, e.title, e.room, e.building]),
    ])

  const gridCols = `56px repeat(${visibleDays.length}, minmax(0, 1fr))`

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold tracking-wide text-slate-500">STUDENT PORTAL</p>
          <h1 className="mt-1 text-[30px] font-bold text-blue-950">Your week, at a glance.</h1>
          <p className="text-sm text-slate-500">Good morning, {firstName}. Here’s your class schedule.</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-blue-950 hover:bg-slate-50"
          >
            Print / PDF
          </button>
          <button
            type="button"
            onClick={exportExcel}
            className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            Export Excel
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
        <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">PUBLISHED</span>
        <span className="text-slate-500">AY 2026–2027 / 1st semester</span>
        <span className="font-bold text-blue-900">3rd Year · BSIT · Block A</span>
        <span className="ml-auto text-slate-500">Updated Nov 9, 2026</span>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <section className="rounded-2xl bg-blue-950 p-5 text-white">
          {next ? (
            <>
              <p className="text-[11px] font-bold tracking-wide text-amber-400">
                UP NEXT · IN {toMinutes(next.start) - DEMO.minutes} MIN
              </p>
              <h2 className="mt-2 text-[22px] font-bold leading-tight">
                {next.code} · {next.title}
              </h2>
              <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs">
                <span>
                  {formatTime(next.start)} – {formatTime(next.end)}
                </span>
                <span className="text-blue-300">{roomLabel(next)}</span>
              </div>
            </>
          ) : (
            <p className="text-sm">No more classes today.</p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex justify-between text-sm">
            <h2 className="font-bold text-blue-950">Today’s classes</h2>
            <span className="text-xs text-slate-500">{DEMO.long}</span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {today.map((e) => {
              const status = classStatus(e)
              return (
                <div key={e.id} className="text-xs">
                  <p className="text-slate-500">{formatTime(e.start)}</p>
                  <p className="font-bold text-blue-950">
                    {e.code} · {e.title}
                  </p>
                  <p className={`mt-1 font-bold ${statusStyle[status]}`}>{status}</p>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      <section className="mt-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-bold text-blue-950">Weekly timetable</h2>
            <p className="text-xs text-slate-500">{WEEK_LABEL}</p>
          </div>
          <p className="text-xs text-slate-500">
            {subjects.length} subjects · {totalUnits} units · {SECTION}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 print:hidden">
          <span className="text-xs text-slate-500">Filter by</span>
          <select aria-label="Day" value={dayFilter} onChange={(e) => setDayFilter(e.target.value as 'all' | Day)} className={select}>
            <option value="all">All days</option>
            {DAYS.map((d) => (
              <option key={d.key} value={d.key}>
                {d.label} {d.date}
              </option>
            ))}
          </select>
          <select aria-label="Subject" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className={select}>
            <option value="all">All subjects</option>
            {subjects.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code}
              </option>
            ))}
          </select>
          <select aria-label="Room" value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)} className={select}>
            <option value="all">All rooms</option>
            {rooms.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="text-xs font-bold text-blue-900 underline">
              Clear filters
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="font-bold text-blue-950">No classes match your filters</p>
            <p className="mt-1 text-sm text-slate-500">Try a different day, subject or room.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <div className="min-w-[640px]">
              <div className="grid border-b border-slate-200" style={{ gridTemplateColumns: gridCols }}>
                <div />
                {visibleDays.map((d) => (
                  <div
                    key={d.key}
                    className={`border-l border-slate-200 py-3 text-center text-[11px] font-bold text-slate-600 ${
                      d.key === DEMO.day ? 'bg-blue-50' : ''
                    }`}
                  >
                    {d.label} {d.date}
                    {d.key === DEMO.day && (
                      <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-[9px] text-blue-900">Today</span>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid" style={{ gridTemplateColumns: gridCols }}>
                <div className="relative" style={{ height: hours.length * ROW }}>
                  {hours.map((h, i) => (
                    <span
                      key={h}
                      className="absolute right-2 -translate-y-1/2 text-[10px] text-slate-500"
                      style={{ top: i * ROW + ROW / 2 }}
                    >
                      {hourLabel(h)}
                    </span>
                  ))}
                </div>

                {visibleDays.map((d) => (
                  <div
                    key={d.key}
                    className={`relative border-l border-slate-200 ${d.key === DEMO.day ? 'bg-blue-50/40' : ''}`}
                    style={{ height: hours.length * ROW }}
                  >
                    {hours.map((h, i) => (
                      <div key={h} className="absolute inset-x-0 border-t border-slate-100" style={{ top: i * ROW }} />
                    ))}
                    {shown
                      .filter((e) => e.day === d.key)
                      .map((e) => {
                        const top = ((toMinutes(e.start) - HOUR_START * 60) / 60) * ROW
                        const height = ((toMinutes(e.end) - toMinutes(e.start)) / 60) * ROW - 3
                        const isNext = classStatus(e) === 'Up next'
                        return (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => setSelected(e)}
                            className={`absolute inset-x-1 overflow-hidden rounded-lg border border-l-4 px-2 py-1.5 text-left text-[11px] leading-tight shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${tone(e, isNext)}`}
                            style={{ top: top + 1, height }}
                          >
                            <span className="block font-bold">{e.code}</span>
                            <span className="block truncate font-bold">{e.title}</span>
                            <span className="block truncate opacity-80">{roomLabel(e)}</span>
                            <span className="block font-bold">
                              {formatTime(e.start)} – {formatTime(e.end)}
                            </span>
                          </button>
                        )
                      })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <p className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
        <span>All times are Philippine Standard Time (PHT) · Read-only</span>
        <span className="font-bold text-blue-950 print:hidden">Select a class to see its full details.</span>
      </p>

      {selected && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 print:hidden"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Class details"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[11px] font-bold tracking-wide text-slate-500">{selected.code}</p>
            <h3 className="mt-1 text-xl font-bold text-blue-950">{selected.title}</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Day</dt>
                <dd className="font-bold text-blue-950">{selected.day}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Time</dt>
                <dd className="font-bold text-blue-950">
                  {formatTime(selected.start)} – {formatTime(selected.end)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Room</dt>
                <dd className="font-bold text-blue-950">{roomLabel(selected)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Section</dt>
                <dd className="font-bold text-blue-950">{SECTION}</dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-6 h-10 w-full rounded-lg bg-blue-900 text-sm font-bold text-white hover:bg-blue-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}