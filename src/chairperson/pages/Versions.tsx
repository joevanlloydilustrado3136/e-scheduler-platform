import { useMemo, useState } from 'react'
import { getPublishedSchedule } from '../../data/publishedSchedule'
import { dayPattern, fmtRange } from '../data'
import { useChair } from '../useChair'
import type { Day, DraftVersion } from '../types'
import { Banner, Card, Modal, OutlineBtn, Pill, PrimaryBtn, inputCls } from '../ui'

const DAY_ORDER: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface Row {
  block: string
  code: string
  title: string
  days: string
  start: number
  time: string
  room: string
  instructor: string
}

type Viewing = { kind: 'published' } | { kind: 'draft'; id: string }

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

const fmtSaved = (iso: string) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

export default function Versions() {
  const c = useChair()

  const [viewing, setViewing] = useState<Viewing | null>(null)
  const [blockFilter, setBlockFilter] = useState('')
  const [name, setName] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirm, setConfirm] = useState<
    { action: 'restore' | 'delete'; draft: DraftVersion } | null
  >(null)

  const published = getPublishedSchedule(c.dept)

  const rows: Row[] = useMemo(() => {
    if (!viewing) return []

    if (viewing.kind === 'published') {
      if (!published) return []

      // Entries are stored per day; merge the days of the same class.
      const grouped = new Map<string, Row & { dayList: Day[] }>()

      for (const e of published.entries) {
        const key = [e.block, e.code, e.start, e.end, e.room, e.instructor].join('|')
        const existing = grouped.get(key)

        if (existing) {
          existing.dayList.push(e.day)
        } else {
          grouped.set(key, {
            block: e.block,
            code: e.code,
            title: e.title,
            days: '',
            dayList: [e.day],
            start: toMinutes(e.start),
            time: fmtRange(toMinutes(e.start), toMinutes(e.end)),
            room: e.room,
            instructor: e.instructor,
          })
        }
      }

      return [...grouped.values()].map(({ dayList, ...r }) => ({
        ...r,
        days: dayPattern(
          [...dayList].sort((a, b) => DAY_ORDER.indexOf(a) - DAY_ORDER.indexOf(b)),
        ),
      }))
    }

    const draft = c.drafts.find((x) => x.id === viewing.id)
    if (!draft) return []

    return draft.sections.map((s) => ({
      block: s.block,
      code: s.code,
      title: s.title,
      days: dayPattern(s.days),
      start: s.start,
      time: fmtRange(s.start, s.end),
      room: c.rooms.find((r) => r.id === s.roomId)?.name ?? s.roomId,
      instructor:
        c.instructors.find((i) => i.id === s.instructorId)?.name ?? 'Unassigned',
    }))
  }, [viewing, published, c.drafts, c.rooms, c.instructors])

  const blocks = [...new Set(rows.map((r) => r.block))].sort()
  const activeBlock = blocks.includes(blockFilter) ? blockFilter : blocks[0] ?? ''
  const shown = rows
    .filter((r) => r.block === activeBlock)
    .sort((a, b) => a.days.localeCompare(b.days) || a.start - b.start)

  const viewingTitle =
    viewing?.kind === 'published'
      ? `Published schedule · v${published?.version ?? c.published.version}`
      : viewing
        ? c.drafts.find((x) => x.id === viewing.id)?.name ?? 'Draft'
        : ''

  const open = (v: Viewing) => {
    setViewing(v)
    setBlockFilter('')
  }

  const runConfirm = () => {
    if (!confirm) return

    const r =
      confirm.action === 'restore'
        ? c.restoreDraft(confirm.draft.id)
        : c.deleteDraft(confirm.draft.id)

    if (confirm.action === 'delete' && viewing?.kind === 'draft' && viewing.id === confirm.draft.id) {
      setViewing(null)
    }

    setConfirm(null)
    setMsg({ ok: r.ok, text: r.message ?? '' })
  }

  return (
    <div className="space-y-4">
      {msg && (
        <Banner tone={msg.ok ? 'green' : 'red'}>
          {msg.ok ? '✓' : '⚠'} {msg.text}
        </Banner>
      )}

      {/* ---------- Published schedule ---------- */}
      <Card className="flex items-center justify-between p-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold text-[#14224f]">Published schedule</h2>
            <Pill tone="green">Published · v{c.published.version}</Pill>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {published
              ? `Live since ${new Date(published.publishedAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })} · ${published.entries.length} class meetings visible to students and faculty.`
              : 'No published timetable is stored in this browser yet. Publish a draft to see it here.'}
          </p>
        </div>

        <PrimaryBtn
          type="button"
          disabled={!published}
          onClick={() => open({ kind: 'published' })}
        >
          View published schedule
        </PrimaryBtn>
      </Card>

      {/* ---------- Saved drafts ---------- */}
      <Card className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-[#14224f]">
              Saved drafts ({c.drafts.length})
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Save a copy of the current timetable, view it, restore it later, or delete it.
              A copy is also saved automatically before you generate a new schedule or restore a draft.
            </p>
          </div>

          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const r = c.saveDraft(name)
              setMsg({ ok: r.ok, text: r.message ?? '' })
              if (r.ok) setName('')
            }}
          >
            <input
              className={`${inputCls} w-56`}
              placeholder={`Name (optional) · Draft v${c.draftVersion}`}
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
              aria-label="Draft name"
            />
            <PrimaryBtn type="submit">Save current draft</PrimaryBtn>
          </form>
        </div>

        {c.drafts.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            No saved drafts yet. Click “Save current draft” to keep a copy of the timetable you are working on.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-bold">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Saved</th>
                  <th className="px-4 py-3">Classes</th>
                  <th className="px-4 py-3">Unassigned</th>
                  <th className="px-4 py-3">Conflicts</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {c.drafts.map((d) => (
                  <tr key={d.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-bold text-[#14224f]">
                      {d.name}{' '}
                      {d.auto && <Pill tone="slate">Auto</Pill>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{fmtSaved(d.savedAt)}</td>
                    <td className="px-4 py-3">{d.sections.length}</td>
                    <td className={`px-4 py-3 ${d.unassigned ? 'font-bold text-red-600' : ''}`}>
                      {d.unassigned}
                    </td>
                    <td className={`px-4 py-3 ${d.conflicts ? 'font-bold text-red-600' : ''}`}>
                      {d.conflicts}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <OutlineBtn
                          type="button"
                          className="px-3! py-1.5! text-xs!"
                          onClick={() => open({ kind: 'draft', id: d.id })}
                        >
                          View
                        </OutlineBtn>
                        <OutlineBtn
                          type="button"
                          className="px-3! py-1.5! text-xs!"
                          onClick={() => setConfirm({ action: 'restore', draft: d })}
                        >
                          Restore
                        </OutlineBtn>
                        <OutlineBtn
                          type="button"
                          className="px-3! py-1.5! text-xs! border-red-300! text-red-700! hover:bg-red-50!"
                          onClick={() => setConfirm({ action: 'delete', draft: d })}
                        >
                          Delete
                        </OutlineBtn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* ---------- Read-only viewer ---------- */}
      {viewing && (
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#14224f]">{viewingTitle}</h2>
              <p className="text-xs text-slate-500">Read-only view · changes are not applied.</p>
            </div>

            <div className="flex items-center gap-2">
              {blocks.length > 0 && (
                <select
                  className={`${inputCls} w-auto font-bold`}
                  aria-label="Block"
                  value={activeBlock}
                  onChange={(e) => setBlockFilter(e.target.value)}
                >
                  {blocks.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              )}
              <OutlineBtn type="button" onClick={() => setViewing(null)}>
                Close
              </OutlineBtn>
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No classes to show.</p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-bold">
                  <tr>
                    <th className="px-4 py-3">Days</th>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Room</th>
                    <th className="px-4 py-3">Instructor</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r, i) => (
                    <tr key={`${r.code}-${r.days}-${r.start}-${i}`} className="border-t border-slate-100">
                      <td className="px-4 py-3 font-bold">{r.days}</td>
                      <td className="px-4 py-3">{r.time}</td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-[#14224f]">{r.code}</span> · {r.title}
                      </td>
                      <td className="px-4 py-3">{r.room}</td>
                      <td className={`px-4 py-3 ${r.instructor === 'Unassigned' ? 'font-bold text-red-600' : ''}`}>
                        {r.instructor}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* ---------- Confirm restore / delete ---------- */}
      {confirm && (
        <Modal
          title={confirm.action === 'restore' ? 'Restore this draft?' : 'Delete this draft?'}
          subtitle={confirm.draft.name}
          onClose={() => setConfirm(null)}
        >
          <p className="text-sm text-slate-600">
            {confirm.action === 'restore'
              ? 'The timetable you are working on will be replaced by this saved draft. Your current working copy is saved automatically first, so you can come back to it. The published schedule is not affected.'
              : 'This saved draft will be permanently removed. This cannot be undone. The published schedule and your current timetable are not affected.'}
          </p>

          <div className="mt-5 flex justify-end gap-3">
            <OutlineBtn type="button" onClick={() => setConfirm(null)}>
              Cancel
            </OutlineBtn>
            <PrimaryBtn
              type="button"
              className={confirm.action === 'delete' ? 'bg-red-700! hover:bg-red-600!' : ''}
              onClick={runConfirm}
            >
              {confirm.action === 'restore' ? 'Restore draft' : 'Delete draft'}
            </PrimaryBtn>
          </div>
        </Modal>
      )}
    </div>
  )
}