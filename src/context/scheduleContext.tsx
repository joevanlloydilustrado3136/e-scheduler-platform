import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import type { Department } from '../data/facultyDirectory'

import {
  generateSchedule,
  sectionById,
  seedSchedule,
  type SchedEntry,
} from '../data/schedule'

import { getSections } from '../data/sections'

type EntryPatch = Partial<
  Pick<
    SchedEntry,
    'facultyId' | 'roomId' | 'day' | 'start' | 'end'
  >
>

type Versions = Record<
  Department,
  {
    draft: number
    published: number
  }
>

interface ScheduleCtx {
  draft: SchedEntry[]
  published: SchedEntry[]

  version: (department: Department) => {
    draft: number
    published: number
  }

  changes: (department: Department) => number

  update: (id: string, patch: EntryPatch) => void

  updateMany: (ids: string[], patch: EntryPatch) => void

  generate: (department: Department) => {
    placed: number
    unplaced: string[]
  }

  publish: (department: Department) => void

  discard: (department: Department) => void
}

const ScheduleContext = createContext<ScheduleCtx | null>(null)

const departmentOf = (entry: SchedEntry) =>
  sectionById(entry.sectionId)?.department

// ---------------- INITIAL PUBLISHED SCHEDULE ----------------

const dropped = new Set<string>()

for (const [department, n] of [
  ['DIT', 3],
  ['DABM', 2],
  ['DHM', 2],
] as [Department, number][]) {
  seedSchedule
    .filter((entry) => departmentOf(entry) === department)
    .slice(-n)
    .forEach((entry) => dropped.add(entry.id))
}

const initialPublished = seedSchedule.filter(
  (entry) => !dropped.has(entry.id),
)

// ---------------- CHANGE TRACKING ----------------

function countChanges(
  draft: SchedEntry[],
  published: SchedEntry[],
  department: Department,
) {
  const pub = new Map(
    published
      .filter((entry) => departmentOf(entry) === department)
      .map((entry) => [entry.id, entry]),
  )

  const mine = draft.filter(
    (entry) => departmentOf(entry) === department,
  )

  const changed = mine.filter((entry) => {
    const publishedEntry = pub.get(entry.id)

    return (
      !publishedEntry ||
      JSON.stringify(publishedEntry) !== JSON.stringify(entry)
    )
  }).length

  const mineIds = new Set(
    mine.map((entry) => entry.id),
  )

  const removed = [...pub.keys()].filter(
    (id) => !mineIds.has(id),
  ).length

  return changed + removed
}

// ---------------- SCHEDULE PROVIDER ----------------

export function ScheduleProvider({
  children,
}: {
  children: ReactNode
}) {
  const [draft, setDraft] = useState<SchedEntry[]>(seedSchedule)

  const [published, setPublished] = useState<SchedEntry[]>(
    initialPublished,
  )

  const [versions, setVersions] = useState<Versions>({
    DIT: { draft: 3, published: 2 },
    DABM: { draft: 3, published: 2 },
    DHM: { draft: 3, published: 2 },
  })

  const value = useMemo<ScheduleCtx>(() => {
    const sectionIds = (department: Department) =>
      new Set(
        getSections()
          .filter((section) => section.department === department && section.status === 'Active')
          .map((section) => section.id),
      )

    return {
      draft,
      published,

      version: (department) => versions[department],

      changes: (department) =>
        countChanges(draft, published, department),

      update: (id, patch) =>
        setDraft((prev) =>
          prev.map((entry) =>
            entry.id === id
              ? { ...entry, ...patch }
              : entry,
          ),
        ),

      updateMany: (ids, patch) => {
        const selectedIds = new Set(ids)

        setDraft((prev) =>
          prev.map((entry) =>
            selectedIds.has(entry.id)
              ? { ...entry, ...patch }
              : entry,
          ),
        )
      },

      generate: (department) => {
        const ids = sectionIds(department)

        const kept = draft.filter(
          (entry) => !ids.has(entry.sectionId),
        )

        const result = generateSchedule(
          getSections().filter(
            (section) => section.department === department && section.status === 'Active',
          ),
          kept,
          `g${Date.now().toString(36)}`,
        )

        setDraft([...kept, ...result.entries])

        return {
          placed: result.entries.length,
          unplaced: result.unplaced,
        }
      },

      publish: (department) => {
        const ids = sectionIds(department)

        setPublished((prev) => [
          ...prev.filter(
            (entry) => !ids.has(entry.sectionId),
          ),
          ...draft.filter(
            (entry) => ids.has(entry.sectionId),
          ),
        ])

        setVersions((prev) => ({
          ...prev,
          [department]: {
            published: prev[department].draft,
            draft: prev[department].draft + 1,
          },
        }))
      },

      discard: (department) => {
        const ids = sectionIds(department)

        setDraft((prev) => [
          ...prev.filter(
            (entry) => !ids.has(entry.sectionId),
          ),
          ...published.filter(
            (entry) => ids.has(entry.sectionId),
          ),
        ])
      },
    }
  }, [draft, published, versions])

  return (
    <ScheduleContext.Provider value={value}>
      {children}
    </ScheduleContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSchedule() {
  const ctx = useContext(ScheduleContext)

  if (!ctx) {
    throw new Error(
      'useSchedule must be used inside ScheduleProvider',
    )
  }

  return ctx
}