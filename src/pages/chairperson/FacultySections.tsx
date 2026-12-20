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
  getFaculty,
  saveFaculty,
  type FacultyMember,
  type FacultyStatus,
} from '../../data/facultyDirectory'
import { getSections } from '../../data/sections'
import { getCoursesByDepartment, type ProspectusCourse } from '../../data/prospectus'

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
  subjectCodes: [] as string[],
  status: 'Active' as FacultyStatus,
}

export default function FacultySections() {
  const { user } = useAuth()

  const department = (user?.department ?? 'DIT') as FacultyMember['department']

  const [tab, setTab] = useState<'faculty' | 'sections'>('faculty')
  const [faculty, setFaculty] = useState<FacultyMember[]>(getFaculty)
  const [sections] = useState(getSections)
  const [prospectusCourses] = useState<ProspectusCourse[]>(() => getCoursesByDepartment(department))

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
    (x) => x.status === 'Active',
  ).length

  const leaveCount = ownFaculty.filter(
    (x) => x.status === 'On Study Leave',
  ).length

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
      subjectCodes: member.subjectCodes ?? [],
      status: member.status,
    })

    setErrors([])
    setModalOpen(true)
  }

  const save = (event: FormEvent) => {
    event.preventDefault()

    const nextErrors = [
      !form.name.trim() ? 'Name is required.' : '',
      form.subjectCodes.length === 0
        ? 'Select at least one subject from the Prospectus.'
        : '',
    ].filter(Boolean)

    if (nextErrors.length) {
      setErrors(nextErrors)
      return
    }

    const selectedSubjects = prospectusCourses.filter((course) => form.subjectCodes.includes(course.courseCode))
    const next: FacultyMember[] = editingId
      ? faculty.map((x) =>
          x.id === editingId ? { ...x, ...form, specialization: selectedSubjects.map((course) => `${course.courseCode} – ${course.courseTitle}`).join(', ') } : x,
        )
      : [
          ...faculty,
          {
            ...form,
            specialization: selectedSubjects.map((course) => `${course.courseCode} – ${course.courseTitle}`).join(', '),
            id: `faculty-${Date.now()}`,
            appointment: 'Permanent',
            department,
          },
        ]

    setFaculty(next)
    saveFaculty(next)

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
          type="button"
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
          type="button"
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
                          {(member.subjectCodes?.length ? prospectusCourses.filter((course) => member.subjectCodes?.includes(course.courseCode)).map((course) => `${course.courseCode} – ${course.courseTitle}`).join('; ') : member.specialization) || 'No subjects selected'}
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
                            type="button"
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

          {sections.filter(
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
                  {sections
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

            <div className="space-y-2">
              <div>
                <label className="block text-sm font-semibold">
                  Subjects qualified to teach
                </label>
                <p className="mt-1 text-xs font-normal text-slate-500">
                  Select all applicable subjects from the {department} Prospectus.
                  These selections determine which subjects can be assigned to
                  this instructor.
                </p>
              </div>

              <div className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-slate-300 p-3">
                {prospectusCourses.length ? prospectusCourses.map((course) => (
                  <label
                    key={course.id}
                    className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2 text-sm hover:bg-blue-50"
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-blue-900"
                      checked={form.subjectCodes.includes(course.courseCode)}
                      onChange={(event) => setForm((current) => ({
                        ...current,
                        subjectCodes: event.target.checked
                          ? [...current.subjectCodes, course.courseCode]
                          : current.subjectCodes.filter(
                              (code) => code !== course.courseCode,
                            ),
                      }))}
                    />

                    <span>
                      <strong>{course.courseCode}</strong> — {course.courseTitle}
                      <span className="block text-xs text-slate-500">
                        Year {course.yearLevel} · {course.semester}
                      </span>
                    </span>
                  </label>
                )) : (
                  <p className="text-sm text-slate-500">
                    No subjects are listed for this department in the Prospectus.
                  </p>
                )}
              </div>

              <p className="text-xs font-semibold text-blue-900">
                {form.subjectCodes.length} subject(s) selected
              </p>
            </div>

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