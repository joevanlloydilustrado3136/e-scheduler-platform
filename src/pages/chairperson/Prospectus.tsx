
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import {
  departmentLabels,
  getProspectusCourses,
  saveProspectusCourses,
  subscribeToProspectusUpdates,
  type ProspectusCourse,
  type ProspectusDepartment,
  type ProspectusSemester,
} from '../../data/prospectus'

const validDepartments: ProspectusDepartment[] = [
  'DIT',
  'DABM',
  'DHM',
]

const semesters: ProspectusSemester[] = [
  '1st Semester',
  '2nd Semester',
  'Summer',
]

const initialForm = {
  yearLevel: 1 as 1 | 2 | 3 | 4,
  semester: '1st Semester' as ProspectusSemester,
  courseCode: '',
  courseTitle: '',
  units: 3,
  prerequisites: '',
}

const field =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

export default function Prospectus() {
  const { user } = useAuth()

  if (!user) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading user information...
      </div>
    )
  }

  const department = user.department

  if (!validDepartments.includes(department as ProspectusDepartment)) {
    return (
      <div className="p-6 text-center text-gray-500">
        Your account does not have a valid department assigned.
      </div>
    )
  }

  return (
    <ProspectusContent
      department={department as ProspectusDepartment}
    />
  )
}

