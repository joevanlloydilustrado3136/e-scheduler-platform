
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import TeachingGrid from '../../components/TeachingGrid'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationsContext'
import {
  ALL_DAYS,
  MAX_PREPS,
  gapsOf,
  hoursOf,
  type TeachEntry,
} from '../../data/facultySchedule'
import { formatTime, toMinutes, type Day } from '../../data/studentSchedule'
import {
  getPublishedSchedule,
  subscribeToPublishedSchedule,
  type PublishedScheduleEntry,
} from '../../data/publishedSchedule'
import {
  getFacultyPublishedEntries,
  isFacultyLinked,
} from '../../data/facultyPublishedSchedule'
import {
  getCoursesByDepartment,
  subscribeToProspectusUpdates,
  type ProspectusCourse,
  type ProspectusDepartment,
} from '../../data/prospectus'
import { downloadCsv } from '../../lib/exportCsv'

const dayName: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
}

const dot = {
  blue: 'bg-blue-900',
  amber: 'bg-amber-500',
  green: 'bg-emerald-600',
  slate: 'bg-slate-500',
  red: 'bg-red-600',
}

const weekday: Record<number, Day | undefined> = {
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
}

function Stat({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <div className="mt-2 flex flex-wrap items-baseline gap-2">
        {children}
      </div>
    </div>
  )
}

function toTeachEntry(
  entry: PublishedScheduleEntry,
): TeachEntry | null {
  // Faculty timetable supports Monday to Friday only.
  // Explicitly exclude Saturday before assigning the Day type.
  if (entry.day === 'Sat') return null

  return {
    id: entry.id,
    day: entry.day,
    start: entry.start,
    end: entry.end,
    code: entry.code,
    title: entry.title,
    block: entry.block,
    room: entry.room,
  }
}

