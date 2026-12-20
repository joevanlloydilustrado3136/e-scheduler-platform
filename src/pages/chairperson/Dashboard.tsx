
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useEffect, useState } from 'react'
import { packetStatusFor, readStoredFtls, subscribeToStoredFtls } from '../../data/ftlStore'
import { Card, PageHeader, Pill } from '../../components/ui'
import { getSections } from '../../data/sections'
import { getFaculty } from '../../data/facultyDirectory'
import { getRooms } from '../../data/rooms'

const departmentNames: Record<string, string> = {
  DIT: 'Information Technology',
  DABM: 'Business Administration',
  DHM: 'Hospitality Management',
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stored, setStored] = useState(readStoredFtls)
  useEffect(() => subscribeToStoredFtls(() => setStored(readStoredFtls())), [])

  const dept = user?.department ?? 'DIT'
  const departmentName = departmentNames[dept] ?? dept

  const packet = packetStatusFor(stored, dept)
  const pending = packet?.status === 'pending_dean'

  const lastName =
    user?.name?.trim().split(/\s+/).slice(-1)[0] ?? 'Chairperson'

  const departmentSections = getSections().filter(
    (section) => section.department === dept,
  )

  const activeFaculty = getFaculty().filter(
    (member) =>
      member.department === dept &&
      member.status === 'Active',
  )

  const availableRooms = getRooms().filter(
    (room) =>
      room.department === dept &&
      room.status === 'Available',
  )

  const stats = [
    {
      label: 'Active sections',
      value: `${departmentSections.filter((section) => section.status === 'Active').length} / ${departmentSections.length}`,
      note: 'From Faculty & Sections',
    },
    {
      label: 'Active faculty',
      value: String(activeFaculty.length),
      note: 'Available for teaching assignment',
    },
    {
      label: 'Available rooms',
      value: String(availableRooms.length),
      note: 'Rooms not under maintenance',
    },
  ]

  const quickLinks = [
    {
      title: 'Scheduling',
      path: '/chairperson/scheduling',
      description: 'Create, review and publish department schedules.',
    },
    {
      title: 'Teaching Loads',
      path: '/chairperson/teaching-loads',
      description: 'Review faculty teaching load submissions.',
    },
    {
      title: 'Faculty & Sections',
      path: '/chairperson/faculty',
      description: 'Manage department faculty profiles and class sections.',
    },
    {
      title: 'Rooms',
      path: '/chairperson/rooms',
      description: 'View room availability and manage department facilities.',
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="CHAIRPERSON WORKSPACE"
        title={`Good day, ${lastName}`}
        subtitle={`Here is your ${departmentName} scheduling overview.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-xs font-semibold text-slate-500">
              {stat.label}
            </p>

            <p className="mt-2 text-3xl font-bold text-blue-950">
              {stat.value}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {stat.note}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div>
            <p className="text-xs font-bold text-emerald-800">
              CURRENT SCHEDULE
            </p>

            <p className="mt-1 font-bold text-emerald-950">
              Published v2
            </p>
          </div>

          <Pill tone="green">Published</Pill>
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
            pending
              ? 'border-amber-200 bg-amber-50'
              : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div>
            <p
              className={`text-xs font-bold ${
                pending ? 'text-amber-800' : 'text-slate-600'
              }`}
            >
              {packet ? `FTL v${packet.version}` : 'FTL'}
            </p>

            <p
              className={`mt-1 font-bold ${
                pending ? 'text-amber-950' : 'text-slate-800'
              }`}
            >
              {pending
                ? 'Pending review'
                : packet?.status === 'approved'
                  ? 'Approved by the Dean'
                  : packet?.status === 'declined'
                    ? 'Declined — revise and resubmit'
                    : 'No pending submissions'}
            </p>
          </div>

          <Pill tone={pending ? 'amber' : 'slate'}>
            {pending ? 'Pending' : 'Up to date'}
          </Pill>
        </div>
      </div>

      <Card>
        <h2 className="font-bold text-blue-950">
          Quick links
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {quickLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-blue-400 hover:bg-blue-50"
            >
              <p className="font-bold text-blue-950">
                {link.title} →
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {link.description}
              </p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  )
}