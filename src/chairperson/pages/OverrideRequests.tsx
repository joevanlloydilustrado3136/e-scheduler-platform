
import { useEffect, useState } from 'react'

import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationsContext'

import type { OverrideRequest } from '../../dean/data'

import {
  decideOverrideRequest,
  readOverrideRequests,
} from '../../dean/overrideStore'

export default function OverrideRequests() {
  const { user } = useAuth()
  const { push } = useNotifications()

  const [requests, setRequests] = useState<OverrideRequest[]>(
    readOverrideRequests,
  )

  const [remarks, setRemarks] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')

  useEffect(() => {
    const sync = () => {
      setRequests(readOverrideRequests())
    }

    window.addEventListener('storage', sync)

    window.addEventListener(
      'escheduler:override-requests-updated',
      sync,
    )

    return () => {
      window.removeEventListener('storage', sync)

      window.removeEventListener(
        'escheduler:override-requests-updated',
        sync,
      )
    }
  }, [])

  if (!user || user.role !== 'chairperson') return null

  const departmentRequests = requests.filter(
    (request) =>
      request.departmentCode === user.department,
  )

  const decide = (
    request: OverrideRequest,
    decision: 'Approved' | 'Declined',
  ) => {
    if (
      decision === 'Declined' &&
      !remarks[request.id]?.trim()
    ) {
      setMessage(
        `Enter a reason before declining ${request.id}.`,
      )
      return
    }

    const result = decideOverrideRequest(
      request.id,
      decision,
      user.name,
      remarks[request.id] ?? '',
    )

    if (!result) {
      setMessage(
        'This request could not be found. Refresh the page and try again.',
      )
      return
    }

    const approved = decision === 'Approved'

    push({
      role: 'dean',
      kind: approved
        ? 'OVERRIDE APPROVED'
        : 'OVERRIDE DECLINED',
      tone: approved ? 'green' : 'red',

      title: approved
        ? `${result.departmentCode} schedule override approved`
        : `${result.departmentCode} schedule override declined`,

      detail: approved
        ? `${request.id} was approved by ${user.name}. Temporary scheduling access is available during the approved override window.`
        : `${request.id} was declined by ${user.name}. Reason: ${remarks[request.id].trim()}`,

      link: approved
        ? {
            label: 'Open authorized scheduling →',
            to: `/dean/override-scheduling/${request.id}`,
          }
        : {
            label: 'View override request →',
            to: '/dean/schedule-override',
          },
    })

    setMessage(
      `${request.id} was ${decision.toLowerCase()}. The Dean has been notified.`,
    )

    setRequests(readOverrideRequests())
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-blue-800">
          Department governance
        </p>

        <h1 className="text-3xl font-extrabold text-blue-950">
          Schedule override requests
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Review temporary scheduling takeover requests for{' '}
          {user.department}.
        </p>
      </div>

      {message && (
        <div
          role="status"
          className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900"
        >
          {message}
        </div>
      )}

      {departmentRequests.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="font-bold text-blue-950">
            No override requests
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            New requests for your department will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {departmentRequests.map((request) => (
            <article
              key={request.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-500">
                    {request.id} · {request.departmentCode}
                  </p>

                  <h2 className="mt-1 text-lg font-extrabold text-blue-950">
                    {request.dept} schedule override
                  </h2>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    request.status === 'Pending'
                      ? 'bg-amber-100 text-amber-800'
                      : request.status === 'Approved'
                        ? 'bg-green-100 text-green-800'
                        : request.status === 'Declined'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {request.status}
                </span>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    Requested by
                  </dt>
                  <dd className="font-semibold">
                    {request.requesterName ?? 'CBIT Dean'}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    Reason
                  </dt>
                  <dd>{request.reason ?? 'Not specified'}</dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    Override starts
                  </dt>
                  <dd>
                    {request.start
                      ? new Date(request.start).toLocaleString()
                      : 'Not specified'}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs font-semibold text-slate-500">
                    Auto-expiration
                  </dt>
                  <dd>
                    {request.end
                      ? new Date(request.end).toLocaleString()
                      : 'Not specified'}
                  </dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500">
                    Affected scope
                  </dt>
                  <dd>{request.scope ?? 'Department schedule'}</dd>
                </div>

                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold text-slate-500">
                    Governance justification
                  </dt>
                  <dd className="whitespace-pre-wrap">
                    {request.justification ??
                      'No justification provided.'}
                  </dd>
                </div>
              </dl>

              {request.status === 'Pending' ? (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <label className="block text-xs font-bold text-slate-700">
                    Decision remarks (required when declining)

                    <textarea
                      rows={2}
                      value={remarks[request.id] ?? ''}
                      onChange={(event) =>
                        setRemarks((previous) => ({
                          ...previous,
                          [request.id]: event.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm font-normal outline-none focus:border-blue-500"
                      placeholder="Enter a reason if you decline this request..."
                    />
                  </label>

                  <div className="mt-3 flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => decide(request, 'Declined')}
                      className="rounded-lg border border-red-300 px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
                    >
                      Decline request
                    </button>

                    <button
                      type="button"
                      onClick={() => decide(request, 'Approved')}
                      className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-bold text-white hover:bg-blue-800"
                    >
                      Approve temporary access
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  Decision by {request.decidedBy ?? 'Chairperson'} ·{' '}
                  {request.decidedAt
                    ? new Date(request.decidedAt).toLocaleString()
                    : 'Date not recorded'}

                  {request.remarks && (
                    <p className="mt-1">
                      Remarks: {request.remarks}
                    </p>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
