
import { useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  Card,
  EmptyState,
  PageHeader,
  Pill,
  buttonOutline,
  buttonPrimary,
} from '../../components/ui'
import {
  seedFaculty,
  type FacultyMember,
  type FacultyStatus,
} from '../../data/facultyDirectory'
import { seedSections } from '../../data/sections'

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100'

const roles = [
  'All Roles',
  'Instructor I',
  'Instructor II',
  'Assistant Professor I',
  'Assistant Professor II',
]

const blank = {
  name: '',
  role: 'Instructor I',
  specialization: '',
  appointment: 'Permanent',
  status: 'Active' as FacultyStatus,
}

export default function FacultySections() {
  const { user } = useAuth()

  const department = (user?.department ?? 'DIT') as FacultyMember['department']

  const [tab, setTab] = useState<'faculty' | 'sections'>('faculty')
  const [faculty, setFaculty] = useState(seedFaculty)
  const [roleFilter, setRoleFilter] = useState('All Roles')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState<string[]>([])

  const ownFaculty = useMemo(
    () => faculty.filter((x) => x.department === department),
    [faculty, department],
  )

  const shown =
    roleFilter === 'All Roles'
      ? ownFaculty
      : ownFaculty.filter((x) => x.role === roleFilter)

  const activeCount = ownFaculty.filter(
    (x) => x.status === 'Active').length

  const leaveCount = ownFaculty.filter(
    (x) => x.status === 'On Study Leave').length

  const totalRoster = ownFaculty.length

  const openAdd = () => {
    setEditingId(null)
    setForm(blank)
    setErrors([])
    setModalOpen(true)
  }

  const openEdit = (member: FacultyMember) => {
    setEditingId(member.id)

    setForm({
      name: member.name,
      role: member.role,
      specialization: member.specialization,
      appointment: member.appointment,
      status: member.status,
    })

    setErrors([])
    setModalOpen(true)
  }

  const save = (event: FormEvent) => {
    event.preventDefault()

    const nextErrors = [
      !form.name.trim() ? 'Name is required.' : '',
      !form.specialization.trim()
        ? 'Specialization is required.'
        : '',
    ].filter(Boolean)

    if (nextErrors.length) {
      setErrors(nextErrors)
      return
    }

    if (editingId) {
      setFaculty((prev) =>
        prev.map((x) =>
          x.id === editingId ? { ...x, ...form } : x,
        ),
      )
    } else {
      setFaculty((prev) => [
        ...prev,
        {
          ...form,
          id: `faculty-${Date.now()}`,
          department,
        },
      ])
    }

    setModalOpen(false)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="CHAIRPERSON WORKSPACE"
        title="Faculty & Sections"
        subtitle="Manage department faculty profiles and class section records."
        actions={
          <button
            type="button"
            onClick={openAdd}
            className={buttonPrimary}
          >
            + Add Faculty Member
          </button>
        }
      />

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('faculty')}
          className={`border-b-2 px-4 py-3 text-sm font-bold ${
            tab === 'faculty'
              ? 'border-blue-900 text-blue-950'
              : 'border-transparent text-slate-500'
          }`}
        >
          Faculty Directory
        </button>

        <button
          onClick={() => setTab('sections')}
          className={`border-b-2 px-4 py-3 text-sm font-bold ${
            tab === 'sections'
              ? 'border-blue-900 text-blue-950'
              : 'border-transparent text-slate-500'
          }`}
        >
          Class Sections
        </button>
      </div>

      {tab === 'faculty' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-950">
              <p className="font-bold">
                {activeCount} Active {department} Faculty Members available for
                scheduling ({leaveCount} on study leave)
              </p>

              <p className="mt-1 text-xs text-blue-800">
                Faculty availability is based on the current department
                roster.
              </p>
            </div>

            <div className="flex min-w-36 flex-col justify-center rounded-xl border border-slate-200 bg-white px-5 py-3">
              <span className="text-xs text-slate-500">
                Total Roster
              </span>

              <strong className="text-2xl text-blue-950">
                {totalRoster}
              </strong>
            </div>
          </div>

          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold text-blue-950">
                Faculty Directory
              </h2>

              <label className="flex items-center gap-2 text-xs text-slate-500">
                Filter:

                <select
                  aria-label="Filter by role"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className={inputClass + ' min-w-36'}
                >
                  {roles.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </label>
            </div>

            {shown.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      {[
                        'Name',
                        'Role',
                        'Specialization',
                        'Appointment',
                        'Status',
                        '',
                      ].map((x) => (
                        <th
                          key={x}
                          className="px-3 py-3 font-semibold"
                        >
                          {x}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {shown.map((member) => (
                      <tr key={member.id}>
                        <td className="px-3 py-4 font-bold text-blue-950">
                          {member.name}
                        </td>

                        <td className="px-3 py-4 text-slate-600">
                          {member.role}
                        </td>

                        <td className="px-3 py-4 text-slate-600">
                          {member.specialization}
                        </td>

                        <td className="px-3 py-4 text-slate-600">
                          {member.appointment}
                        </td>

                        <td className="px-3 py-4">
                          <Pill
                            tone={
                              member.status === 'Active'
                                ? 'green'
                                : 'amber'
                            }
                          >
                            {member.status}
                          </Pill>
                        </td>

                        <td className="px-3 py-4">
                          <button
                            onClick={() => openEdit(member)}
                            className="whitespace-nowrap text-xs font-bold text-blue-900 hover:underline"
                          >
                            Edit Profile ›
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                title="No faculty members found"
                text="Try selecting a different role filter."
              />
            )}

            <p className="mt-4 text-xs text-slate-500">
              Showing {shown.length} of {ownFaculty.length} faculty
              members
            </p>
          </Card>
        </>
      ) : (
        <Card>
          <h2 className="mb-4 font-bold text-blue-950">
            Class Sections
          </h2>

          {seedSections.filter(
            (x) => x.department === department,
          ).length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    {[
                      'Section',
                      'Year level',
                      'Program',
                      'Students',
                      'Status',
                    ].map((x) => (
                      <th key={x} className="px-3 py-3">
                        {x}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {seedSections
                    .filter((x) => x.department === department)
                    .map((x) => (
                      <tr key={x.id}>
                        <td className="px-3 py-4 font-bold text-blue-950">
                          {x.section}
                        </td>

                        <td className="px-3 py-4">
                          {x.yearLevel}
                        </td>

                        <td className="px-3 py-4">
                          {x.program}
                        </td>

                        <td className="px-3 py-4">
                          {x.students}
                        </td>

                        <td className="px-3 py-4">
                          <Pill
                            tone={
                              x.status === 'Active'
                                ? 'green'
                                : 'slate'
                            }
                          >
                            {x.status}
                          </Pill>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title="No class sections"
              text="There are no sections registered for this department."
            />
          )}
        </Card>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          role="presentation"
        >
          <form
            onSubmit={save}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            aria-label="Faculty profile form"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-blue-950">
                  {editingId
                    ? 'Edit Faculty Profile'
                    : 'Add Faculty Member'}
                </h2>

                <p className="text-sm text-slate-500">
                  Department: {department}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="text-xl text-slate-500"
              >
                ×
              </button>
            </div>

            <label className="block space-y-1 text-sm font-semibold">
              Name

              <input
                className={inputClass}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <label className="block space-y-1 text-sm font-semibold">
              Role

              <select
                className={inputClass}
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value })
                }
              >
                {roles.slice(1).map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>

            <label className="block space-y-1 text-sm font-semibold">
              Specialization

              <input
                className={inputClass}
                value={form.specialization}
                onChange={(e) =>
                  setForm({
                    ...form,
                    specialization: e.target.value,
                  })
                }
              />
            </label>

            <label className="block space-y-1 text-sm font-semibold">
              Appointment

              <select
                className={inputClass}
                value={form.appointment}
                onChange={(e) =>
                  setForm({
                    ...form,
                    appointment: e.target.value,
                  })
                }
              >
                <option>Permanent</option>
                <option>Contractual</option>
                <option>Temporary</option>
              </select>
            </label>

            <label className="block space-y-1 text-sm font-semibold">
              Status

              <select
                className={inputClass}
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as FacultyStatus,
                  })
                }
              >
                <option>Active</option>
                <option>On Study Leave</option>
              </select>
            </label>

            {errors.map((error) => (
              <p
                key={error}
                className="text-xs font-semibold text-red-600"
              >
                {error}
              </p>
            ))}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className={buttonOutline}
              >
                Cancel
              </button>

              <button type="submit" className={buttonPrimary}>
                Save Faculty
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
