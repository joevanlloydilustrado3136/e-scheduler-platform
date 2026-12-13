import { useMemo, useState, type FormEvent } from 'react'

import type { Department } from '../../data/facultyDirectory'
import type { Day } from '../../data/studentSchedule'
import type { ProspectusSemester } from '../../data/prospectus'

import { seedFaculty } from '../../data/facultyDirectory'
import { seedRooms } from '../../data/rooms'
import { seedSections } from '../../data/sections'

import {
  DAY_LIST,
  detectConflicts,
  conflictsForDept,
  sectionById,
  sectionName,
  facultyName,
  roomName,
  type SchedEntry,
} from '../../data/schedule'

import { useSchedule } from '../../context/scheduleContext'
import { useAuth } from '../../context/AuthContext'

const DEPARTMENTS: Department[] = ['DIT', 'DABM', 'DHM']
const SEMESTERS: ProspectusSemester[] = ['1st Semester', '2nd Semester', 'Summer']

type TimetableView = 'Overall' | 'Per Room' | 'Per Instructor' | 'Per Section'

const START_HOUR = 7
const END_HOUR = 19
const HOUR_HEIGHT = 72
const TIMETABLE_HEIGHT = (END_HOUR - START_HOUR) * HOUR_HEIGHT

const HOURS = Array.from(
  { length: END_HOUR - START_HOUR + 1 },
  (_, i) => START_HOUR + i,
)

const FACULTY_COLORS = [
  '#dbeafe',
  '#dcfce7',
  '#fef3c7',
  '#fce7f3',
  '#ede9fe',
  '#cffafe',
  '#ffedd5',
  '#e0e7ff',
  '#ccfbf1',
  '#f3e8ff',
]

function getFacultyColor(id: string) {
  let hash = 0

  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }

  return FACULTY_COLORS[hash % FACULTY_COLORS.length]
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

