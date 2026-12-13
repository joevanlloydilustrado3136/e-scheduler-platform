
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFtl } from '../../context/FtlContext'
import { Card, PageHeader, Pill } from '../../components/ui'
import { chairDashboardMetrics } from '../../data/sections'

const departmentNames: Record<string, string> = {
  DIT: 'Information Technology',
  DABM: 'Business Administration',
  DHM: 'Hospitality Management',
}

export default function Dashboard() {
  const { user } = useAuth()
  const { items } = useFtl()

  const dept = user?.department ?? 'DIT'
  const departmentName = departmentNames[dept] ?? dept

  const pending = items.some(
    (item) =>
      item.department === departmentName &&
      item.status === 'Pending',
  )

  const lastName =
    user?.name.split(' ').slice(-1)[0] ?? 'Chairperson'

  const stats = [
    {
      label: 'Scheduled sections',
      value: `${chairDashboardMetrics.scheduledSections} / ${chairDashboardMetrics.totalSections}`,
      note: 'Sections with published schedules',
    },
    {
      label: 'Faculty teaching load',
      value: `${chairDashboardMetrics.teachingUnits} units`,
      note: `${chairDashboardMetrics.facultyWithLoad} faculty members`,
    },
    {
      label: 'Schedule conflicts',
      value: String(chairDashboardMetrics.conflicts),
      note: 'Current schedule validation',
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

      {/* Dashboard Statistics */}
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

      {/* Schedule and FTL Status */}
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
              FTL v2
            </p>

            <p
              className={`mt-1 font-bold ${
                pending ? 'text-amber-950' : 'text-slate-800'
              }`}
            >
              {pending
                ? 'Pending review'
                : 'No pending submissions'}
            </p>
          </div>

          <Pill tone={pending ? 'amber' : 'slate'}>
            {pending ? 'Pending' : 'Up to date'}
          </Pill>
        </div>
      </div>

      {/* Quick Navigation */}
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
