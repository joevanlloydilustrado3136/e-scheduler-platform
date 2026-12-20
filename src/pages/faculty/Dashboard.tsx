import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import TeachingGrid from '../../components/TeachingGrid'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationsContext'
import {
  ALL_DAYS,
  MAX_PREPS,
  dayEntries,
  gapsOf,
  hoursOf,
  type TeachEntry,
} from '../../data/facultySchedule'
import { usePublishedTeaching } from '../../data/usePublishedTeaching'
import { DEMO, formatTime } from '../../data/studentSchedule'
import { getCoursesByDepartment, subscribeToProspectusUpdates, type ProspectusCourse, type ProspectusDepartment } from '../../data/prospectus'
import { downloadCsv } from '../../lib/exportCsv'

const dayName: Record<string, string> = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday' }
const dot = { blue: 'bg-blue-900', amber: 'bg-amber-500', green: 'bg-emerald-600', slate: 'bg-slate-500', red: 'bg-red-600' }

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <div className="mt-2 flex flex-wrap items-baseline gap-2">{children}</div>
    </div>
  )
}

export default function FacultyDashboard() {
  const { user } = useAuth()
  const { list } = useNotifications()
  const department = (user?.department ?? 'DIT') as ProspectusDepartment
  const [prospectusCourses, setProspectusCourses] = useState<ProspectusCourse[]>(
    () => getCoursesByDepartment(department),
  )

  useEffect(() => {
    const refresh = () => setProspectusCourses(getCoursesByDepartment(department))
    const unsubscribe = subscribeToProspectusUpdates(refresh)
    return unsubscribe
  }, [department])

  const { entries: published, version, publishedAt } = usePublishedTeaching(user?.id, department)

  if (!user) return null

  const courseByCode = new Map(
    prospectusCourses.map((course) => [course.courseCode.toLowerCase(), course]),
  )
  const scheduleEntries: TeachEntry[] = published.map((entry) => ({
    ...entry,
    title: courseByCode.get(entry.code.toLowerCase())?.courseTitle ?? entry.title,
    courseId: courseByCode.get(entry.code.toLowerCase())?.id,
  }))
  const today = dayEntries(DEMO.day, scheduleEntries)
  const next = scheduleEntries.find(
    (entry) => entry.day === DEMO.day && entry.start > `${String(Math.floor(DEMO.minutes / 60)).padStart(2, '0')}:${String(DEMO.minutes % 60).padStart(2, '0')}`,
  )
  const lastName = user.name.split(' ').slice(-1)[0]
  const prepsOn = (day: (typeof ALL_DAYS)[number]) =>
    new Set(dayEntries(day, scheduleEntries).map((x) => x.code)).size
  const subjects = new Set(scheduleEntries.map((x) => x.code)).size
  const days = new Set(scheduleEntries.map((x) => x.day)).size
  const allGaps = ALL_DAYS.flatMap((d) => gapsOf(dayEntries(d, scheduleEntries)))
  const intervals = { total: allGaps.length, met: allGaps.filter((g) => g.ok).length }
  const todayPreps = prepsOn(DEMO.day)
  const atMax = ALL_DAYS.find((d) => prepsOn(d) >= MAX_PREPS)
  const isPublished = version !== null
  const recent = list('faculty').slice(0, 4)

  const exportExcel = () =>
    downloadCsv('my-teaching-schedule.csv', [
      ['Day', 'Start', 'End', 'Code', 'Subject', 'Block', 'Room'],
      ...scheduleEntries.map((e) => [e.day, formatTime(e.start), formatTime(e.end), e.code, e.title, e.block, e.room]),
    ])

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-blue-900">{DEMO.long}</p>
          <h1 className="text-[30px] font-bold text-blue-950">Good morning, {lastName}</h1>
          <p className="text-sm text-slate-500">Here’s your teaching week at a glance.</p>
        </div>
        {isPublished ? (
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2 text-xs font-bold text-emerald-800">
            ✓ Official schedule published · v{version}
          </span>
        ) : (
          <span className="rounded-full border border-amber-300 bg-amber-50 px-5 py-2 text-xs font-bold text-amber-800">
            Not yet published
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Today’s classes">
          <span className="text-3xl font-bold text-blue-950">{String(today.length).padStart(2, '0')}</span>
          <span className="text-xs text-slate-500">{hoursOf(today)} teaching hours</span>
        </Stat>
        <Stat label="Assigned subjects">
          <span className="text-3xl font-bold text-blue-950">{String(subjects).padStart(2, '0')}</span>
          <span className="text-xs text-slate-500">Across {days} teaching days</span>
        </Stat>
        <Stat label="Daily preparations">
          <span className="text-3xl font-bold text-blue-950">
            {todayPreps} / {MAX_PREPS}
          </span>
          <span className={`text-xs font-bold ${todayPreps <= MAX_PREPS ? 'text-emerald-700' : 'text-red-600'}`}>
            {dayName[DEMO.day]} · {todayPreps <= MAX_PREPS ? 'within the limit' : 'over the limit'}
          </span>
        </Stat>
        <Stat label="Next class">
          {next ? (
            <>
              <span className="text-3xl font-bold text-blue-950">{formatTime(next.start).replace(':00', '')}</span>
              <span className="text-xs text-slate-500">
                {next.code} · {next.block} · {next.room}
              </span>
            </>
          ) : (
            <span className="text-sm text-slate-500">No more classes today</span>
          )}
        </Stat>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_340px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 print:hidden">
            <div>
              <h2 className="text-lg font-bold text-blue-950">My teaching schedule</h2>
              <p className="text-xs text-slate-500">November 9–13, 2026</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-blue-950 hover:bg-slate-50">
                Print / PDF
              </button>
              <button type="button" onClick={exportExcel} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-blue-950 hover:bg-slate-50">
                Export Excel
              </button>
            </div>
          </div>
          <p className="mt-3 flex flex-wrap justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] text-emerald-800">
            <span className="font-bold">
              {intervals.met === intervals.total ? '✓' : '⚠'} {intervals.met} of {intervals.total} required intervals met
            </span>
            <span>At least 1 hour between every consecutive assignment</span>
          </p>
          <div className="mt-3">
            {isPublished ? (
              <TeachingGrid entries={scheduleEntries} row={44} />
            ) : (
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
                No published schedule yet. It will appear here once your Chairperson publishes.
              </p>
            )}
          </div>
          <p className="mt-3 text-right text-[10px] text-slate-500">All times in Philippine Standard Time</p>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-bold text-blue-950">Teaching load</h2>
            <p className="text-xs text-slate-500">Daily preparations · maximum {MAX_PREPS}</p>
            <div className="mt-4 space-y-3">
              {ALL_DAYS.map((d) => {
                const n = prepsOn(d)
                return (
                  <div key={d} className="flex items-center gap-3 text-xs">
                    <span className="w-20 font-bold text-blue-950">{dayName[d]}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${n >= MAX_PREPS ? 'bg-amber-500' : 'bg-blue-900'}`}
                        style={{ width: `${Math.min(100, (n / MAX_PREPS) * 100)}%` }}
                      />
                    </div>
                    <span className={`w-10 text-right font-bold ${n >= MAX_PREPS ? 'text-amber-600' : 'text-blue-950'}`}>
                      {n} / {MAX_PREPS}
                    </span>
                  </div>
                )
              })}
            </div>
            {atMax && (
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
                {dayName[atMax]} · Maximum daily preparations reached
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-blue-950">Notifications</h2>
              <Link to="/faculty/notifications" className="text-xs font-bold text-blue-900 hover:underline">
                View all
              </Link>
            </div>
            <ul className="mt-4 space-y-3">
              {recent.map((n) => (
                <li key={n.id} className="flex gap-3 text-xs">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${dot[n.tone]}`} />
                  <div>
                    <p className={n.isUnread ? 'font-bold text-blue-950' : 'text-blue-950'}>{n.title}</p>
                    <p className="text-slate-500">
                      {n.detail} · {n.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className={`font-bold ${isPublished ? 'text-emerald-700' : 'text-blue-950'}`}>
              {isPublished ? '✓ Published schedules' : 'Published schedules'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {isPublished
                ? `${scheduleEntries.length} official assignments · Version ${version} · Published ${new Date(publishedAt ?? 0).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`
                : 'Nothing published yet. Your Chairperson’s timetable will appear after publication.'}
            </p>
          </div>
          <Link to="/faculty/schedule" className="rounded-lg border border-blue-300 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-900 hover:bg-blue-100">
            View schedule &gt;
          </Link>
        </section>
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="font-bold text-blue-950">Unpublished schedules</h2>
            <p className="mt-1 text-xs text-amber-700">1 draft available · Preview only, not yet official</p>
          </div>
          <Link to="/faculty/unpublished" className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100">
            Preview draft &gt;
          </Link>
        </section>
      </div>

      <p className="mt-4 flex flex-wrap justify-between gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs text-slate-500">
        <span>Faculty access is view-only for teaching assignments. Contact your scheduling coordinator for corrections.</span>
        <span className="font-bold text-blue-950">CBIT / MSU-Naawan</span>
      </p>
    </div>
  )
}