import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  DAYS,
  DEMO,
  WEEK_LABEL,
  formatTime,
  toMinutes,
  type ClassEntry,
  type Day,
} from '../../data/studentSchedule'
import { downloadCsv } from '../../lib/exportCsv'
import {
  getCoursesByCurriculum,
  subscribeToProspectusUpdates,
  type ProspectusCourse,
  type ProspectusDepartment,
} from '../../data/prospectus'
import {
  getPublishedSchedule,
  subscribeToPublishedSchedule,
  type PublishedScheduleEntry,
} from '../../data/publishedSchedule'

const HOUR_START = 8
const HOUR_END = 16
const ROW = 64
const hours = Array.from({ length: HOUR_END - HOUR_START }, (_, index) => HOUR_START + index)
const hourLabel = (hour: number) => `${hour % 12 || 12} ${hour >= 12 ? 'PM' : 'AM'}`

function tone(entry: ClassEntry, isNext: boolean) {
  if (isNext) return 'border-amber-400 border-l-amber-500 bg-amber-50 text-amber-900'
  if (entry.code.startsWith('GE')) return 'border-slate-200 border-l-slate-600 bg-slate-50 text-slate-800'
  if (entry.code.startsWith('PATHFIT')) return 'border-yellow-200 border-l-yellow-500 bg-yellow-50 text-yellow-900'
  return 'border-blue-200 border-l-blue-900 bg-blue-50 text-blue-950'
}

const statusStyle = {
  Done: 'text-slate-400',
  'In progress': 'text-blue-900',
  'Up next': 'text-amber-700',
  Later: 'text-slate-500',
}

type ClassStatus = keyof typeof statusStyle

const select =
  'h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-800'

function toClassEntry(entry: PublishedScheduleEntry): ClassEntry | null {
  if (entry.day === 'Sat') return null
  return {
    id: entry.id,
    day: entry.day,
    start: entry.start,
    end: entry.end,
    code: entry.code,
    title: entry.title,
    room: entry.room,
    building: 'Department Building',
    instructor: entry.instructor,
  }
}

function roomLabel(entry: ClassEntry) {
  return `${entry.room} · ${entry.building}`
}

function getStatus(entry: ClassEntry, nextId?: string): ClassStatus {
  if (entry.day !== DEMO.day) return 'Later'
  if (toMinutes(entry.end) <= DEMO.minutes) return 'Done'
  if (toMinutes(entry.start) <= DEMO.minutes) return 'In progress'
  return entry.id === nextId ? 'Up next' : 'Later'
}