export default function FacultyDashboard() {
  const { user } = useAuth()
  const { list } = useNotifications()

  const department = (
    user?.department ?? 'DIT'
  ) as ProspectusDepartment

  const [prospectusCourses, setProspectusCourses] =
    useState<ProspectusCourse[]>(
      () => getCoursesByDepartment(department),
    )

  const [published, setPublished] = useState(
    () => getPublishedSchedule(department),
  )

  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const refresh = () => {
      setProspectusCourses(
        getCoursesByDepartment(department),
      )
    }

    return subscribeToProspectusUpdates(refresh)
  }, [department])

  useEffect(() => {
    const refresh = () => {
      setPublished(getPublishedSchedule(department))
    }

    refresh()

    return subscribeToPublishedSchedule(
      refresh,
      department,
    )
  }, [department])

  useEffect(() => {
    const id = window.setInterval(
      () => setNow(new Date()),
      60_000,
    )

    return () => window.clearInterval(id)
  }, [])

  const publishedEntries = published?.entries ?? []
  const facultyName = user?.name ?? ''

  const facultyLinked = isFacultyLinked(
    facultyName,
    publishedEntries,
  )

  const ownPublishedEntries = useMemo(
    () =>
      getFacultyPublishedEntries(
        facultyName,
        publishedEntries,
      ),
    [facultyName, publishedEntries],
  )

  const scheduleEntries = useMemo(
    () =>
      ownPublishedEntries
        .map(toTeachEntry)
        .filter(
          (entry): entry is TeachEntry =>
            entry !== null,
        )
        .sort(
          (a, b) =>
            ALL_DAYS.indexOf(a.day) -
              ALL_DAYS.indexOf(b.day) ||
            toMinutes(a.start) - toMinutes(b.start),
        ),
    [ownPublishedEntries],
  )

  const courseByCode = new Map(
    prospectusCourses.map((course) => [
      course.courseCode.trim().toLowerCase(),
      course,
    ]),
  )

  const displayEntries = scheduleEntries.map(
    (entry) => ({
      ...entry,
      title:
        courseByCode.get(
          entry.code.trim().toLowerCase(),
        )?.courseTitle ?? entry.title,
      courseId: courseByCode.get(
        entry.code.trim().toLowerCase(),
      )?.id,
    }),
  )

  const todayDay = weekday[now.getDay()]

  const today = todayDay
    ? scheduleEntries.filter(
        (entry) => entry.day === todayDay,
      )
    : []

  const currentMinutes =
    now.getHours() * 60 + now.getMinutes()

  const next = today
    .filter(
      (entry) => toMinutes(entry.start) > currentMinutes,
    )
    .sort(
      (a, b) =>
        toMinutes(a.start) - toMinutes(b.start),
    )[0]

  const subjects = new Set(
    scheduleEntries.map((entry) => entry.code),
  ).size

  const days = new Set(
    scheduleEntries.map((entry) => entry.day),
  ).size

  const todayPreps = new Set(
    today.map((entry) => entry.code),
  ).size

  const dailyPreps = ALL_DAYS.map((day) => ({
    day,
    count: new Set(
      scheduleEntries
        .filter((entry) => entry.day === day)
        .map((entry) => entry.code),
    ).size,
  }))

  const atMax = dailyPreps.find(
    (item) => item.count >= MAX_PREPS,
  )

  const gaps = ALL_DAYS.flatMap((day) =>
    gapsOf(
      scheduleEntries.filter(
        (entry) => entry.day === day,
      ),
    ),
  )

  const intervals = {
    total: gaps.length,
    met: gaps.filter((gap) => gap.ok).length,
  }

  const recent = list('faculty').slice(0, 4)

  const publishedAt = published?.publishedAt
    ? new Date(published.publishedAt).toLocaleString(
        'en-PH',
        {
          dateStyle: 'medium',
          timeStyle: 'short',
        },
      )
    : null

  const lastName =
    facultyName.trim().split(/\s+/).slice(-1)[0] ||
    'Faculty'

  const exportExcel = () =>
    downloadCsv('my-teaching-schedule.csv', [
      [
        'Day',
        'Start',
        'End',
        'Code',
        'Subject',
        'Block',
        'Room',
      ],
      ...displayEntries.map((entry) => [
        entry.day,
        formatTime(entry.start),
        formatTime(entry.end),
        entry.code,
        entry.title,
        entry.block,
        entry.room,
      ]),
    ])

  if (!user) return null

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-blue-900">
            {now.toLocaleDateString('en-PH', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>

          <h1 className="text-[30px] font-bold text-blue-950">
            Good morning, {lastName}
          </h1>

          <p className="text-sm text-slate-500">
            Here’s your teaching week at a glance.
          </p>

          {published && (
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              Published schedule version {published.version}
              {publishedAt ? ` · Published ${publishedAt}` : ''}
            </p>
          )}
        </div>

        {published ? (
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-5 py-2 text-xs font-bold text-emerald-800">
            ✓ Official schedule published
          </span>
        ) : (
          <span className="rounded-full border border-amber-300 bg-amber-50 px-5 py-2 text-xs font-bold text-amber-800">
            No published schedule
          </span>
        )}
      </div>

      {!published ? (
        <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <h2 className="font-bold text-amber-950">
            No published schedule yet
          </h2>

          <p className="mt-1 text-sm text-amber-800">
            Your Chairperson’s timetable will appear here after publication.
          </p>
        </section>
      ) : !facultyLinked ? (
        <section className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <h2 className="font-bold text-amber-950">
            Faculty account is not linked to an instructor record
          </h2>

          <p className="mt-1 text-sm text-amber-800">
            Ask the Chairperson to make the faculty roster name match your account name: {user.name}.
          </p>
        </section>
      ) : (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Today’s classes">
              <span className="text-3xl font-bold text-blue-950">
                {String(today.length).padStart(2, '0')}
              </span>

              <span className="text-xs text-slate-500">
                {hoursOf(today)} teaching hours
              </span>
            </Stat>

            <Stat label="Assigned subjects">
              <span className="text-3xl font-bold text-blue-950">
                {String(subjects).padStart(2, '0')}
              </span>

              <span className="text-xs text-slate-500">
                Across {days} teaching days
              </span>
            </Stat>

            <Stat label="Daily preparations">
              <span className="text-3xl font-bold text-blue-950">
                {todayPreps} / {MAX_PREPS}
              </span>

              <span
                className={`text-xs font-bold ${
                  todayPreps <= MAX_PREPS
                    ? 'text-emerald-700'
                    : 'text-red-600'
                }`}
              >
                {todayDay ? dayName[todayDay] : 'Weekend'} ·{' '}
                {todayPreps <= MAX_PREPS
                  ? 'within the limit'
                  : 'over the limit'}
              </span>
            </Stat>

            <Stat label="Next class">
              {next ? (
                <>
                  <span className="text-3xl font-bold text-blue-950">
                    {formatTime(next.start).replace(':00', '')}
                  </span>

                  <span className="text-xs text-slate-500">
                    {next.code} · {next.block} · {next.room}
                  </span>
                </>
              ) : (
                <span className="text-sm text-slate-500">
                  No more classes today
                </span>
              )}
            </Stat>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_340px]">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 print:hidden">
                <div>
                  <h2 className="text-lg font-bold text-blue-950">
                    My teaching schedule
                  </h2>

                  <p className="text-xs text-slate-500">
                    {published.semester}, AY {published.academicYear} · Version {published.version}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-blue-950 hover:bg-slate-50"
                  >
                    Print / PDF
                  </button>

                  <button
                    type="button"
                    onClick={exportExcel}
                    disabled={displayEntries.length === 0}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-blue-950 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Export Excel
                  </button>
                </div>
              </div>

              <p className="mt-3 flex flex-wrap justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-[11px] text-emerald-800">
                <span className="font-bold">
                  {intervals.met === intervals.total ? '✓' : '⚠'}{' '}
                  {intervals.met} of {intervals.total} required intervals met
                </span>

                <span>
                  At least 1 hour between every consecutive assignment
                </span>
              </p>

              {displayEntries.length ? (
                <div className="mt-3">
                  <TeachingGrid
                    entries={displayEntries}
                    row={44}
                  />
                </div>
              ) : (
                <p className="mt-5 rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                  No assignments have been published for your faculty account.
                </p>
              )}

              <p className="mt-3 text-right text-[10px] text-slate-500">
                All times in Philippine Standard Time
              </p>
            </section>

            <div className="space-y-4">
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="text-lg font-bold text-blue-950">
                  Teaching load
                </h2>

                <p className="text-xs text-slate-500">
                  Daily preparations · maximum {MAX_PREPS}
                </p>

                <div className="mt-4 space-y-3">
                  {dailyPreps.map(({ day, count }) => (
                    <div
                      key={day}
                      className="flex items-center gap-3 text-xs"
                    >
                      <span className="w-20 font-bold text-blue-950">
                        {dayName[day]}
                      </span>

                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            count >= MAX_PREPS
                              ? 'bg-amber-500'
                              : 'bg-blue-900'
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              (count / MAX_PREPS) * 100,
                            )}%`,
                          }}
                        />
                      </div>

                      <span
                        className={`w-10 text-right font-bold ${
                          count >= MAX_PREPS
                            ? 'text-amber-600'
                            : 'text-blue-950'
                        }`}
                      >
                        {count} / {MAX_PREPS}
                      </span>
                    </div>
                  ))}
                </div>

                {atMax && (
                  <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
                    {dayName[atMax.day]} · Maximum daily preparations reached
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-blue-950">
                    Notifications
                  </h2>

                  <Link
                    to="/faculty/notifications"
                    className="text-xs font-bold text-blue-900 hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <ul className="mt-4 space-y-3">
                  {recent.length ? (
                    recent.map((n) => (
                      <li
                        key={n.id}
                        className="flex gap-3 text-xs"
                      >
                        <span
                          className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${dot[n.tone]}`}
                        />

                        <div>
                          <p
                            className={
                              n.isUnread
                                ? 'font-bold text-blue-950'
                                : 'text-blue-950'
                            }
                          >
                            {n.title}
                          </p>

                          <p className="text-slate-500">
                            {n.detail} · {n.time}
                          </p>
                        </div>
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-slate-500">
                      No recent notifications.
                    </li>
                  )}
                </ul>
              </section>
            </div>
          </div>
        </>
      )}

      <p className="mt-4 flex flex-wrap justify-between gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs text-slate-500">
        <span>
          Faculty access is view-only for teaching assignments. Contact your scheduling coordinator for corrections.
        </span>

        <span className="font-bold text-blue-950">
          CBIT / MSU-Naawan
        </span>
      </p>
    </div>
  )
}
