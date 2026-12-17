
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationsContext'
import { useDean } from '../useDean'
import { OVERRIDE_DEPTS, OVERRIDE_REASONS } from '../data'
import { Card, FooterNote, Label, PageHeader, inputCls } from '../ui'

function FieldError({ msg }: { msg?: string }) {
  return msg ? (
    <div role="alert" className="mt-1 text-[11px] font-semibold text-red-600">
      {msg}
    </div>
  ) : null
}

const departments = Object.keys(OVERRIDE_DEPTS)

const departmentCodes: Record<string, 'DIT' | 'DABM' | 'DHM'> = {
  'BSIT (Information Technology)': 'DIT',
  'BSBA (Business Administration)': 'DABM',
  'BSHM (Hospitality Management)': 'DHM',
}

const departmentNames: Record<string, string> = {
  DIT: 'Information Technology',
  DABM: 'Business Administration',
  DHM: 'Hospitality Management',
}

const blank = {
  dept: departments[0],
  reason: OVERRIDE_REASONS[0],
  start: '',
  end: '',
  notes: '',
  ack: false,
}

const statusClasses: Record<string, string> = {
  Pending: 'border-amber-300 bg-amber-50 text-amber-800',
  Approved: 'border-green-300 bg-green-50 text-green-800',
  Declined: 'border-red-300 bg-red-50 text-red-800',
  Active: 'border-green-300 bg-green-50 text-green-800',
  Normal: 'border-slate-200 bg-slate-50 text-slate-600',
}

function formatDate(value?: string) {
  if (!value) return 'Not specified'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Not specified'

  return date.toLocaleString()
}

