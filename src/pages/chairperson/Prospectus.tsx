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

const validDepartments: ProspectusDepartment[] = ['DIT', 'DABM', 'DHM']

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
  subjectType: 'Lecture' as NonNullable<ProspectusCourse['subjectType']>,
  lectureHours: 2,
  laboratoryHours: 3,
  prerequisites: '',
}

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

  useEffect(() => {
    return subscribeToProspectusUpdates(() => {
      setCourses(getProspectusCourses())
    })
  }, [])

  const updateCourses = (updated: ProspectusCourse[]) => {
    saveProspectusCourses(updated)
    setCourses(updated)
  }

  const [yearFilter, setYearFilter] = useState('All')
  const [semesterFilter, setSemesterFilter] = useState('All')
  const [search, setSearch] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(initialForm)

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesDepartment = course.department === department

      const matchesYear =
        yearFilter === 'All' ||
        course.yearLevel === Number(yearFilter)

      const matchesSemester =
        semesterFilter === 'All' ||
        course.semester === semesterFilter

      const matchesSearch =
        course.courseCode.toLowerCase().includes(search.toLowerCase()) ||
        course.courseTitle.toLowerCase().includes(search.toLowerCase())

      return (
        matchesDepartment &&
        matchesYear &&
        matchesSemester &&
        matchesSearch
      )
    })
  }, [courses, department, yearFilter, semesterFilter, search])

  const totalUnits = filteredCourses.reduce(
    (total, course) => total + course.units,
    0,
  )

  const openAddForm = () => {
    setEditingId(null)
    setForm(initialForm)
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
      subjectType: course.subjectType ?? 'Lecture',
      lectureHours: course.lectureHours ?? 2,
      laboratoryHours: course.laboratoryHours ?? 3,
      prerequisites: course.prerequisites,
    })
    setShowForm(true)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!form.courseCode.trim() || !form.courseTitle.trim()) return
    if (!Number.isFinite(form.units) || form.units < 1 || form.units > 10) return

    const totalHours = Math.round(form.units * 1.67)

    if (
      form.subjectType === 'Lecture + Laboratory' &&
      (
        form.lectureHours < 1 ||
        form.laboratoryHours < 1 ||
        form.lectureHours + form.laboratoryHours !== totalHours
      )
    ) {
      window.alert(
        `Lecture and laboratory hours must be positive and add up to ${totalHours} weekly hours for ${form.units} unit(s).`,
      )
      return
    }

    const duplicateCode = courses.some(
      (course) =>
        course.department === department &&
        course.id !== editingId &&
        course.courseCode.trim().toLowerCase() === form.courseCode.trim().toLowerCase(),
    )

    if (duplicateCode) {
      window.alert('This course code already exists in your department.')
      return
    }

    if (editingId) {
      updateCourses(
        courses.map((course) =>
          course.id === editingId && course.department === department
            ? { ...form, department, id: editingId }
            : course,
        ),
      )
    } else {
      const newCourse: ProspectusCourse = {
        ...form,
        department,
        id: crypto.randomUUID(),
      }

      updateCourses([...courses, newCourse])
    }

    setShowForm(false)
    setEditingId(null)
    setForm(initialForm)
  }

  const handleDelete = (id: string) => {
    const course = courses.find((item) => item.id === id)

    if (!course || course.department !== department) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this course?',
    )

    if (!confirmed) return

    updateCourses(
      courses.filter(
        (item) => item.id !== id || item.department !== department,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Prospectus Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your department's curriculum, courses, units, and prerequisites.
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Courses</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {filteredCourses.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Units</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {totalUnits}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Department</p>
          <p className="mt-2 text-lg font-bold text-gray-900">
            {department}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {departmentLabels[department]}
          </p>
        </div>
      </div>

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
          <p className="text-xs text-gray-500">Assigned Department</p>
          <p className="text-sm font-semibold text-gray-900">
            {departmentLabels[department]}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search course..."
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={yearFilter}
            onChange={(event) => setYearFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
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
            onChange={(event) => setSemesterFilter(event.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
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

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900">
            Curriculum Courses
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {filteredCourses.length} course(s) found.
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
              No curriculum records are available for your department or match your filters.
            </p>

            <button
              type="button"
              onClick={openAddForm}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Add First Course
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3">Course Code</th>
                  <th className="px-5 py-3">Course Title</th>
                  <th className="px-5 py-3">Year / Semester</th>
                  <th className="px-5 py-3">Units</th>
                  <th className="px-5 py-3">Subject Type</th>
                  <th className="px-5 py-3">Weekly Hours</th>
                  <th className="px-5 py-3">Prerequisites</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCourses.map((course) => (
                  <tr key={course.id} className="hover:bg-gray-50">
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

                    <td className="px-5 py-4 text-gray-700">
                      {course.subjectType ?? 'Lecture'}
                    </td>

                    <td className="px-5 py-4 text-gray-700">
                      {Math.round(course.units * 1.67)} hrs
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
      </div>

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
                onClick={() => setShowForm(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close form"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <p className="text-xs text-gray-500">Assigned Department</p>
                <p className="text-sm font-semibold text-gray-900">
                  {departmentLabels[department]}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Year Level
                  <select
                    value={form.yearLevel}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        yearLevel: Number(event.target.value) as 1 | 2 | 3 | 4,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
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
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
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
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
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
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </label>

                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Units
                  <input
                    required
                    type="number"
                    min="1"
                    max="10"
                    value={form.units}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        units: Number(event.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </label>

                <label className="space-y-1 text-sm font-medium text-gray-700">
                  Subject Type
                  <select
                    value={form.subjectType}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        subjectType: event.target.value as NonNullable<ProspectusCourse['subjectType']>,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  >
                    <option value="Lecture">Lecture</option>
                    <option value="Laboratory">Laboratory</option>
                    <option value="Lecture + Laboratory">Lecture + Laboratory</option>
                  </select>
                </label>

                {form.subjectType === 'Lecture + Laboratory' && (
                  <>
                    <label className="space-y-1 text-sm font-medium text-gray-700">
                      Lecture Hours / Week
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.lectureHours}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            lectureHours: Number(event.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </label>

                    <label className="space-y-1 text-sm font-medium text-gray-700">
                      Laboratory Hours / Week
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={form.laboratoryHours}
                        onChange={(event) =>
                          setForm({
                            ...form,
                            laboratoryHours: Number(event.target.value),
                          })
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2"
                      />
                    </label>

                    <p className="sm:col-span-2 text-xs text-gray-500">
                      Total weekly hours: {Math.round(form.units * 1.67)}.
                      Lecture and laboratory hours must add up to this total.
                    </p>
                  </>
                )}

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
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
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