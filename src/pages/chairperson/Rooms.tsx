
import { useEffect, useState, type FormEvent } from 'react'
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
  seedRooms,
  type Room,
  type RoomStatus,
} from '../../data/rooms'
import { teachEntries } from '../../data/facultySchedule'
import { getCoursesByDepartment, subscribeToProspectusUpdates, type ProspectusCourse, type ProspectusDepartment } from '../../data/prospectus'

const field =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

const emptyForm = {
  name: '',
  type: 'Lecture' as Room['type'],
  capacity: '',
  building: '',
}

export default function Rooms() {
  const { user } = useAuth()

  const department = (user?.department ?? 'DIT') as Room['department']

  const [rooms, setRooms] = useState(seedRooms)
  const [prospectusCourses, setProspectusCourses] = useState<ProspectusCourse[]>(
    () => getCoursesByDepartment(department as ProspectusDepartment),
  )

  useEffect(() => {
    const refresh = () => setProspectusCourses(
      getCoursesByDepartment(department as ProspectusDepartment),
    )
    const unsubscribe = subscribeToProspectusUpdates(refresh)
    return unsubscribe
  }, [department])

  const courseByCode = new Map(
    prospectusCourses.map((course) => [course.courseCode.toLowerCase(), course]),
  )
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<string[]>([])

  const ownRooms = rooms.filter(
    (r) => r.department === department,
  )

  const selected = ownRooms.find(
    (r) => r.id === selectedId,
  )

  const usage = selected
  ? teachEntries
      .filter(
        (e) =>
          e.room.toLowerCase() ===
          selected.name.toLowerCase(),
      )
      .sort(
        (a, b) =>
          days.indexOf(a.day) - days.indexOf(b.day) ||
          a.start.localeCompare(b.start),
      )
      .map((entry) => ({
        ...entry,
        title: courseByCode.get(entry.code.toLowerCase())?.courseTitle ?? entry.code,
    courseId: courseByCode.get(entry.code.toLowerCase())?.id,
      }))
  : []

  const addRoom = (event: FormEvent) => {
    event.preventDefault()

    const n = Number(form.capacity)

    const nextErrors = [
      !form.name.trim() ? 'Room name is required.' : '',
      !form.building.trim() ? 'Building is required.' : '',
      !form.capacity.trim()
        ? 'Capacity is required.'
        : !Number.isInteger(n) || n <= 0
          ? 'Capacity must be a positive whole number.'
          : '',
    ].filter(Boolean)

    if (nextErrors.length) {
      setErrors(nextErrors)
      return
    }

    setRooms((prev) => [
      ...prev,
      {
        id: `room-${Date.now()}`,
        name: form.name.trim(),
        type: form.type,
        capacity: n,
        building: form.building.trim(),
        status: 'Available',
        department,
      },
    ])

    setForm(emptyForm)
    setErrors([])
    setModal(false)
  }

  const toggleStatus = (room: Room) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === room.id
          ? {
              ...r,
              status:
                r.status === 'Available'
                  ? 'Under maintenance' as RoomStatus
                  : 'Available' as RoomStatus,
            }
          : r,
      ),
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="CHAIRPERSON WORKSPACE"
        title="Rooms"
        subtitle="View department learning spaces, room availability and weekly usage."
        actions={
          <button
            className={buttonPrimary}
            onClick={() => {
              setErrors([])
              setModal(true)
            }}
          >
            + Add Room
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ownRooms.map((room) => (
          <button
            key={room.id}
            type="button"
            onClick={() => setSelectedId(room.id)}
            className={`rounded-2xl border bg-white p-5 text-left transition hover:border-blue-400 hover:shadow-sm ${
              selectedId === room.id
                ? 'border-blue-700 ring-2 ring-blue-100'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-blue-950">
                  {room.name}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {room.type} · {room.building}
                </p>
              </div>

              <Pill
                tone={
                  room.status === 'Available'
                    ? 'green'
                    : 'amber'
                }
              >
                {room.status}
              </Pill>
            </div>

            <p className="mt-5 text-sm text-slate-600">
              Capacity{' '}
              <strong className="text-blue-950">
                {room.capacity} students
              </strong>
            </p>

            <span className="mt-4 inline-block text-xs font-bold text-blue-900">
              View weekly usage ›
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-blue-950">
                {selected.name} · Weekly usage
              </h2>

              <p className="text-xs text-slate-500">
                {selected.type} · Capacity {selected.capacity} ·{' '}
                {selected.building}
              </p>
            </div>

            <button
              onClick={() => toggleStatus(selected)}
              className={buttonOutline}
            >
              {selected.status === 'Available'
                ? 'Mark under maintenance'
                : 'Mark available'}
            </button>
          </div>

          {selected.status === 'Under maintenance' && (
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
              This room cannot be scheduled
            </p>
          )}

          {usage.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    {['Day', 'Time', 'Subject', 'Section'].map(
                      (x) => (
                        <th key={x} className="px-3 py-3">
                          {x}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {usage.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-3 py-3 font-semibold">
                        {entry.day}
                      </td>

                      <td className="px-3 py-3">
                        {entry.start}–{entry.end}
                      </td>

                      <td className="px-3 py-3">
                        {entry.code} · {entry.title}
                      </td>

                      <td className="px-3 py-3">
                        {entry.block}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                title="No classes in this room"
                text="There are no weekly schedule entries assigned to this room."
              />
            </div>
          )}
        </Card>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form
            onSubmit={addRoom}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex justify-between">
              <div>
                <h2 className="text-xl font-bold text-blue-950">
                  Add Room
                </h2>

                <p className="text-sm text-slate-500">
                  Add a room to {department}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModal(false)}
                className="text-xl text-slate-500"
              >
                ×
              </button>
            </div>

            <label className="block space-y-1 text-sm font-semibold">
              Room name

              <input
                className={field}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <label className="block space-y-1 text-sm font-semibold">
              Type

              <select
                className={field}
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as Room['type'],
                  })
                }
              >
                <option>Lecture</option>
                <option>Laboratory</option>
              </select>
            </label>

            <label className="block space-y-1 text-sm font-semibold">
              Capacity

              <input
                type="number"
                min="1"
                step="1"
                className={field}
                value={form.capacity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    capacity: e.target.value,
                  })
                }
              />
            </label>

            <label className="block space-y-1 text-sm font-semibold">
              Building

              <input
                className={field}
                value={form.building}
                onChange={(e) =>
                  setForm({
                    ...form,
                    building: e.target.value,
                  })
                }
              />
            </label>

            {errors.map((e) => (
              <p
                key={e}
                className="text-xs font-semibold text-red-600"
              >
                {e}
              </p>
            ))}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={buttonOutline}
                onClick={() => setModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className={buttonPrimary}>
                Save Room
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
