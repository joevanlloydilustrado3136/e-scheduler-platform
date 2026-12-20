import { useState } from 'react'
import { dayPattern, fmt24 } from '../data'
import { useChair } from '../useChair'
import { Banner, Card, OutlineBtn, Pager, Pill } from '../ui'

const PER = 8

export default function AssignInstructors({
  goTo,
}: {
  goTo: (t: 'overview') => void
}) {
  const c = useChair()
  const [page, setPage] = useState(1)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState<string | null>(null)

  const pages = Math.ceil(c.sections.length / PER)
  const rows = c.sections.slice((page - 1) * PER, page * PER)
  const assigned = c.sections.filter((s) => s.instructorId).length
  const over = c.overloadAlerts.length

  const change = (sectionId: string, insId: string) => {
    const r = c.assignInstructor(sectionId, insId || null)

    setErrs((e) => ({
      ...e,
      [sectionId]: r.ok ? '' : r.message ?? 'Unable to assign.',
    }))

    setSaved(r.ok ? sectionId : null)
  }

  return (
    <>
      {assigned === c.sections.length && !over ? (
        <Banner
          tone="green"
          right={`${assigned} / ${c.sections.length} Sections Assigned · Ready for FTL`}
        >
          ✓ All {c.sections.length} sections are assigned by expertise with
          0 time conflicts and 0 overloads.
        </Banner>
      ) : (
        <Banner
          tone={over ? 'red' : 'amber'}
          right={`${assigned} / ${c.sections.length} Sections Assigned`}
        >
          {over
            ? `⚠ ${over} instructor${over > 1 ? 's are' : ' is'} overloaded — review in Load Overview.`
            : `${c.sections.length - assigned} section(s) still need an instructor.`}
        </Banner>
      )}

      <Card className="mt-4 p-5">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-bold">
            <tr>
              <th className="rounded-l-lg px-4 py-3">Course</th>
              <th>Subject Title</th>
              <th>Section &amp; Schedule</th>
              <th>Instructor</th>
              <th className="rounded-r-lg">Status</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((s) => {
              const ins = c.instructors.find(
                (i) => i.id === s.instructorId,
              )

              const isOver =
                !!ins &&
                c.unitsOf(ins.id) > ins.maxUnits &&
                !c.waivers[ins.id]

              return (
                <tr
                  key={s.id}
                  className={`border-t border-slate-100 ${
                    saved === s.id ? 'bg-green-50' : ''
                  }`}
                >
                  <td className="px-4 py-3 font-bold">{s.code}</td>

                  <td className="text-slate-600">{s.title}</td>

                  <td className="text-xs text-slate-600">
                    {s.block} · {dayPattern(s.days)} {fmt24(s.start)}–
                    {fmt24(s.end)}
                  </td>

                  <td className="pr-4">
                    <select
                      aria-label={`Instructor for ${s.code} ${s.block}`}
                      value={s.instructorId ?? ''}
                      onChange={(e) => change(s.id, e.target.value)}
                      className={`w-full rounded-xl border bg-white px-3 py-2 text-xs font-bold ${
                        errs[s.id]
                          ? 'border-red-400'
                          : 'border-slate-300'
                      }`}
                    >
                      <option value="">
                        Select qualified instructor…
                      </option>

                      {c.instructors
                        .filter((i) => c.isQualified(i.id, s.code))
                        .map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.name}
                          </option>
                        ))}
                    </select>

                    {!c.instructors.some((i) =>
                      c.isQualified(i.id, s.code),
                    ) && (
                      <div className="mt-1 text-[11px] font-semibold text-amber-700">
                        No instructor has this subject selected in their
                        faculty profile.
                      </div>
                    )}

                    {errs[s.id] && (
                      <div
                        role="alert"
                        className="mt-1 text-[11px] font-semibold text-red-600"
                      >
                        {errs[s.id]}
                      </div>
                    )}
                  </td>

                  <td>
                    {!ins ? (
                      <Pill tone="amber">Unassigned</Pill>
                    ) : isOver ? (
                      <Pill tone="red">Overload</Pill>
                    ) : (
                      <Pill tone="green">Assigned</Pill>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {rows.length} of {c.sections.length} sections · Saved
            automatically
          </span>

          <div className="flex items-center gap-3">
            <Pager
              page={page}
              pages={pages}
              onChange={setPage}
            />

            <OutlineBtn onClick={() => goTo('overview')}>
              Back to Load Overview
            </OutlineBtn>
          </div>
        </div>
      </Card>
    </>
  )
}