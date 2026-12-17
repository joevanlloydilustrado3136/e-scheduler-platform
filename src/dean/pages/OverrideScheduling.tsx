
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ChairProvider } from '../../chairperson/ChairProvider'
import Scheduling from '../../chairperson/pages/Scheduling'
import type { OverrideRequest } from '../data'
import { readOverrideRequests } from '../overrideStore'

const departmentNames: Record<string, string> = {
  DIT: 'Information Technology',
  DABM: 'Business Administration',
  DHM: 'Hospitality Management',
}

export default function OverrideScheduling() {
  const { requestId } = useParams()
  const { user } = useAuth()

  const [requests, setRequests] = useState<OverrideRequest[]>(
    readOverrideRequests,
  )

  const [currentTime, setCurrentTime] = useState<number | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCurrentTime(Date.now())
    }, 0)

    const sync = () => setRequests(readOverrideRequests())

    window.addEventListener('storage', sync)
    window.addEventListener('escheduler:override-requests-updated', sync)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('storage', sync)
      window.removeEventListener('escheduler:override-requests-updated', sync)
    }
  }, [])

  if (!user || user.role !== 'dean') return null

  const request = requests.find((item) => item.id === requestId)

  if (currentTime === null) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
        Checking override authorization...
      </div>
    )
  }

  let problem: string | null = null

  if (!request) {
    problem = 'This override request could not be found.'
  } else if (request.status !== 'Approved') {
    problem = 'This override request has not been authorized.'
  } else if (
    !request.departmentCode ||
    !departmentNames[request.departmentCode]
  ) {
    problem = 'The request does not contain a valid department.'
  } else if (!request.start || !request.end) {
    problem =
      'The approved request is missing its access start or expiration date.'
  } else if (currentTime < new Date(request.start).getTime()) {
    problem = `Your access begins on ${new Date(
      request.start,
    ).toLocaleString()}.`
  } else if (currentTime > new Date(request.end).getTime()) {
    problem = `This temporary authorization expired on ${new Date(
      request.end,
    ).toLocaleString()}.`
  }

  if (problem || !request?.departmentCode) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-amber-200 bg-white p-8">
        <h1 className="text-2xl font-extrabold text-blue-950">
          Temporary scheduling access unavailable
        </h1>

        <p className="mt-3 text-sm text-slate-600">{problem}</p>

        <Link
          to="/dean/schedule-override"
          className="mt-5 inline-block rounded-lg bg-blue-900 px-4 py-2 text-sm font-bold text-white"
        >
          Back to Schedule Override
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wide text-amber-900">
            Temporary department override · Authorized
          </span>

          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">
            Approved
          </span>
        </div>

        <h1 className="mt-2 text-2xl font-extrabold text-blue-950">
          {departmentNames[request.departmentCode]} (
          {request.departmentCode})
        </h1>

        <p className="mt-1 text-sm text-slate-700">
          Request {request.id} · Authorized by{' '}
          {request.decidedBy ?? user.name}
        </p>

        <p className="mt-1 text-xs text-slate-600">
          Temporary access expires:{' '}
          {new Date(request.end!).toLocaleString()}
        </p>

        <p className="mt-2 text-xs font-semibold text-amber-950">
          You may manage assignments, generate a draft, resolve conflicts,
          and publish the validated schedule under this emergency
          authorization. Your publication action will be recorded in the
          audit history.
        </p>
      </div>

      <ChairProvider
        key={`${request.id}-${request.departmentCode}`}
        dept={request.departmentCode}
        chairName={request.chair}
        canPublish={true}
        actorLabel={`${user.name} (Dean · Emergency Override ${request.id})`}
      >
        <Scheduling />
      </ChairProvider>
    </div>
  )
}