function formatClock(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  const period = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 || 12

  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`
}

function formatHour(hour: number) {
  const displayHour = hour % 12 || 12
  const period = hour >= 12 ? 'PM' : 'AM'

  return `${displayHour}:00 ${period}`
}

function departmentOf(entry: SchedEntry) {
  return sectionById(entry.sectionId)?.department
}

interface EditForm {
  facultyId: string
  roomId: string
  day: Day
  start: string
  end: string
}

export default function Scheduling() {
  const { user } = useAuth()
  const isChairperson = user?.role === 'chairperson'
  const userDepartment = DEPARTMENTS.includes(user?.department as Department)
    ? (user?.department as Department)
    : null

  const {
    draft,
    published,
    version,
    changes,
    update,
    generate,
    publish,
    discard,
  } = useSchedule()

  const [selectedDepartment, setSelectedDepartment] = useState<Department>(
    userDepartment ?? 'DIT',
  )
  // Chairpersons are locked to the department assigned to their account.
  const department: Department = isChairperson
    ? (userDepartment ?? 'DIT')
    : selectedDepartment
  const [semester, setSemester] = useState<ProspectusSemester>('1st Semester')
  const [timetableView, setTimetableView] = useState<TimetableView>('Overall')
  const [viewFilter, setViewFilter] = useState('All')
  const [scheduleView, setScheduleView] = useState<'draft' | 'published'>('draft')

  const [selectedEntry, setSelectedEntry] = useState<SchedEntry | null>(null)
  const [editForm, setEditForm] = useState<EditForm | null>(null)

  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const entries = scheduleView === 'draft' ? draft : published

  const departmentEntries = useMemo(
    () =>
      entries.filter(
        (entry) =>
          (!isChairperson || userDepartment !== null) &&
          departmentOf(entry) === department &&
          entry.semester === semester,
      ),
    [entries, department, semester, isChairperson, userDepartment],
  )

  const visibleEntries = useMemo(() => {
    if (timetableView === 'Overall' || viewFilter === 'All') {
      return departmentEntries
    }

    if (timetableView === 'Per Room') {
      return departmentEntries.filter(
        (entry) => entry.roomId === viewFilter,
      )
    }

    if (timetableView === 'Per Instructor') {
      return departmentEntries.filter(
        (entry) => entry.facultyId === viewFilter,
      )
    }

    return departmentEntries.filter(
      (entry) => entry.sectionId === viewFilter,
    )
  }, [departmentEntries, timetableView, viewFilter])

  const departmentSections = useMemo(
    () => seedSections.filter((section) => section.department === department),
    [department],
  )

  const sectionIds = useMemo(
    () => new Set(departmentSections.map((section) => section.id)),
    [departmentSections],
  )

  const conflicts = useMemo(() => {
    const allConflicts = detectConflicts(departmentEntries)

    return conflictsForDept(
      allConflicts,
      departmentEntries,
      sectionIds,
    )
  }, [departmentEntries, sectionIds])

  const hardConflicts = conflicts.filter(
    (conflict) => conflict.severity === 'hard',
  )

  const warningConflicts = conflicts.filter(
    (conflict) => conflict.severity === 'warning',
  )

  const facultyOptions = seedFaculty.filter(
    (faculty) =>
      faculty.department === department &&
      faculty.role !== 'Chairperson',
  )

  const roomOptions = seedRooms

  const currentVersion = version(department)
  const pendingChanges = changes(department, semester)

  function openEditor(entry: SchedEntry) {
    if (scheduleView === 'published') {
      setNotice('Switch to Draft to edit schedule entries.')
      return
    }

    setSelectedEntry(entry)

    setEditForm({
      facultyId: entry.facultyId,
      roomId: entry.roomId,
      day: entry.day,
      start: entry.start,
      end: entry.end,
    })

    setError('')
  }

  function closeEditor() {
    setSelectedEntry(null)
    setEditForm(null)
    setError('')
  }

  function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!selectedEntry || !editForm) return

    const start = toMinutes(editForm.start)
    const end = toMinutes(editForm.end)

    if (
      start < START_HOUR * 60 ||
      end > END_HOUR * 60 ||
      end <= start
    ) {
      setError('Schedule must be within 7:00 AM and 7:00 PM.')
      return
    }

    if (!facultyOptions.some((f) => f.id === editForm.facultyId)) {
      setError('Please select a valid faculty member.')
      return
    }

    const selectedRoom = roomOptions.find(
      (room) => room.id === editForm.roomId,
    )

    if (!selectedRoom) {
      setError('Please select a valid room.')
      return
    }

    if (selectedRoom.type !== selectedEntry.meetingType) {
      setError(
        `This ${selectedEntry.meetingType.toLowerCase()} meeting must use a ${selectedEntry.meetingType.toLowerCase()} room.`,
      )
      return
    }

    if (start % 30 !== 0 || end % 30 !== 0) {
      setError('Start and end times must use 30-minute intervals.')
      return
    }

    update(selectedEntry.id, {
      facultyId: editForm.facultyId,
      roomId: editForm.roomId,
      day: editForm.day,
      start: editForm.start,
      end: editForm.end,
    })

    setNotice('Schedule entry updated successfully.')
    closeEditor()
  }

  function handleGenerate() {
    if (scheduleView !== 'draft') return

    const result = generate(department, semester)

    setNotice(
      `Schedule generation completed. ${result.placed} classes placed, ${result.unplaced.length} classes unplaced.`,
    )

    closeEditor()
  }

  function handlePublish() {
    if (scheduleView !== 'draft') return

    if (hardConflicts.length > 0) {
      setNotice(
        `Cannot publish: resolve the ${hardConflicts.length} hard conflict(s) first.`,
      )
      return
    }

    if (pendingChanges === 0) {
      setNotice('There are no changes to publish.')
      return
    }

    if (
      !window.confirm(
        `Publish the ${department} draft schedule?`,
      )
    ) {
      return
    }

    publish(department, semester)
    setNotice('Schedule published successfully.')
  }

  function handleDiscard() {
    if (scheduleView !== 'draft') return

    if (
      !window.confirm(
        `Discard all draft changes for ${department}?`,
      )
    ) {
      return
    }

    discard(department, semester)
    setNotice('Draft changes discarded.')
    closeEditor()
  }

  function handleDepartmentChange(value: string) {
    if (isChairperson) return

    setSelectedDepartment(value as Department)
    setViewFilter('All')
    closeEditor()
    setNotice('')
  }

  function renderScheduleBlock(entry: SchedEntry) {
    const originalStart = toMinutes(entry.start)
    const originalEnd = toMinutes(entry.end)

    if (
      originalEnd <= START_HOUR * 60 ||
      originalStart >= END_HOUR * 60
    ) {
      return null
    }

    const start = Math.max(originalStart, START_HOUR * 60)
    const end = Math.min(originalEnd, END_HOUR * 60)

    const top =
      ((start - START_HOUR * 60) / 60) * HOUR_HEIGHT

    const height = Math.max(
      32,
      ((end - start) / 60) * HOUR_HEIGHT - 4,
    )

    const color = getFacultyColor(entry.facultyId)

    return (
      <button
        key={entry.id}
        type="button"
        onClick={() => openEditor(entry)}
        title={`${entry.title}\n${facultyName(entry.facultyId)}\n${roomName(entry.roomId)}\n${formatClock(entry.start)} - ${formatClock(entry.end)}`}
        className={`absolute left-1 right-1 z-10 overflow-hidden rounded-lg border border-slate-200 p-2 text-left shadow-sm transition hover:z-20 hover:shadow-md ${
          scheduleView === 'draft'
            ? 'cursor-pointer hover:ring-2 hover:ring-blue-400'
            : 'cursor-default'
        }`}
        style={{
          top,
          height,
          backgroundColor: color,
        }}
      >
        <p className="truncate text-xs font-bold text-slate-800">
          {entry.code} · {entry.meetingType}
        </p>

        <p className="truncate text-xs font-medium text-slate-700">
          {entry.title}
        </p>

        <p className="mt-1 truncate text-[10px] text-slate-600">
          {facultyName(entry.facultyId)}
        </p>

        <p className="truncate text-[10px] text-slate-600">
          {roomName(entry.roomId)}
        </p>

        {height >= 75 && (
          <p className="mt-1 truncate text-[10px] text-slate-500">
            {formatClock(entry.start)} – {formatClock(entry.end)}
          </p>
        )}
      </button>
    )
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 md:p-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">
              Scheduling
            </h1>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
              {department}
            </span>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage class schedules, faculty assignments, and room allocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isChairperson ? (
            <div
              className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700"
              aria-label="Assigned department"
              title="Your account can only access its assigned department schedule."
            >
              {userDepartment ?? 'Department not assigned'}
            </div>
          ) : (
            <select
              value={department}
              onChange={(e) => handleDepartmentChange(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500"
              aria-label="Select department"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          )}

          <select
            value={semester}
            onChange={(event) => {
              setSemester(event.target.value as ProspectusSemester)
              setViewFilter('All')
              closeEditor()
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500"
            aria-label="Select semester"
          >
            {SEMESTERS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={scheduleView !== 'draft'}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Generate Schedule
          </button>
        </div>
      </div>

      {isChairperson && !userDepartment && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Your chairperson account has no valid department assigned. Contact the administrator to update your account before managing schedules.
        </div>
      )}

      {/* NOTIFICATIONS */}
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800"
        >
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice('')}
            className="ml-3 font-bold"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* SCHEDULE SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Scheduled Classes</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {departmentEntries.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Sections</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {departmentSections.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Hard Conflicts</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {hardConflicts.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-slate-500">Warnings</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {warningConflicts.length}
          </p>
        </div>
      </div>

      {/* VERSION AND VIEW CONTROLS */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold text-slate-900">
              Academic Schedule
            </h2>

            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              Draft v{currentVersion.draft}
            </span>

            <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
              Published v{currentVersion.published}
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-500">
            {pendingChanges} unpublished change(s)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setScheduleView('draft')
                closeEditor()
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium ${
                scheduleView === 'draft'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Draft
            </button>

            <button
              type="button"
              onClick={() => {
                setScheduleView('published')
                closeEditor()
              }}
              className={`rounded-md px-4 py-2 text-sm font-medium ${
                scheduleView === 'published'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Published
            </button>
          </div>

          <button
            type="button"
            onClick={handleDiscard}
            disabled={scheduleView !== 'draft' || pendingChanges === 0}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Discard
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={scheduleView !== 'draft' || pendingChanges === 0}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Publish Schedule
          </button>
        </div>
      </div>

      {/* TIMETABLE */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Weekly Timetable · {semester}
            </h2>

            <p className="text-xs text-slate-500">
              7:00 AM – 7:00 PM · Monday – Friday · 30-minute scheduling intervals
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={timetableView}
              onChange={(event) => {
                setTimetableView(event.target.value as TimetableView)
                setViewFilter('All')
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
              aria-label="Timetable view"
            >
              <option value="Overall">Overall</option>
              <option value="Per Room">Per Room</option>
              <option value="Per Instructor">Per Instructor</option>
              <option value="Per Section">Per Section</option>
            </select>

            {timetableView !== 'Overall' && (
              <select
                value={viewFilter}
                onChange={(event) => setViewFilter(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                aria-label={`Filter ${timetableView}`}
              >
                <option value="All">
                  All {timetableView === 'Per Room'
                    ? 'Rooms'
                    : timetableView === 'Per Instructor'
                      ? 'Instructors'
                      : 'Sections'}
                </option>

                {timetableView === 'Per Room' &&
                  roomOptions
                    .filter((room) => room.department === department)
                    .map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}

                {timetableView === 'Per Instructor' &&
                  facultyOptions.map((faculty) => (
                    <option key={faculty.id} value={faculty.id}>
                      {faculty.name}
                    </option>
                  ))}

                {timetableView === 'Per Section' &&
                  departmentSections.map((section) => (
                    <option key={section.id} value={section.id}>
                      {section.section}
                    </option>
                  ))}
              </select>
            )}
          </div>

          {scheduleView === 'draft' && (
            <p className="text-xs text-blue-600">
              Select a class block to edit its schedule.
            </p>
          )}
        </div>

        <div className="overflow-x-auto">
          <div
            className="min-w-[1050px]"
            style={{
              display: 'grid',
              gridTemplateColumns: '76px repeat(5, minmax(180px, 1fr))',
              gridTemplateRows: `56px ${TIMETABLE_HEIGHT}px`,
              alignItems: 'stretch',
            }}
          >
            <div className="flex h-14 items-center justify-center border-b border-r border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
              TIME
            </div>

            {DAY_LIST.map((day) => (
              <div
                key={day}
                className="flex h-14 items-center justify-center border-b border-r border-slate-200 bg-slate-50 text-sm font-bold text-slate-800"
              >
                {day}
              </div>
            ))}

            <div
              className="relative border-r border-slate-200 bg-white"
              style={{ height: TIMETABLE_HEIGHT }}
            >
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="absolute right-2 -translate-y-1/2 text-right text-[11px] font-medium text-slate-500"
                  style={{
                    top: (hour - START_HOUR) * HOUR_HEIGHT,
                  }}
                >
                  {formatHour(hour)}
                </div>
              ))}
            </div>

            {DAY_LIST.map((day) => {
              const dayEntries = visibleEntries.filter(
                (entry) => entry.day === day,
              )

              return (
                <div
                  key={day}
                  className="relative border-r border-slate-200"
                  style={{
                    height: TIMETABLE_HEIGHT,
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, #e2e8f0 0px, #e2e8f0 1px, transparent 1px, transparent 72px)',
                  }}
                >
                  {dayEntries.length > 0 ? (
                    dayEntries.map((entry) => renderScheduleBlock(entry))
                    ) : null}
                </div>
              )
            })}
          </div>
        </div>

        {visibleEntries.length === 0 && (
          <div className="border-t border-slate-200 bg-amber-50 px-4 py-5 text-center">
            <p className="text-sm font-semibold text-amber-800">
              No classes are scheduled for this selection.
            </p>
            <p className="mt-1 text-xs text-amber-700">
              {scheduleView === 'draft'
                ? 'Generate the schedule or choose another room, instructor, section, or semester.'
                : 'There are no published classes matching this room, instructor, section, or semester.'}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            Legend:
          </span>

          <span>Each color represents an instructor.</span>

          <span>Class blocks show subject, instructor, and room.</span>
        </div>
      </div>

      {/* CONFLICT REPORT */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Schedule Validation
            </h2>

            <p className="text-xs text-slate-500">
              Detected scheduling conflicts for {department}.
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              hardConflicts.length > 0
                ? 'bg-red-100 text-red-700'
                : 'bg-green-100 text-green-700'
            }`}
          >
            {hardConflicts.length > 0
              ? 'Needs Attention'
              : 'No Hard Conflicts'}
          </span>
        </div>

        {conflicts.length === 0 ? (
          <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
            No scheduling conflicts detected for this department.
          </div>
        ) : (
          <div className="space-y-3">
            {conflicts.map((conflict) => (
              <div
                key={conflict.id}
                className={`rounded-lg border p-3 ${
                  conflict.severity === 'hard'
                    ? 'border-red-200 bg-red-50'
                    : 'border-amber-200 bg-amber-50'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-bold ${
                      conflict.severity === 'hard'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {conflict.kind}
                  </span>

                  <span className="text-[10px] font-semibold uppercase text-slate-500">
                    {conflict.severity}
                  </span>
                </div>

                <p className="mt-1 text-sm text-slate-700">
                  {conflict.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* EDIT SCHEDULE MODAL */}
      {selectedEntry && editForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor()
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-schedule-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 p-5">
              <div>
                <h2
                  id="edit-schedule-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Edit Schedule
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedEntry.code} · {selectedEntry.title} ({selectedEntry.meetingType})
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {sectionName(selectedEntry.sectionId)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditor}
                className="rounded-lg p-2 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close editor"
              >
                ×
              </button>
            </div>

            <form onSubmit={saveEntry} className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Instructor
                </label>

                <select
                  value={editForm.facultyId}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      facultyId: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  {facultyOptions.map((faculty) => (
                    <option key={faculty.id} value={faculty.id}>
                      {faculty.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Room
                </label>

                <select
                  value={editForm.roomId}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      roomId: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  {roomOptions
                    .filter(
                      (room) =>
                        room.type === selectedEntry.meetingType &&
                        room.department === department,
                    )
                    .map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} ({room.status})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">
                  Day
                </label>

                <select
                  value={editForm.day}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      day: e.target.value as Day,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  {DAY_LIST.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Start Time
                  </label>

                  <input
                    type="time"
                    min="07:00"
                    max="18:59"
                    value={editForm.start}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        start: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    End Time
                  </label>

                  <input
                    type="time"
                    min="07:01"
                    max="19:00"
                    value={editForm.end}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        end: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}