import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationsContext'
import { getCoursesByDepartment, subscribeToProspectusUpdates, type ProspectusCourse, type ProspectusDepartment } from '../../data/prospectus'
import { draftTuesday, gapText, gapsOf, hhmm, type TeachEntry } from '../../data/facultySchedule'
import { formatTime, toMinutes } from '../../data/studentSchedule'

const remarksKey = (userId: string) => `escheduler:v1:faculty-remarks:${userId}`

function loadRemarks(userId: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(remarksKey(userId))
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function saveRemarks(userId: string, value: Record<string, string>) {
  try {
    localStorage.setItem(remarksKey(userId), JSON.stringify(value))
  } catch {
    /* storage unavailable */
  }
}

export default function Unpublished() {
  const { user } = useAuth()
  const { push } = useNotifications()
  const department = (user?.department ?? 'DIT') as ProspectusDepartment
  const [prospectusCourses, setProspectusCourses] = useState<ProspectusCourse[]>(
    () => getCoursesByDepartment(department),
  )

  useEffect(() => {
    const refresh = () => setProspectusCourses(getCoursesByDepartment(department))
    const unsubscribe = subscribeToProspectusUpdates(refresh)
    return unsubscribe
  }, [department])

  const courseByCode = new Map(
    prospectusCourses.map((course) => [course.courseCode.toLowerCase(), course]),
  )
  const displayDraftTuesday = draftTuesday.map((entry) => ({
    ...entry,
    title: courseByCode.get(entry.code.toLowerCase())?.courseTitle ?? entry.code,
    courseId: courseByCode.get(entry.code.toLowerCase())?.id,
  }))

  const gaps = gapsOf(draftTuesday)
  const gapBefore = (e: TeachEntry) => gaps.find((g) => g.to.id === e.id)
  const bad = gaps.find((g) => !g.ok)

  const [remarks, setRemarks] = useState<Record<string, string>>(() => loadRemarks(user?.id ?? 'guest'))
  const [editing, setEditing] = useState<TeachEntry | null>(null)
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)

  const open = (e: TeachEntry) => {
    setEditing(e)
    setText(remarks[e.id] ?? '')
  }
  const submit = () => {
    if (!editing || !text.trim()) return
    const remark = text.trim()
    const next = { ...remarks, [editing.id]: remark }
    setRemarks(next)
    saveRemarks(user?.id ?? 'guest', next)

    // Deliver the remark to the Chairperson of the faculty member's department (FR-31)
    push({
      role: 'chairperson',
      department: user?.department,
      kind: 'FACULTY REMARK',
      tone: 'amber',
      title: `Faculty remark on ${editing.code} · ${editing.block}`,
      detail: `${user?.name ?? 'A faculty member'} · Tuesday ${formatTime(editing.start)} – ${formatTime(editing.end)} · ${editing.room}: “${remark}”`,
      link: { label: 'Open scheduling →', to: '/chairperson/scheduling' },
    })

    setEditing(null)
    setSent(true)
    window.setTimeout(() => setSent(false), 3000)
  }

  const strip: { key: string; kind: 'class' | 'short' | 'req' | 'free'; top: string; sub: string }[] = []
  displayDraftTuesday.forEach((e, i) => {
    if (i > 0) {
      const g = gaps[i - 1]
      const end = toMinutes(g.from.end)
      if (!g.ok) {
        strip.push({ key: `g${i}`, kind: 'short', top: `${g.minutes} min`, sub: 'Too short' })
      } else {
        strip.push({ key: `r${i}`, kind: 'req', top: 'Required interval', sub: `${formatTime(g.from.end)} – ${formatTime(hhmm(end + 60))}` })
        if (g.minutes > 60) {
          strip.push({ key: `f${i}`, kind: 'free', top: 'Unassigned', sub: `${formatTime(hhmm(end + 60))} – ${formatTime(g.to.start)}` })
        }
      }
    }
    strip.push({ key: e.id, kind: 'class', top: `${e.code} · ${e.block.split(' ')[1]}`, sub: `${formatTime(e.start)} – ${formatTime(e.end)}` })
  })

  const stripStyle = {
    class: 'border-blue-500 bg-blue-50 text-blue-950',
    short: 'border-red-500 bg-red-50 text-red-700',
    req: 'border-emerald-300 bg-emerald-50 text-emerald-800',
    free: 'border-slate-200 bg-slate-50 text-slate-500',
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold tracking-wide text-blue-900">SCHEDULE PREVIEW</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[30px] font-bold text-blue-950">Unpublished schedules</h1>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold text-amber-800">UNPUBLISHED</span>
          </div>
          <p className="text-sm text-slate-500">Maria B. Clara · 1st Semester, AY 2026–2027 · Draft v2 · Updated November 9, 2026 at 4:30 PM</p>
        </div>
        <button type="button" onClick={() => window.print()} className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-blue-950 hover:bg-slate-50 print:hidden">
          ↓ Download draft PDF
        </button>
      </div>

      <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        <span className="font-bold">⚠ Preview only. This draft is not official.</span>{' '}
        Continue following your published schedule until a new version is released.
      </p>

      {sent && (
        <p role="status" className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">
          ✓ Remark sent to the Chairperson
        </p>
      )}

      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-blue-950">Teaching assignments</h2>
            <p className="text-xs text-slate-500">Revised Tuesday assignments · November 10, 2026</p>
          </div>
          <span className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-blue-950">Tuesday, Nov 10</span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-[10.5px] font-bold tracking-wide text-slate-500">
                <th className="px-4 py-3">SUBJECT</th>
                <th className="px-4 py-3">BLOCK</th>
                <th className="px-4 py-3">ROOM</th>
                <th className="px-4 py-3">DAY & TEACHING TIME</th>
                <th className="px-4 py-3">INTERVAL BEFORE CLASS</th>
                <th className="px-4 py-3 print:hidden">REMARK</th>
              </tr>
            </thead>
            <tbody>
              {displayDraftTuesday.map((e) => {
                const g = gapBefore(e)
                return (
                  <tr key={e.id} className="border-t border-slate-100 align-top">
                    <td className="px-4 py-4">
                      <p className="font-bold text-blue-950">{e.code}</p>
                      <p className="text-xs text-slate-500">{e.title}</p>
                    </td>
                    <td className="px-4 py-4 font-bold text-blue-950">{e.block}</td>
                    <td className="px-4 py-4 text-slate-600">{e.room}</td>
                    <td className="px-4 py-4">
                      <p className="text-xs text-slate-500">Tuesday</p>
                      <p className="font-bold text-blue-950">
                        {formatTime(e.start)} – {formatTime(e.end)}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {!g ? (
                        <span className="block rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">First assignment · No earlier class</span>
                      ) : g.ok ? (
                        <span className="block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                          ✓ Interval compliant · {gapText(g.minutes)} gap
                        </span>
                      ) : (
                        <span className="block rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                          Insufficient interval · {g.minutes} min gap (1 hour required)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 print:hidden">
                      {remarks[e.id] && <p className="mb-2 max-w-[200px] text-xs text-slate-600">“{remarks[e.id]}”</p>}
                      <button
                        type="button"
                        onClick={() => open(e)}
                        className="rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-900 hover:bg-blue-100"
                      >
                        {remarks[e.id] ? 'Edit remark' : 'Add remark'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-blue-950">Interval review</h3>
            {bad ? (
              <span className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-red-700">1 insufficient interval</span>
            ) : (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">All intervals met</span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {strip.map((s) => (
              <div key={s.key} className={`min-w-[110px] rounded-lg border px-3 py-2 text-[11px] ${stripStyle[s.kind]}`}>
                <p className="font-bold">{s.top}</p>
                <p>{s.sub}</p>
              </div>
            ))}
          </div>
          {bad && (
            <p className="mt-3 text-xs font-bold text-red-700">
              A different block does not waive the interval: {bad.from.code} · {bad.from.block} → {bad.to.code} · {bad.to.block} still needs a full hour.
            </p>
          )}
        </div>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-blue-950">⏱ One-hour interval, every time</h2>
          <p className="mt-1 text-xs text-slate-500">
            A minimum one-hour interval is required between every consecutive teaching assignment, including the same subject taught to another block.
          </p>
          <div className="mt-3 flex gap-2 text-[11px] font-bold">
            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">Compliant: 60+ minutes</span>
            <span className="rounded-lg bg-red-50 px-3 py-2 text-red-700">Insufficient: under 60 minutes</span>
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-blue-950">🔒 Your access is view-only</h2>
          <p className="mt-1 text-xs text-slate-500">
            You can view published assignments and preview drafts. You can send remarks, but only authorized scheduling staff can edit assignments, approve FTLs, or publish schedules.
          </p>
          <p className="mt-3 text-xs font-bold text-blue-950">Need a correction? Contact your scheduling coordinator.</p>
        </section>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div role="dialog" aria-modal="true" aria-label="Add a remark" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-[10.5px] font-bold tracking-wide text-slate-500">DRAFT REVIEW · READ ONLY</p>
            <h3 className="text-xl font-bold text-blue-950">Add a remark</h3>
            <p className="text-xs text-slate-500">Shared by the Chairperson · Draft v2</p>
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-sm font-bold text-blue-950">{editing.code} · {editing.title}</p>
              <p className="text-xs text-slate-500">
                Tuesday · {formatTime(editing.start)} – {formatTime(editing.end)} · {editing.room} · {editing.block}
              </p>
            </div>
            <label htmlFor="remark" className="mt-4 block text-xs font-bold text-blue-950">Your remark</label>
            <textarea
              id="remark"
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 500))}
              rows={4}
              className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:ring-2 focus:ring-blue-800"
              placeholder="Example: Could this class start at 10:00 so I have a full one-hour interval?"
            />
            <p className="text-right text-[11px] text-slate-500">{text.length}/500</p>
            <p className="mt-1 text-xs text-slate-500">Only the Chairperson can see your remark. You cannot edit the draft from your account.</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-blue-950 hover:bg-slate-50">
                Cancel
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={!text.trim()}
                className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Submit remark
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}