export default function MySchedule() {
  const { user } = useAuth()
  const department = (user?.department ?? 'DIT') as ProspectusDepartment
  const studentBlock = user?.program?.trim() ?? ''
  const yearMatch = studentBlock.match(/\b([1-4])(?:A|B|C)?\b/i)
  const yearLevel = (yearMatch ? Number(yearMatch[1]) : 1) as 1 | 2 | 3 | 4

  const [prospectusCourses, setProspectusCourses] = useState<ProspectusCourse[]>(
    () => getCoursesByCurriculum(department, yearLevel, '1st Semester'),
  )
  const [publishedEntries, setPublishedEntries] = useState<PublishedScheduleEntry[]>(
    () => getPublishedSchedule(department)?.entries ?? [],
  )
  const [publishedVersion, setPublishedVersion] = useState<number | null>(
    () => getPublishedSchedule(department)?.version ?? null,
  )
  const [dayFilter, setDayFilter] = useState<'all' | Day>('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [roomFilter, setRoomFilter] = useState('all')
  const [selected, setSelected] = useState<ClassEntry | null>(null)

  useEffect(() => {
    const refresh = () => {
      setProspectusCourses(getCoursesByCurriculum(department, yearLevel, '1st Semester'))
    }
    refresh()
    return subscribeToProspectusUpdates(refresh)
  }, [department, yearLevel])

  useEffect(() => {
    const refresh = () => {
      const published = getPublishedSchedule(department)
      setPublishedEntries(published?.entries ?? [])
      setPublishedVersion(published?.version ?? null)
    }
    refresh()
    return subscribeToPublishedSchedule(refresh)
  }, [department])

  const entries: ClassEntry[] = useMemo(() => {
    if (!studentBlock) return []
    return publishedEntries
      .filter((entry) => entry.block.trim().toLowerCase() === studentBlock.toLowerCase())
      .map(toClassEntry)
      .filter((entry): entry is ClassEntry => entry !== null)
      .sort((a, b) =>
        DAYS.findIndex((day) => day.key === a.day) - DAYS.findIndex((day) => day.key === b.day) ||
        toMinutes(a.start) - toMinutes(b.start),
      )
  }, [publishedEntries, studentBlock])

  const courseByCode = new Map(
    prospectusCourses.map((course) => [course.courseCode.toLowerCase(), course]),
  )
  const displayedEntries = entries.map((entry) => ({
    ...entry,
    title: courseByCode.get(entry.code.toLowerCase())?.courseTitle ?? entry.title,
    courseId: courseByCode.get(entry.code.toLowerCase())?.id,
  }))
  const subjects = [...new Map(displayedEntries.map((entry) => [
    entry.code,
    {
      code: entry.code,
      title: entry.title,
      units: courseByCode.get(entry.code.toLowerCase())?.units ?? 0,
    },
  ])).values()]
  const totalUnits = subjects.reduce((sum, subject) => sum + subject.units, 0)
  const rooms = useMemo(() => [...new Set(displayedEntries.map(roomLabel))], [displayedEntries])
  const today = displayedEntries
    .filter((entry) => entry.day === DEMO.day)
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
  const next = today.find((entry) => toMinutes(entry.start) > DEMO.minutes)
  const firstName = user?.name.split(' ')[0] ?? ''

  const visibleDays = dayFilter === 'all' ? DAYS : DAYS.filter((day) => day.key === dayFilter)
  const shown = displayedEntries.filter(
    (entry) =>
      visibleDays.some((day) => day.key === entry.day) &&
      (subjectFilter === 'all' || entry.code === subjectFilter) &&
      (roomFilter === 'all' || roomLabel(entry) === roomFilter),
  )
  const hasFilters = dayFilter !== 'all' || subjectFilter !== 'all' || roomFilter !== 'all'

  const clearFilters = () => {
    setDayFilter('all')
    setSubjectFilter('all')
    setRoomFilter('all')
  }

  const exportExcel = () =>
    downloadCsv('my-published-class-schedule.csv', [
      ['Day', 'Start', 'End', 'Code', 'Subject', 'Room', 'Building'],
      ...shown.map((entry) => [
        entry.day,
        formatTime(entry.start),
        formatTime(entry.end),
        entry.code,
        entry.title,
        entry.room,
        entry.building,
      ]),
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
          <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-blue-950 hover:bg-slate-50">Print / PDF</button>
          <button type="button" onClick={exportExcel} disabled={shown.length === 0} className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50">Export Excel</button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
        {publishedVersion === null ? (
          <span className="rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-800">NOT YET PUBLISHED</span>
        ) : (
          <span className="rounded-full bg-emerald-100 px-3 py-1 font-bold text-emerald-800">PUBLISHED</span>
        )}
        <span className="text-slate-500">AY 2026–2027 / 1st Semester</span>
        <span className="font-bold text-blue-900">{studentBlock || 'No block assigned'}</span>
        {publishedVersion !== null && <span className="ml-auto text-slate-500">Schedule version {publishedVersion}</span>}
      </div>

      {publishedVersion === null ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-bold text-blue-950">Your schedule has not been published yet.</p>
          <p className="mt-1 text-sm text-slate-500">Your department's published timetable will appear here after the Chairperson publishes it.</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-bold text-blue-950">No classes found for {studentBlock || 'your block'}.</p>
          <p className="mt-1 text-sm text-slate-500">The published department schedule does not currently contain classes assigned to your block.</p>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
            <section className="rounded-2xl bg-blue-950 p-5 text-white">
              {next ? (
                <>
                  <p className="text-[11px] font-bold tracking-wide text-amber-400">UP NEXT · IN {toMinutes(next.start) - DEMO.minutes} MIN</p>
                  <h2 className="mt-2 text-[22px] font-bold leading-tight">{next.code} · {next.title}</h2>
                  <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs">
                    <span>{formatTime(next.start)} – {formatTime(next.end)}</span>
                    <span className="text-blue-300">{roomLabel(next)}</span>
                  </div>
                </>
              ) : <p className="text-sm">No more classes today.</p>}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex justify-between text-sm">
                <h2 className="font-bold text-blue-950">Today’s classes</h2>
                <span className="text-xs text-slate-500">{DEMO.long}</span>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {today.length === 0 ? <p className="text-xs text-slate-500">No classes scheduled today.</p> : today.map((entry) => {
                  const status = getStatus(entry, next?.id)
                  return (
                    <div key={entry.id} className="text-xs">
                      <p className="text-slate-500">{formatTime(entry.start)}</p>
                      <p className="font-bold text-blue-950">{entry.code} · {entry.title}</p>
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
              <p className="text-xs text-slate-500">{subjects.length} subjects · {totalUnits} units · {studentBlock}</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 print:hidden">
              <span className="text-xs text-slate-500">Filter by</span>
              <select aria-label="Day" value={dayFilter} onChange={(event) => setDayFilter(event.target.value as 'all' | Day)} className={select}>
                <option value="all">All days</option>
                {DAYS.map((day) => <option key={day.key} value={day.key}>{day.label} {day.date}</option>)}
              </select>
              <select aria-label="Subject" value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} className={select}>
                <option value="all">All subjects</option>
                {subjects.map((subject) => <option key={subject.code} value={subject.code}>{subject.code}</option>)}
              </select>
              <select aria-label="Room" value={roomFilter} onChange={(event) => setRoomFilter(event.target.value)} className={select}>
                <option value="all">All rooms</option>
                {rooms.map((room) => <option key={room} value={room}>{room}</option>)}
              </select>
              {hasFilters && <button type="button" onClick={clearFilters} className="text-xs font-bold text-blue-900 underline">Clear filters</button>}
            </div>

            {shown.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <p className="font-bold text-blue-950">No classes match your filters</p>
                <p className="mt-1 text-sm text-slate-500">Try a different day, subject or room.</p>
                <button type="button" onClick={clearFilters} className="mt-4 rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800">Clear filters</button>
              </div>
            ) : (
              <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <div className="min-w-[640px]">
                  <div className="grid border-b border-slate-200" style={{ gridTemplateColumns: gridCols }}>
                    <div />
                    {visibleDays.map((day) => (
                      <div key={day.key} className={`border-l border-slate-200 py-3 text-center text-[11px] font-bold text-slate-600 ${day.key === DEMO.day ? 'bg-blue-50' : ''}`}>
                        {day.label} {day.date}
                        {day.key === DEMO.day && <span className="ml-2 rounded bg-blue-100 px-1.5 py-0.5 text-[9px] text-blue-900">Today</span>}
                      </div>
                    ))}
                  </div>

                  <div className="grid" style={{ gridTemplateColumns: gridCols }}>
                    <div className="relative" style={{ height: hours.length * ROW }}>
                      {hours.map((hour, index) => (
                        <span key={hour} className="absolute right-2 -translate-y-1/2 text-[10px] text-slate-500" style={{ top: index * ROW + ROW / 2 }}>{hourLabel(hour)}</span>
                      ))}
                    </div>
                    {visibleDays.map((day) => (
                      <div key={day.key} className={`relative border-l border-slate-200 ${day.key === DEMO.day ? 'bg-blue-50/40' : ''}`} style={{ height: hours.length * ROW }}>
                        {hours.map((hour, index) => <div key={hour} className="absolute inset-x-0 border-t border-slate-100" style={{ top: index * ROW }} />)}
                        {shown.filter((entry) => entry.day === day.key).map((entry) => {
                          const top = ((toMinutes(entry.start) - HOUR_START * 60) / 60) * ROW
                          const height = ((toMinutes(entry.end) - toMinutes(entry.start)) / 60) * ROW - 3
                          const isNext = next?.id === entry.id
                          return (
                            <button key={entry.id} type="button" onClick={() => setSelected(entry)} className={`absolute inset-x-1 overflow-hidden rounded-lg border border-l-4 px-2 py-1.5 text-left text-[11px] leading-tight shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 ${tone(entry, isNext)}`} style={{ top: top + 1, height }}>
                              <span className="block font-bold">{entry.code}</span>
                              <span className="block truncate font-bold">{entry.title}</span>
                              <span className="block truncate opacity-80">{roomLabel(entry)}</span>
                              <span className="block font-bold">{formatTime(entry.start)} – {formatTime(entry.end)}</span>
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
        </>
      )}

      <p className="mt-4 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
        <span>All times are Philippine Standard Time (PHT) · Read-only</span>
        <span className="font-bold text-blue-950 print:hidden">Select a class to see its full details.</span>
      </p>

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 print:hidden" onClick={() => setSelected(null)}>
          <div role="dialog" aria-modal="true" aria-label="Class details" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
            <p className="text-[11px] font-bold tracking-wide text-slate-500">{selected.code}</p>
            <h3 className="mt-1 text-xl font-bold text-blue-950">{selected.title}</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Day</dt><dd className="font-bold text-blue-950">{selected.day}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Time</dt><dd className="font-bold text-blue-950">{formatTime(selected.start)} – {formatTime(selected.end)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Room</dt><dd className="font-bold text-blue-950">{roomLabel(selected)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Section</dt><dd className="font-bold text-blue-950">{studentBlock}</dd></div>
            </dl>
            <button type="button" onClick={() => setSelected(null)} className="mt-6 h-10 w-full rounded-lg bg-blue-900 text-sm font-bold text-white hover:bg-blue-800">Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
