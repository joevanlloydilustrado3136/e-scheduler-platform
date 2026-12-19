import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  getCoursesByDepartment,
  subscribeToProspectusUpdates,
  type ProspectusCourse,
  type ProspectusDepartment,
} from '../../data/prospectus'
import TeachingGrid from '../../components/TeachingGrid'
import {
  ALL_DAYS,
  MAX_PREPS,
  gapsOf,
  hoursOf,
  type TeachEntry,
} from '../../data/facultySchedule'
import { formatTime, toMinutes } from '../../data/studentSchedule'
import {
  getPublishedSchedule,
  subscribeToPublishedSchedule,
  type PublishedScheduleEntry,
} from '../../data/publishedSchedule'
import { downloadCsv } from '../../lib/exportCsv'

const select =
  'h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none focus:ring-2 focus:ring-blue-800'

const FACULTY_INSTRUCTOR_IDS: Record<string, string> = {
  u3: 'i03', // Maria B. Clara (DIT)
  u7: 'i06', // Carlos M. Villanueva (DABM)
  u9: 'i06', // Angelica R. Tan (DHM)
}

function toTeachEntry(
  entry: PublishedScheduleEntry,
): TeachEntry | null {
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

export default function TeachingSchedule() {
  const { user } = useAuth()

  const department = (user?.department ?? 'DIT') as ProspectusDepartment
  const instructorId = user
    ? FACULTY_INSTRUCTOR_IDS[user.id]
    : undefined

  const [prospectusCourses, setProspectusCourses] =
    useState<ProspectusCourse[]>(
      () => getCoursesByDepartment(department),
    )

  const [publishedEntries, setPublishedEntries] =
    useState<PublishedScheduleEntry[]>(
      () => getPublishedSchedule(department)?.entries ?? [],
    )

  const [publishedVersion, setPublishedVersion] =
    useState<number | null>(
      () => getPublishedSchedule(department)?.version ?? null,
    )

  const [subject, setSubject] = useState('all')
  const [block, setBlock] = useState('all')
  const [selected, setSelected] = useState<TeachEntry | null>(null)

  // Refresh prospectus courses.
  useEffect(() => {
    const refresh = () => {
      setProspectusCourses(getCoursesByDepartment(department))
    }

    return subscribeToProspectusUpdates(refresh)
  }, [department])

  // Refresh published timetable.
  useEffect(() => {
    const refresh = () => {
      const published = getPublishedSchedule(department)

      setPublishedEntries(published?.entries ?? [])
      setPublishedVersion(published?.version ?? null)
    }

    refresh()

    return subscribeToPublishedSchedule(refresh, department)
  }, [department])

  // Show only published sections assigned to this faculty member.
  const scheduleEntries = useMemo(() => {
    if (!instructorId) return []

    return publishedEntries
      .filter(
        (entry) => entry.instructorId === instructorId,
      )
      .map(toTeachEntry)
      .filter(
        (entry): entry is TeachEntry => entry !== null,
      )
      .sort(
        (a, b) =>
          ALL_DAYS.indexOf(a.day) -
            ALL_DAYS.indexOf(b.day) ||
          toMinutes(a.start) - toMinutes(b.start),
      )
  }, [publishedEntries, instructorId])

  const courseByCode = new Map(
    prospectusCourses.map((course) => [
      course.courseCode.toLowerCase(),
      course,
    ]),
  )

  const entries = scheduleEntries.map((entry) => ({
    ...entry,
    title:
      courseByCode.get(entry.code.toLowerCase())
        ?.courseTitle ?? entry.title,
    courseId: courseByCode.get(
      entry.code.toLowerCase(),
    )?.id,
  }))

  const subjects = [
    ...new Set(entries.map((entry) => entry.code)),
  ]

  const blocks = [
    ...new Set(entries.map((entry) => entry.block)),
  ]

  const shown = entries.filter(
    (entry) =>
      (subject === 'all' || entry.code === subject) &&
      (block === 'all' || entry.block === block),
  )

  const allGaps = ALL_DAYS.flatMap((day) =>
    gapsOf(
      scheduleEntries.filter(
        (entry) => entry.day === day,
      ),
    ),
  )

  const intervals = {
    total: allGaps.length,
    met: allGaps.filter((gap) => gap.ok).length,
  }

  const preparations = ALL_DAYS.map((day) => {
    const count = new Set(
      scheduleEntries
        .filter((entry) => entry.day === day)
        .map((entry) => entry.code),
    ).size

    return `${day} ${count}/${MAX_PREPS}`
  })

  const hasFilters =
    subject !== 'all' || block !== 'all'

  const clear = () => {
    setSubject('all')
    setBlock('all')
  }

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
      ...shown.map((entry) => [
        entry.day,
        formatTime(entry.start),
        formatTime(entry.end),
        entry.code,
        entry.title,
        entry.block,
        entry.room,
      ]),
    ])

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold tracking-wide text-slate-500">
            FACULTY PORTAL
          </p>

          <h1 className="mt-1 text-[30px] font-bold text-blue-950">
            My Teaching Schedule
          </h1>

          <p className="text-sm text-slate-500">
            Official published schedule · 1st Semester,
            AY 2026–2027
          </p>

          {publishedVersion !== null && (
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              Published schedule version {publishedVersion}
            </p>
          )}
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
            disabled={shown.length === 0}
            className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            Export Excel
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Assignments', String(scheduleEntries.length)],
          ['Prospectus courses', String(subjects.length)],
          [
            'Teaching hours / week',
            String(hoursOf(scheduleEntries)),
          ],
          [
            'Intervals met',
            `${intervals.met} of ${intervals.total}`,
          ],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <p className="text-xs text-slate-500">
              {label}
            </p>

            <p className="mt-1 text-2xl font-bold text-blue-950">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 print:hidden">
        <span className="text-xs text-slate-500">
          Filter by
        </span>

        <select
          aria-label="Subject"
          value={subject}
          onChange={(event) =>
            setSubject(event.target.value)
          }
          className={select}
        >
          <option value="all">
            All prospectus subjects
          </option>

          {subjects.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>

        <select
          aria-label="Block"
          value={block}
          onChange={(event) =>
            setBlock(event.target.value)
          }
          className={select}
        >
          <option value="all">All blocks</option>

          {blocks.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={clear}
            className="text-xs font-bold text-blue-900 underline"
          >
            Clear filters
          </button>
        )}

        {prospectusCourses.length === 0 && (
          <span className="text-xs text-amber-700">
            No courses have been added to the {department}{' '}
            Prospectus yet.
          </span>
        )}

        <span className="ml-auto text-xs text-slate-500">
          Daily preparations: {preparations.join(' · ')}
        </span>
      </div>

      {!instructorId ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <p className="font-bold text-amber-900">
            This faculty account is not connected to an
            instructor record.
          </p>

          <p className="mt-1 text-sm text-amber-800">
            Ask the administrator to configure the
            instructor mapping.
          </p>
        </div>
      ) : publishedVersion === null ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-bold text-blue-950">
            No published schedule yet
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Your Chairperson's timetable will appear here
            after publication.
          </p>
        </div>
      ) : shown.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-bold text-blue-950">
            No assignments match your filters
          </p>

          <p className="mt-1 text-sm text-slate-500">
            There are no published sections assigned to
            this instructor with the selected filters.
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={clear}
              className="mt-4 rounded-lg bg-blue-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
          <TeachingGrid
            entries={shown}
            row={64}
            onSelect={setSelected}
          />

          <p className="mt-3 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
            <span>
              All times in Philippine Standard Time ·
              View-only access
            </span>

            <span className="font-bold text-blue-950 print:hidden">
              Select an assignment to see its details.
            </span>
          </p>
        </section>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 print:hidden"
          onClick={() => setSelected(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Assignment details"
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="text-[11px] font-bold tracking-wide text-slate-500">
              {selected.code}
            </p>

            <h3 className="mt-1 text-xl font-bold text-blue-950">
              {selected.title}
            </h3>

            <dl className="mt-4 space-y-2 text-sm">
              {[
                ['Day', selected.day],
                [
                  'Time',
                  `${formatTime(selected.start)} – ${formatTime(selected.end)}`,
                ],
                ['Block', selected.block],
                ['Room', selected.room],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4"
                >
                  <dt className="text-slate-500">
                    {label}
                  </dt>

                  <dd className="text-right font-bold text-blue-950">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
              View-only. Contact your Chairperson to
              request a change.
            </p>

            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-4 h-10 w-full rounded-lg bg-blue-900 text-sm font-bold text-white hover:bg-blue-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}