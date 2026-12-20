import { useState } from 'react'
import { useChair } from '../useChair'
import { DAY_END, DAY_START, dayPattern, fmt24, fmtRange, fmtTime, MWF, TTH } from '../data'
import type { Day, Instructor, Room, Section } from '../types'
import { Banner, Card, OutlineBtn, Pill, PrimaryBtn, AmberBtn, inputCls } from '../ui'
import ExternalLinkModal from './ExternalLinkModal'

const DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const DATES = ['09', '10', '11', '12', '13']
const PAGES = [
  { label: '8:00 AM – 3:00 PM', start: 8 * 60, end: 16 * 60 },
  { label: '4:00 PM – 8:00 PM', start: 16 * 60, end: 20 * 60 },
]
const ROW = 64

const toTimeInput = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

const fromTimeInput = (value: string) => {
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

type ColorBy = 'subject' | 'room' | 'instructor'

const PALETTE = [
  'bg-[#14224f]', 'bg-blue-600', 'bg-sky-600', 'bg-teal-700',
  'bg-indigo-700', 'bg-slate-700', 'bg-cyan-700', 'bg-violet-700',
  'bg-emerald-700', 'bg-fuchsia-700',
]

const keyOf = (s: Section, by: ColorBy, rooms: Room[], instructors: Instructor[]) =>
  by === 'subject'
    ? s.code
    : by === 'room'
      ? rooms.find((r) => r.id === s.roomId)?.name ?? s.roomId
      : instructors.find((i) => i.id === s.instructorId)?.name ?? 'Unassigned'

/** Print / export the displayed schedule view. */
function printSchedule(
  deptName: string,
  block: string,
  list: Section[],
  rooms: Room[],
  instructors: Instructor[],
) {
  const w = window.open('', '_blank')
  if (!w) return

  const rows = [...list]
    .sort((a, b) => a.start - b.start)
    .map((s) =>
      `<tr><td>${dayPattern(s.days)}</td><td>${fmtRange(s.start, s.end)}</td><td>${s.code} ${s.title}</td><td>${rooms.find((r) => r.id === s.roomId)?.name ?? ''}</td><td>${instructors.find((i) => i.id === s.instructorId)?.name ?? 'Unassigned'}</td></tr>`,
    )
    .join('')

  w.document.write(
    `<html><head><title>${block} schedule</title><style>body{font-family:Arial;padding:28px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px;font-size:13px;text-align:left}</style></head><body><h2>CBIT · ${deptName} — ${block}</h2><p>1st Semester, AY 2026–2027 · Draft schedule</p><table><tr><th>Days</th><th>Time</th><th>Subject</th><th>Room</th><th>Instructor</th></tr>${rows}</table></body></html>`,
  )
  w.document.close()
  w.print()
}

export default function Timetable() {
  const c = useChair()
  const blocks = [...new Set(c.sections.map((s) => s.block))].sort()

  const [block, setBlock] = useState(
    blocks.includes(c.defaultBlock) ? c.defaultBlock : (blocks[0] ?? ''),
  )
  const [page, setPage] = useState(0)
  const [sel, setSel] = useState<string | null>(
    () => c.sections.find((s) => s.block === block)?.id ?? null,
  )
  const [linkOpen, setLinkOpen] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [pubOpen, setPubOpen] = useState(false)
  const [colorBy, setColorBy] = useState<ColorBy>('subject')

  const pg = PAGES[page]
  const mine = c.sections.filter((s) => s.block === block)
  const selected = c.sections.find((s) => s.id === sel) ?? null
  const hours = Array.from(
    { length: (pg.end - pg.start) / 60 },
    (_, i) => pg.start / 60 + i,
  )

  const conflictIds = new Set(c.conflicts.flatMap((x) => x.sectionIds))
  const legend = [
    ...new Set(mine.map((s) => keyOf(s, colorBy, c.rooms, c.instructors))),
  ].sort()

  const colorFor = (s: Section) =>
    PALETTE[
      legend.indexOf(keyOf(s, colorBy, c.rooms, c.instructors)) % PALETTE.length
    ]

  const publish = () => {
    const r = c.publish()
    setPubOpen(false)
    setMsg({ ok: r.ok, text: r.message ?? '' })
  }

  return (
    <div className="grid grid-cols-[1fr_330px] gap-5">
      <div className="min-w-0 space-y-4">
        <div className="flex items-center gap-3 text-xs">
          <select
            className={`${inputCls} w-auto font-bold`}
            aria-label="Term"
            defaultValue="t1"
          >
            <option value="t1">1st semester · 2026-2027</option>
          </select>
          <Pill tone="amber">Draft v{c.draftVersion}</Pill>
          <span className="ml-auto text-slate-500">
            Automatically generated · {c.generatedAt}
          </span>
        </div>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#14224f]">
                Weekly timetable ·{' '}
                <select
                  aria-label="Block"
                  value={block}
                  onChange={(e) => {
                    setBlock(e.target.value)
                    setSel(null)
                  }}
                  className="rounded-md border border-slate-200 px-2 py-0.5 text-sm"
                >
                  {blocks.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </h2>
              <p className="text-xs text-slate-500">
                9–13 November 2026 · Recurring week ·{' '}
                {c.conflicts.length
                  ? `${c.conflicts.length} conflict(s) need attention`
                  : `All ${c.sections.length} sections validated`}
              </p>
            </div>

            <div className="flex gap-2">
              <AmberBtn
                type="button"
                onClick={() => {
                  const r = c.generate()
                  setMsg({ ok: r.ok, text: r.message ?? '' })
                }}
              >
                Generate schedule
              </AmberBtn>
              <OutlineBtn
                type="button"
                onClick={() => {
                  const r = c.saveDraft()
                  setMsg({ ok: r.ok, text: r.message ?? '' })
                }}
              >
                Save draft
              </OutlineBtn>
              <OutlineBtn type="button" onClick={() => setLinkOpen(true)}>
                Send external link
              </OutlineBtn>
              <OutlineBtn
                type="button"
                onClick={() =>
                  printSchedule(c.deptName, block, mine, c.rooms, c.instructors)
                }
              >
                Print / export
              </OutlineBtn>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            <label className="font-bold text-slate-600">
              Color by
              <select
                aria-label="Color by"
                value={colorBy}
                onChange={(e) => setColorBy(e.target.value as ColorBy)}
                className="ml-2 rounded-md border border-slate-200 px-2 py-0.5"
              >
                <option value="subject">Subject</option>
                <option value="room">Room</option>
                <option value="instructor">Instructor</option>
              </select>
            </label>

            {legend.map((k) => (
              <span
                key={k}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-2 py-0.5 text-slate-600"
              >
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-sm ${PALETTE[legend.indexOf(k) % PALETTE.length]}`}
                />
                {k}
              </span>
            ))}
          </div>

          <div className="mt-4 overflow-x-auto">
            <div className="grid min-w-[640px] grid-cols-[56px_repeat(5,1fr)] rounded-xl border border-slate-200 bg-slate-50 text-xs">
              <div />
              {DAYS.map((d, i) => (
                <div
                  key={d}
                  className="border-l border-slate-200 py-2 text-center font-bold"
                >
                  {d} {DATES[i]}
                </div>
              ))}

              <div className="relative">
                {hours.map((h, i) => (
                  <div
                    key={h}
                    style={{ height: ROW }}
                    className="border-t border-slate-200 pr-2 pt-1 text-right text-[10px] text-slate-500"
                    data-hour={i}
                  >
                    {fmtTime(h * 60).replace(':00', '')}
                  </div>
                ))}
              </div>

              {DAYS.map((d) => (
                <div
                  key={d}
                  className="relative border-l border-slate-200"
                  style={{ height: hours.length * ROW }}
                >
                  {hours.map((h) => (
                    <div
                      key={h}
                      style={{ height: ROW }}
                      className="border-t border-slate-200"
                    />
                  ))}

                  {mine
                    .filter(
                      (s) =>
                        s.days.includes(d) &&
                        s.end > pg.start &&
                        s.start < pg.end,
                    )
                    .map((s) => (
                      <SectionBlock
                        key={s.id}
                        s={s}
                        roomName={c.rooms.find((r) => r.id === s.roomId)?.name}
                        color={colorFor(s)}
                        pgStart={pg.start}
                        active={sel === s.id}
                        bad={conflictIds.has(s.id)}
                        onClick={() => setSel(s.id)}
                      />
                    ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-3 text-xs text-slate-600">
            <button
              type="button"
              className="font-bold text-blue-900 disabled:opacity-40"
              disabled={page === 0}
              onClick={() => setPage(0)}
            >
              ← 8:00 AM – 3:00 PM
            </button>

            {PAGES.map((_, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setPage(i)}
                aria-label={`Page ${i + 1}`}
                className={`h-6 w-7 rounded-md font-bold ${
                  page === i ? 'bg-[#14224f] text-white' : 'bg-slate-100'
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              type="button"
              className="font-bold text-blue-900 disabled:opacity-40"
              disabled={page === 1}
              onClick={() => setPage(1)}
            >
              4:00 PM – 8:00 PM {page === 1 ? '(Active)' : ''}
            </button>
          </div>
        </Card>

                {msg && (
          <Banner tone={msg.ok ? 'green' : 'red'}>
            {msg.ok ? '✓' : '⚠'} {msg.text}
          </Banner>
        )}

        {c.unplaced.length > 0 && (
          <Card className="border-amber-300 p-4">
            <div className="text-sm font-extrabold text-[#14224f]">
              Unplaced classes ({c.unplaced.length})
            </div>
            <ul className="mt-2 space-y-1 text-xs text-slate-600">
              {c.unplaced.map((u) => (
                <li key={u.id}>
                  <b>
                    {u.code} · {u.block}
                  </b>{' '}
                  — {u.reason}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card className="flex items-center justify-between p-4">
          <div>
            <div className="text-sm font-extrabold text-[#14224f]">
              {c.canPublish ? (c.actorLabel.toLowerCase().includes('dean') ? `Draft v${c.draftVersion} is ${c.hardConflicts.length || c.unassignedSections.length ? 'not ready' : 'ready'} for emergency publication.` : `Draft v${c.draftVersion} is ${c.hardConflicts.length || c.unassignedSections.length ? 'not ready' : 'ready'} to publish.`) : 'Direct Dean scheduling access'}
            </div>
            <div className="text-xs text-slate-500">
              {c.canPublish
                ? (c.actorLabel.toLowerCase().includes('dean') ? `Emergency publication is enabled because the Chairperson is marked unavailable. Students and faculty will see the published version in this browser's shared schedule data.` : `Faculty can preview this draft; students see published v${c.published.version} only. You can publish before FTL review.`)
                : 'You may edit assignments, generate drafts and resolve conflicts. Emergency publication is disabled until the Chairperson is marked unavailable.'}
            </div>
          </div>
          {c.canPublish ? (
            <PrimaryBtn
              type="button"
              disabled={c.unassignedSections.length > 0}
              title={c.unassignedSections.length > 0 ? `${c.unassignedSections.length} class(es) have no instructor assigned` : undefined}
              onClick={() => setPubOpen(true)}
            >{c.actorLabel.toLowerCase().includes('dean') ? 'Emergency Publish' : 'Publish schedule'}</PrimaryBtn>
          ) : (
            <span className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900">Emergency publication locked</span>
          )}
        </Card>

        <Card className="p-4">
          <div className="text-sm font-extrabold text-[#14224f]">
            Change history ({c.audit.length})
          </div>
          {c.audit.length === 0 ? (
            <p className="mt-1 text-xs text-slate-500">
              No changes yet. Every edit to the draft is recorded here with who,
              when and the old/new values.
            </p>
          ) : (
            <ul className="mt-2 space-y-2 text-xs">
              {c.audit.slice(0, 5).map((a) => (
                <li
                  key={a.id}
                  className="rounded-lg border border-slate-100 bg-slate-50 p-2"
                >
                  <div className="font-bold text-[#14224f]">{a.action}</div>
                  <div className="text-slate-500">
                    {a.actor} · {a.time}
                  </div>
                  <div className="text-red-700 line-through">{a.oldValue}</div>
                  <div className="text-green-700">{a.newValue}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="space-y-4">
        <AssignmentPanel section={selected} onResult={setMsg} />

        <Card className="p-4">
          <div className="text-sm font-extrabold">Faculty teaching load</div>
          <div className="text-xs text-slate-500">
            Draft v{c.draftVersion} · {c.instructors.length} faculty
          </div>
          <div className="my-2">
            <Pill tone={c.ftl.status === 'pending_dean' ? 'amber' : c.ftl.status === 'approved' ? 'green' : c.ftl.status === 'declined' ? 'red' : 'slate'}>
              {c.ftl.status === 'pending_dean'
                ? 'Pending dean review'
                : c.ftl.status === 'approved'
                  ? 'Approved by Dean'
                  : c.ftl.status === 'declined'
                    ? 'Declined by Dean'
                    : 'Not submitted'}
            </Pill>
          </div>
          <div className="mb-2 text-[11px] text-slate-500">
            FTL review and schedule publication are independent.
          </div>
        </Card>
      </div>

      {linkOpen && <ExternalLinkModal onClose={() => setLinkOpen(false)} />}

      {pubOpen && c.canPublish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setPubOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <h2 className="text-lg font-extrabold text-[#14224f]">
              {c.actorLabel.toLowerCase().includes('dean') ? 'Emergency-publish' : 'Publish'} draft v{c.draftVersion}?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              The schedule will be finalized and made visible as published v{c.draftVersion}, replacing v{c.published.version}. {c.actorLabel.toLowerCase().includes('dean') ? 'This is an emergency publication because the Chairperson is marked unavailable.' : 'FTL approval is not required to publish.'}
            </p>

            {c.hardConflicts.length > 0 && (
              <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700">
                {c.hardConflicts.length} unresolved hard conflict(s) block
                publication:
                <ul className="mt-1 list-disc pl-4 font-normal">
                  {c.hardConflicts.map((x) => (
                    <li key={x.id}>{x.title}</li>
                  ))}
                </ul>
              </div>
            )}

            {c.unassignedSections.length > 0 && (
              <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700">
                {c.unassignedSections.length} class(es) have no instructor
                assigned and block publication:
                <ul className="mt-1 list-disc pl-4 font-normal">
                  {c.unassignedSections.map((x) => (
                    <li key={x.id}>
                      {x.code} · {x.block} — {x.title}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {c.hardConflicts.length === 0 && c.conflicts.length > 0 && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs font-semibold text-amber-900">
                {c.conflicts.length} rule warning(s) remain. They do not block
                publication.
              </p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <OutlineBtn type="button" onClick={() => setPubOpen(false)}>
                Cancel
              </OutlineBtn>
              <PrimaryBtn
                type="button"
                onClick={publish}
                disabled={c.unassignedSections.length > 0}
              >
                {c.actorLabel.toLowerCase().includes('dean') ? 'Confirm Emergency Publish' : 'Confirm & Publish'}
              </PrimaryBtn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SectionBlock({
  s,
  roomName,
  color,
  pgStart,
  active,
  bad,
  onClick,
}: {
  s: Section
  roomName?: string
  color: string
  pgStart: number
  active: boolean
  bad: boolean
  onClick: () => void
}) {
  const top = ((Math.max(s.start, pgStart) - pgStart) / 60) * ROW
  const h =
    ((Math.min(s.end, DAY_END) - Math.max(s.start, pgStart)) / 60) * ROW - 3

  return (
    <button
      type="button"
      onClick={onClick}
      style={{ top, height: h }}
      aria-label={`${s.code} ${fmtRange(s.start, s.end)}`}
      className={`absolute inset-x-1 overflow-hidden rounded-lg px-2 py-1 text-left text-[10px] leading-tight text-white ${color} ${
        active ? 'ring-2 ring-amber-400' : ''
      } ${bad ? 'outline outline-2 outline-red-500' : ''}`}
    >
      <div className="font-bold">
        {s.code} · {roomName}
      </div>
      <div className="opacity-80">{fmtRange(s.start, s.end)}</div>
    </button>
  )
}

type Draft = {
  id: string
  ins: string
  room: string
  days: Day[]
  start: number
  end: number
}

const DURATIONS = [60, 90, 120, 180]

const fmtDur = (m: number) => {
  const h = Math.floor(m / 60)
  const r = m % 60
  return h && r
    ? `${h} hr ${r} min`
    : h
      ? `${h} hr${h > 1 ? 's' : ''}`
      : `${r} min`
}

function AssignmentPanel({
  section,
  onResult,
}: {
  section: Section | null
  onResult: (m: { ok: boolean; text: string }) => void
}) {
  const c = useChair()
  const [draft, setDraft] = useState<Draft | null>(null)

  if (!section) {
    return (
      <Card className="p-4 text-sm text-slate-500">
        Select a class in the timetable to edit its assignment.
      </Card>
    )
  }

  const d: Draft =
    draft && draft.id === section.id
      ? draft
      : {
          id: section.id,
          ins: section.instructorId ?? '',
          room: section.roomId,
          days: section.days,
          start: section.start,
          end: section.end,
        }

  const len = d.end - d.start

  const setStart = (t: number) =>
    setDraft({ ...d, start: t, end: Math.min(t + len, DAY_END) })

  const toggleDay = (x: Day) =>
    setDraft({
      ...d,
      days: DAYS.filter((y) =>
        y === x ? !d.days.includes(y) : d.days.includes(y),
      ),
    })

  const sameDays = (a: Day[], b: Day[]) => a.join() === b.join()

  const save = () => {
    if (d.days.length === 0) {
      onResult({
        ok: false,
        text: 'Select at least one class day before saving.',
      })
      return
    }

    if (
      !Number.isFinite(d.start) ||
      !Number.isFinite(d.end) ||
      d.start >= d.end
    ) {
      onResult({
        ok: false,
        text: 'Please enter a valid time. The end time must be later than the start time.',
      })
      return
    }

    if (d.start < DAY_START || d.end > DAY_END) {
      onResult({
        ok: false,
        text: 'The selected time is outside the allowed teaching hours.',
      })
      return
    }

    const r = c.saveAssignment(section.id, {
      instructorId: d.ins || null,
      roomId: d.room,
      days: d.days,
      start: d.start,
      end: d.end,
    })

    onResult({
      ok: r.ok,
      text:
        r.message ??
        (r.ok ? 'Assignment saved.' : 'Unable to save this assignment.'),
    })

    if (r.ok) setDraft(null)
  }

  const chip = (on: boolean) =>
    `rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
      on
        ? 'border-[#14224f] bg-[#14224f] text-white'
        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
    }`

  return (
    <Card className="p-4">
      <div className="text-sm font-extrabold">Assignment details</div>
      <div className="mb-2 text-xs text-slate-500">
        Selected · {section.code} · {section.title}
      </div>
      <Pill tone="amber">Draft v{c.draftVersion}</Pill>

      <div className="mt-3 space-y-3 text-xs font-bold">
        <label className="block">
          Block / year level
          <input
            className={`${inputCls} mt-1 bg-slate-50`}
            readOnly
            value={`${section.block} · Year ${section.year}`}
          />
        </label>

        <label className="block">
          Instructor
          <select
            className={`${inputCls} mt-1`}
            value={d.ins}
            onChange={(e) => setDraft({ ...d, ins: e.target.value })}
          >
            <option value="">Unassigned</option>
            <optgroup label={`✓ Qualified for ${section.code}`}>
              {c.instructors
                .filter((i) => c.isQualified(i.id, section.code))
                .map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} — ✓ Qualified
                  </option>
                ))}
            </optgroup>
            <optgroup label={`✗ Not qualified for ${section.code}`}>
              {c.instructors
                .filter((i) => !c.isQualified(i.id, section.code))
                .map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} — ✗ Not qualified
                  </option>
                ))}
            </optgroup>
          </select>
        </label>

        <label className="block">
          Room
          <select
            className={`${inputCls} mt-1`}
            value={d.room}
            onChange={(e) => setDraft({ ...d, room: e.target.value })}
          >
            {c.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} · {r.capacity} seats
              </option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend className="mb-1">Class days</legend>
          <div className="flex flex-wrap gap-1.5">
            {DAYS.map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={d.days.includes(x)}
                onClick={() => toggleDay(x)}
                className={chip(d.days.includes(x))}
              >
                {x}
              </button>
            ))}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-normal text-slate-500">
            Quick pick:
            <button
              type="button"
              onClick={() => setDraft({ ...d, days: MWF })}
              className={chip(sameDays(d.days, MWF))}
            >
              MWF
            </button>
            <button
              type="button"
              onClick={() => setDraft({ ...d, days: TTH })}
              className={chip(sameDays(d.days, TTH))}
            >
              TTh
            </button>
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            Start time
            <input
              type="time"
              step={60}
              min={toTimeInput(DAY_START)}
              max={toTimeInput(DAY_END - 1)}
              className={`${inputCls} mt-1`}
              value={toTimeInput(d.start)}
              onChange={(e) => {
                if (e.target.value) setStart(fromTimeInput(e.target.value))
              }}
            />
          </label>

          <label className="block">
            End time
            <input
              type="time"
              step={60}
              min={toTimeInput(d.start + 1)}
              max={toTimeInput(DAY_END)}
              className={`${inputCls} mt-1`}
              value={toTimeInput(d.end)}
              onChange={(e) => {
                if (e.target.value) {
                  setDraft({ ...d, end: fromTimeInput(e.target.value) })
                }
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-normal text-slate-500">
          Duration:
          {DURATIONS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() =>
                setDraft({ ...d, end: Math.min(d.start + m, DAY_END) })
              }
              className={chip(len === m)}
            >
              {fmtDur(m)}
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-slate-50 px-3 py-2 font-semibold text-slate-600">
          {d.days.length
            ? `${dayPattern(d.days)} · ${fmtRange(d.start, d.end)} · ${fmtDur(len)} per meeting · ${fmtDur(len * d.days.length)} per week`
            : 'No class days selected'}
          <div className="font-normal text-slate-500">
            This subject is {section.units} units
            {section.lab ? ' (laboratory)' : ''}. Set the hours your department
            needs.
          </div>
        </div>

        <PrimaryBtn type="button" onClick={save}>
          Save Changes
        </PrimaryBtn>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3 text-xs">
        <div className="font-extrabold">Availability at this slot</div>
        <div className="mb-2 text-slate-500">
          {dayPattern(section.days)} · {fmtRange(section.start, section.end)} ·
          Live resource check
        </div>

        <ul className="space-y-1 font-semibold">
          <li className="text-green-700">
            ✓ {c.rooms.find((r) => r.id === section.roomId)?.name} ·{' '}
            {section.students} students /{' '}
            {c.rooms.find((r) => r.id === section.roomId)?.capacity} seats
          </li>

          <li
            className={
              c.conflicts.some((x) => x.sectionIds.includes(section.id))
                ? 'text-red-600'
                : 'text-green-700'
            }
          >
            {c.conflicts.some((x) => x.sectionIds.includes(section.id))
              ? '⚠ This class is part of an active conflict — see Conflict inspector'
              : '✓ Selected assignment passes all policy checks'}
          </li>

          <li
            className={
              d.ins && c.isQualified(d.ins, section.code)
                ? 'text-green-700'
                : 'text-red-600'
            }
          >
            {d.ins
              ? c.isQualified(d.ins, section.code)
                ? '✓ Instructor is qualified for this subject'
                : '⚠ Selected instructor has no recorded qualification for this subject'
              : '⚠ No instructor selected'}
          </li>

          {section.lab && (
            <li className="text-slate-600">
              ℹ Laboratory class — Lab room required
            </li>
          )}

          <li className="text-green-700">
            ✓ {fmt24(section.start)}–{fmt24(section.end)} within allowed
            teaching hours
          </li>
        </ul>
      </div>
    </Card>
  )
}