function ProspectusContent({
  department,
}: {
  department: ProspectusDepartment
}) {
  const [courses, setCourses] = useState<ProspectusCourse[]>(
    () => getProspectusCourses(),
  )

  const [yearFilter, setYearFilter] = useState('All')
  const [semesterFilter, setSemesterFilter] = useState('All')
  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState<string[]>([])

  // Listen for prospectus changes from other components or tabs.
  useEffect(() => {
    const unsubscribe = subscribeToProspectusUpdates(() => {
      setCourses(getProspectusCourses())
    })

    return unsubscribe
  }, [])

  const departmentCourses = useMemo(
    () =>
      courses.filter(
        (course) => course.department === department,
      ),
    [courses, department],
  )

  const filteredCourses = useMemo(() => {
    return departmentCourses.filter((course) => {
      const matchesYear =
        yearFilter === 'All' ||
        course.yearLevel === Number(yearFilter)

      const matchesSemester =
        semesterFilter === 'All' ||
        course.semester === semesterFilter

      const matchesSearch =
        course.courseCode
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        course.courseTitle
          .toLowerCase()
          .includes(search.toLowerCase())

      return (
        matchesYear &&
        matchesSemester &&
        matchesSearch
      )
    })
  }, [
    departmentCourses,
    yearFilter,
    semesterFilter,
    search,
  ])

  const totalUnits = filteredCourses.reduce(
    (total, course) => total + course.units,
    0,
  )

  const updateCourses = (updated: ProspectusCourse[]) => {
    saveProspectusCourses(updated)
    setCourses(updated)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
    setErrors([])
  }

  const openAddForm = () => {
    setEditingId(null)
    setForm(initialForm)
    setErrors([])
    setShowForm(true)
  }

  const openEditForm = (course: ProspectusCourse) => {
    if (course.department !== department) return

    setEditingId(course.id)

    setForm({
      yearLevel: course.yearLevel,
      semester: course.semester,
      courseCode: course.courseCode,
      courseTitle: course.courseTitle,
      units: course.units,
      prerequisites: course.prerequisites,
    })

    setErrors([])
    setShowForm(true)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const validationErrors: string[] = []

    if (!form.courseCode.trim()) {
      validationErrors.push('Course code is required.')
    }

    if (!form.courseTitle.trim()) {
      validationErrors.push('Course title is required.')
    }

    if (
      !Number.isInteger(form.units) ||
      form.units < 1 ||
      form.units > 10
    ) {
      validationErrors.push(
        'Units must be a whole number between 1 and 10.',
      )
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors)
      return
    }

    const duplicate = departmentCourses.some(
      (course) =>
        course.id !== editingId &&
        course.courseCode.toLowerCase() ===
          form.courseCode.trim().toLowerCase(),
    )

    if (duplicate) {
      setErrors([
        'This course code already exists in your department.',
      ])
      return
    }

    const courseData = {
      ...form,
      courseCode: form.courseCode.trim(),
      courseTitle: form.courseTitle.trim(),
      prerequisites: form.prerequisites.trim(),
      department,
    }

    let updatedCourses: ProspectusCourse[]

    if (editingId) {
      updatedCourses = courses.map((course) =>
        course.id === editingId &&
        course.department === department
          ? {
              ...courseData,
              id: editingId,
            }
          : course,
      )
    } else {
      const newCourse: ProspectusCourse = {
        ...courseData,
        id:
          typeof crypto !== 'undefined' &&
          'randomUUID' in crypto
            ? crypto.randomUUID()
            : `course-${Date.now()}`,
      }

      updatedCourses = [...courses, newCourse]
    }

    try {
      updateCourses(updatedCourses)
      closeForm()
    } catch {
      setErrors([
        'Unable to save the course. Check your browser storage.',
      ])
    }
  }

  const handleDelete = (id: string) => {
    const course = courses.find(
      (item) => item.id === id,
    )

    if (!course || course.department !== department) return

    const confirmed = window.confirm(
      `Are you sure you want to delete ${course.courseCode} - ${course.courseTitle}?`,
    )

    if (!confirmed) return

    try {
      updateCourses(
        courses.filter((item) => item.id !== id),
      )
    } catch {
      window.alert(
        'Unable to delete the course. Check your browser storage.',
      )
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-wide text-blue-900">
            CHAIRPERSON WORKSPACE
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Prospectus Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your department's curriculum, courses, units,
            and prerequisites.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Add Course
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Total Courses
          </p>

          <p className="mt-2 text-3xl font-bold text-gray-900">
            {departmentCourses.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Total Units
          </p>

          <p className="mt-2 text-3xl font-bold text-gray-900">
            {departmentCourses.reduce(
              (total, course) => total + course.units,
              0,
            )}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">
            Department
          </p>

          <p className="mt-2 text-lg font-bold text-gray-900">
            {department}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {departmentLabels[department]}
          </p>
        </div>
      </div>

      {/* Curriculum Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-gray-900">
            Curriculum Filters
          </h2>

          <p className="text-sm text-gray-500">
            Showing curriculum for your assigned department only.
          </p>
        </div>

        <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
          <p className="text-xs text-gray-500">
            Assigned Department
          </p>

          <p className="text-sm font-semibold text-gray-900">
            {departmentLabels[department]}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search course code or title..."
            className={field}
          />

          <select
            value={yearFilter}
            onChange={(event) =>
              setYearFilter(event.target.value)
            }
            className={field}
          >
            <option value="All">All Year Levels</option>

            {[1, 2, 3, 4].map((year) => (
              <option key={year} value={year}>
                Year {year}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(event) =>
              setSemesterFilter(event.target.value)
            }
            className={field}
          >
            <option value="All">All Semesters</option>

            {semesters.map((semester) => (
              <option key={semester} value={semester}>
                {semester}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Curriculum Courses */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900">
            Curriculum Courses
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Showing {filteredCourses.length} of{' '}
            {departmentCourses.length} courses.
          </p>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-500">
              +
            </div>

            <h3 className="font-semibold text-gray-900">
              No courses found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              No curriculum records match your department or
              selected filters.
            </p>

            {departmentCourses.length === 0 && (
              <button
                type="button"
                onClick={openAddForm}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add First Course
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3">Course Code</th>
                  <th className="px-5 py-3">Course Title</th>
                  <th className="px-5 py-3">Year / Semester</th>
                  <th className="px-5 py-3">Units</th>
                  <th className="px-5 py-3">Prerequisites</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCourses.map((course) => (
                  <tr
                    key={course.id}
                    className="hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                      {course.courseCode}
                    </td>

                    <td className="min-w-48 px-5 py-4 text-gray-700">
                      {course.courseTitle}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      Year {course.yearLevel}

                      <div className="text-xs text-gray-400">
                        {course.semester}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {course.units}
                    </td>

                    <td className="min-w-36 px-5 py-4 text-gray-600">
                      {course.prerequisites || 'None'}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEditForm(course)}
                        className="mr-3 font-medium text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(course.id)}
                        className="font-medium text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-gray-100 px-5 py-3">
          <p className="text-xs text-gray-500">
            {totalUnits} total units in the current filtered view.
          </p>
        </div>
      </div>

      {/* Add / Edit Course Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-auto w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? 'Edit Course' : 'Add New Course'}
                </h2>

                <p className="text-sm text-gray-500">
                  Add a course to your department's curriculum.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close form"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <p className="text-xs text-gray-500">
                  Assigned Department
                </p>

                <p className="text-sm font-semibold text-gray-900">
                  {departmentLabels[department]}
                </p>
              </div>

              {errors.length > 0 && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3"
                >
                  {errors.map((error) => (
                    <p
                      key={error}
                      className="text-sm text-red-700"
                    >
                      {error}
                    </p>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Year Level

                  <select
                    value={form.yearLevel}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        yearLevel: Number(
                          event.target.value,
                        ) as 1 | 2 | 3 | 4,
                      })
                    }
                    className={field}
                  >
                    {[1, 2, 3, 4].map((year) => (
                      <option key={year} value={year}>
                        Year {year}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Semester

                  <select
                    value={form.semester}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        semester: event.target.value as ProspectusSemester,
                      })
                    }
                    className={field}
                  >
                    {semesters.map((semester) => (
                      <option key={semester} value={semester}>
                        {semester}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Course Code

                  <input
                    required
                    value={form.courseCode}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        courseCode: event.target.value,
                      })
                    }
                    placeholder="e.g. IT 101"
                    className={field}
                  />
                </label>

                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Course Title

                  <input
                    required
                    value={form.courseTitle}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        courseTitle: event.target.value,
                      })
                    }
                    placeholder="Enter course title"
                    className={field}
                  />
                </label>

                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Units

                  <input
                    required
                    type="number"
                    min="1"
                    max="10"
                    step="1"
                    value={form.units}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        units: Number(event.target.value),
                      })
                    }
                    className={field}
                  />
                </label>

                <label className="space-y-1 text-sm font-medium text-gray-700 sm:col-span-2">
                  Prerequisites

                  <input
                    value={form.prerequisites}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        prerequisites: event.target.value,
                      })
                    }
                    placeholder="Enter prerequisite course codes, or leave blank"
                    className={field}
                  />
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  {editingId ? 'Save Changes' : 'Add Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