export default function ScheduleOverride() {
  const { user } = useAuth()
  const { overrides, addOverride } = useDean()
  const { push } = useNotifications()

  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState<string | null>(null)

  const info = OVERRIDE_DEPTS[form.dept]

  const set = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: '' }))
  }

  const submit = () => {
    const nextErrors: Record<string, string> = {}

    if (!form.start) {
      nextErrors.start = 'Select a start date and time.'
    }

    if (!form.end) {
      nextErrors.end = 'Select an auto-expiration date and time.'
    } else if (
      form.start &&
      new Date(form.end).getTime() <= new Date(form.start).getTime()
    ) {
      nextErrors.end = 'Expiration must be after the start.'
    }

    if (form.notes.trim().length < 20) {
      nextErrors.notes =
        'Governance justification is required (at least 20 characters).'
    }

    if (!form.ack) {
      nextErrors.ack = 'You must acknowledge the governance terms.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    const departmentCode = departmentCodes[form.dept]
    const year = new Date().getFullYear()

    const usedNumbers = overrides.map((item) =>
      Number(item.id.match(/^REQ-\d{4}-(\d+)$/)?.[1] ?? 0),
    )

    const id = `REQ-${year}-${String(
      Math.max(0, ...usedNumbers) + 1,
    ).padStart(3, '0')}`

    const request = {
      id,
      dept: `${departmentCode} Department`,
      departmentCode,
      chair: info.chair,
      status: 'Pending' as const,
      note: `Awaiting review by ${info.chair}`,
      reason: form.reason,
      scope: info.scope,
      start: form.start,
      end: form.end,
      justification: form.notes.trim(),
      requesterId: user?.id,
      requesterName: user?.name ?? 'CBIT Dean',
      createdAt: new Date().toISOString(),
    }

    addOverride(request)

    push({
      role: 'chairperson',
      department: departmentCode,
      kind: 'SCHEDULE OVERRIDE',
      tone: 'amber',
      title: `New schedule override request for ${departmentCode}`,
      detail: `${user?.name ?? 'The Dean'} submitted ${id}. Reason: ${form.reason}. Scope: ${info.scope}. Requested window: ${form.start} to ${form.end}.`,
      link: {
        label: 'Review override request →',
        to: '/chairperson/override-requests',
      },
    })

    setSubmitted(
      `${id} was submitted to ${departmentCode} Chairperson (${info.chair}).`,
    )

    setForm(blank)
    setErrors({})
  }

  const pendingCount = overrides.filter(
    (item) => item.status === 'Pending',
  ).length

  const approvedCount = overrides.filter(
    (item) => item.status === 'Approved',
  ).length

  return (
    <>
      <PageHeader
        eyebrow="Governance & takeover"
        title="Schedule Override"
        subtitle="Submit a temporary department scheduling authorization request to the department Chairperson. The Dean can manage the department schedule only after the Chairperson approves the request."
        right={
          <span className="rounded-full bg-amber-100 px-5 py-2 text-xs font-bold text-amber-800">
            {pendingCount} Pending Authorization
          </span>
        }
      />

      {submitted && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-green-300 bg-green-50 px-5 py-3 text-sm font-semibold text-green-800"
        >
          ✓ {submitted}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="p-6">
          <h2 className="text-lg font-extrabold">
            Request Department Schedule Override
          </h2>

          <p className="mb-4 border-b border-slate-100 pb-4 text-xs text-slate-500">
            Select the target department and Chairperson, override window, and
            governance justification.
          </p>

          <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
            <div>
              <Label>Target department</Label>
              <select
                className={inputCls}
                value={form.dept}
                onChange={(event) => set('dept', event.target.value)}
              >
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Department Chairperson</Label>
              <input
                className={`${inputCls} bg-slate-50`}
                readOnly
                value={info.chair}
              />
            </div>

            <div>
              <Label>Override reason category</Label>
              <select
                className={inputCls}
                value={form.reason}
                onChange={(event) => set('reason', event.target.value)}
              >
                {OVERRIDE_REASONS.map((reason) => (
                  <option key={reason}>{reason}</option>
                ))}
              </select>
            </div>

            <div>
              <Label>Affected blocks / scope</Label>
              <input
                className={`${inputCls} bg-slate-50`}
                readOnly
                value={info.scope}
              />
            </div>

            <div>
              <Label>Override start date &amp; time</Label>
              <input
                type="datetime-local"
                className={inputCls}
                value={form.start}
                onChange={(event) => set('start', event.target.value)}
              />
              <FieldError msg={errors.start} />
            </div>

            <div>
              <Label>Auto-expiration date &amp; time</Label>
              <input
                type="datetime-local"
                className={inputCls}
                value={form.end}
                onChange={(event) => set('end', event.target.value)}
              />
              <FieldError msg={errors.end} />
            </div>
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap justify-between gap-2">
              <Label>Governance justification &amp; audit notes</Label>
              <span className="text-[10px] font-bold text-blue-900">
                Required · Visible to Chairperson
              </span>
            </div>

            <textarea
              rows={5}
              className={`${inputCls} ${errors.notes ? 'border-red-400' : ''}`}
              value={form.notes}
              onChange={(event) => set('notes', event.target.value)}
              placeholder="Explain why the override is needed..."
            />

            <FieldError msg={errors.notes} />
          </div>

          <label className="mt-4 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
            <input
              type="checkbox"
              checked={form.ack}
              onChange={(event) => set('ack', event.target.checked)}
              className="mt-0.5"
            />

            <span>
              <b>
                I acknowledge that the Chairperson must approve this request
                before I can manage the department schedule.
              </b>{' '}
              All authorized modifications will be recorded in the CBIT
              governance audit trail.
            </span>
          </label>

          <FieldError msg={errors.ack} />

          <div className="mt-5 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => {
                setForm(blank)
                setErrors({})
                setSubmitted(null)
              }}
              className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-bold"
            >
              Reset Form
            </button>

            <button
              type="button"
              onClick={submit}
              className="rounded-xl bg-blue-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
            >
              Submit Override Request
            </button>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="font-extrabold">Request overview</h3>

            <p className="mt-1 text-xs text-slate-500">
              Track the requests submitted by the Dean and their Chairperson
              decisions.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <div className="text-2xl font-extrabold text-amber-800">
                  {pendingCount}
                </div>
                <div className="text-[11px] font-semibold text-amber-800">
                  Pending
                </div>
              </div>

              <div className="rounded-xl border border-green-200 bg-green-50 p-3">
                <div className="text-2xl font-extrabold text-green-800">
                  {approvedCount}
                </div>
                <div className="text-[11px] font-semibold text-green-800">
                  Approved
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {overrides.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                  No override requests have been submitted yet.
                </div>
              ) : (
                overrides.map((item) => {
                  const code = item.departmentCode
                  const canStartManaging =
                    item.status === 'Approved' &&
                    Boolean(code && departmentNames[code])

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-extrabold text-blue-950">
                            {item.id}
                          </div>
                          <div className="mt-1 text-xs font-semibold text-slate-700">
                            {code
                              ? `${departmentNames[code]} (${code})`
                              : item.dept}
                          </div>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1 text-[10px] font-bold ${
                            statusClasses[item.status] ??
                            statusClasses.Normal
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-slate-500">
                        <p>
                          <b className="text-slate-700">Chairperson:</b>{' '}
                          {item.chair}
                        </p>

                        {item.reason && (
                          <p>
                            <b className="text-slate-700">Reason:</b>{' '}
                            {item.reason}
                          </p>
                        )}

                        <p>
                          <b className="text-slate-700">Submitted:</b>{' '}
                          {formatDate(item.createdAt)}
                        </p>

                        <p>
                          <b className="text-slate-700">Access starts:</b>{' '}
                          {formatDate(item.start)}
                        </p>

                        <p>
                          <b className="text-slate-700">Access expires:</b>{' '}
                          {formatDate(item.end)}
                        </p>

                        {item.decidedBy && (
                          <p>
                            <b className="text-slate-700">Decision by:</b>{' '}
                            {item.decidedBy}
                          </p>
                        )}

                        {item.decidedAt && (
                          <p>
                            <b className="text-slate-700">Decision date:</b>{' '}
                            {formatDate(item.decidedAt)}
                          </p>
                        )}

                        {item.remarks && (
                          <p className="rounded-lg bg-slate-50 p-2">
                            <b className="text-slate-700">Remarks:</b>{' '}
                            {item.remarks}
                          </p>
                        )}

                        {item.justification && (
                          <p className="mt-2 rounded-lg bg-slate-50 p-2">
                            <b className="text-slate-700">
                              Governance justification:
                            </b>{' '}
                            {item.justification}
                          </p>
                        )}
                      </div>

                      {canStartManaging ? (
                        <Link
                          to={`/dean/override-scheduling/${item.id}`}
                          className="mt-4 flex w-full items-center justify-center rounded-lg bg-blue-900 px-4 py-3 text-center text-xs font-bold text-white hover:bg-blue-800"
                        >
                          Start Managing Schedule →
                        </Link>
                      ) : item.status === 'Pending' ? (
                        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                          Waiting for the Chairperson to approve this request.
                          Scheduling access is not available yet.
                        </div>
                      ) : item.status === 'Declined' ? (
                        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
                          This request was declined. Review the Chairperson's
                          remarks above.
                        </div>
                      ) : (
                        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                          Scheduling access is unavailable for this record.
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-3 font-extrabold">
              Override governance safeguards
            </h3>

            {[
              [
                '1. Explicit Authorization Required',
                'The Dean must submit a request and receive Chairperson approval before managing the department schedule.',
              ],
              [
                '2. Time-Bounded Access',
                'Temporary scheduling access is limited to the approved start and expiration dates.',
              ],
              [
                '3. Full Audit Transparency',
                'Authorized scheduling changes are recorded for governance review.',
              ],
            ].map(([heading, description]) => (
              <div key={heading} className="mb-3 text-xs">
                <div className="font-bold">{heading}</div>
                <div className="text-slate-500">{description}</div>
              </div>
            ))}
          </Card>
        </div>
      </div>

      <FooterNote
        title="Chairperson approval is required."
        text="The Dean can start managing a department's schedule only after the selected department's Chairperson approves the override request and the approved access window is active."
      />
    </>
  )
}
