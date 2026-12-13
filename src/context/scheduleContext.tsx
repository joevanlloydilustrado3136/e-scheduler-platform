
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import type { Department } from '../data/facultyDirectory'
import type { ProspectusSemester } from '../data/prospectus'

import {
  generateSchedule,
  sectionById,
  seedSchedule,
  type SchedEntry,
} from '../data/schedule'

import { seedSections } from '../data/sections'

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

  changes: (
    department: Department,
    semester?: ProspectusSemester,
  ) => number

  update: (id: string, patch: EntryPatch) => void
  updateMany: (ids: string[], patch: EntryPatch) => void

  generate: (
    department: Department,
    semester?: ProspectusSemester,
  ) => {
    placed: number
    unplaced: string[]
  }

  publish: (
    department: Department,
    semester?: ProspectusSemester,
  ) => void

  discard: (
    department: Department,
    semester?: ProspectusSemester,
  ) => void
}

const ScheduleContext = createContext<ScheduleCtx | null>(null)

const departmentOf = (entry: SchedEntry) =>
  sectionById(entry.sectionId)?.department

const selectedSemester = (
  semester?: ProspectusSemester,
): ProspectusSemester => semester ?? '1st Semester'

function isInScope(
  entry: SchedEntry,
  department: Department,
  semester?: ProspectusSemester,
) {
  return (
    departmentOf(entry) === department &&
    entry.semester === selectedSemester(semester)
  )
}

function countChanges(
  draft: SchedEntry[],
  published: SchedEntry[],
  department: Department,
  semester?: ProspectusSemester,
) {
  const publishedEntries = published.filter((entry) =>
    isInScope(entry, department, semester),
  )

  const draftEntries = draft.filter((entry) =>
    isInScope(entry, department, semester),
  )

  const publishedById = new Map(
    publishedEntries.map((entry) => [entry.id, entry]),
  )

  const changedOrAdded = draftEntries.filter((entry) => {
    const original = publishedById.get(entry.id)

    return (
      !original ||
      JSON.stringify(original) !== JSON.stringify(entry)
    )
  }).length

  const draftIds = new Set(
    draftEntries.map((entry) => entry.id),
  )

  const removed = publishedEntries.filter(
    (entry) => !draftIds.has(entry.id),
  ).length

  return changedOrAdded + removed
}

export function ScheduleProvider({
  children,
}: {
  children: ReactNode
}) {
  const [draft, setDraft] = useState<SchedEntry[]>(seedSchedule)
  const [published, setPublished] = useState<SchedEntry[]>(seedSchedule)

  const [versions, setVersions] = useState<Versions>({
    DIT: { draft: 1, published: 1 },
    DABM: { draft: 1, published: 1 },
    DHM: { draft: 1, published: 1 },
  })

  const value = useMemo<ScheduleCtx>(() => {
    return {
      draft,
      published,

      version: (department) => versions[department],

      changes: (department, semester) =>
        countChanges(draft, published, department, semester),

      update: (id, patch) => {
        setDraft((previous) =>
          previous.map((entry) =>
            entry.id === id
              ? { ...entry, ...patch }
              : entry,
          ),
        )
      },

      updateMany: (ids, patch) => {
        const selectedIds = new Set(ids)

        setDraft((previous) =>
          previous.map((entry) =>
            selectedIds.has(entry.id)
              ? { ...entry, ...patch }
              : entry,
          ),
        )
      },

      generate: (department, semester) => {
        const targetSemester = selectedSemester(semester)

        const departmentSectionIds = new Set(
          seedSections
            .filter((section) => section.department === department)
            .map((section) => section.id),
        )

        // Keep every other department and semester unchanged.
        const keptEntries = draft.filter(
          (entry) =>
            !(
              departmentSectionIds.has(entry.sectionId) &&
              entry.semester === targetSemester
            ),
        )

        const result = generateSchedule(
          seedSections.filter(
            (section) => section.department === department,
          ),
          keptEntries,
          `generated-${department}-${targetSemester.replace(/\s/g, '-')}-${Date.now().toString(36)}`,
          targetSemester,
        )

        setDraft([...keptEntries, ...result.entries])

        setVersions((previous) => ({
          ...previous,
          [department]: {
            ...previous[department],
            draft: previous[department].draft + 1,
          },
        }))

        return {
          placed: result.entries.length,
          unplaced: result.unplaced,
        }
      },

      publish: (department, semester) => {
        const targetSemester = selectedSemester(semester)

        setPublished((previous) => {
          const keptEntries = previous.filter(
            (entry) => !isInScope(entry, department, targetSemester),
          )

          const entriesToPublish = draft.filter(
            (entry) => isInScope(entry, department, targetSemester),
          )

          return [...keptEntries, ...entriesToPublish]
        })

        setVersions((previous) => ({
          ...previous,
          [department]: {
            draft: previous[department].draft,
            published: previous[department].draft,
          },
        }))
      },

      discard: (department, semester) => {
        const targetSemester = selectedSemester(semester)

        setDraft((previous) => {
          const keptEntries = previous.filter(
            (entry) => !isInScope(entry, department, targetSemester),
          )

          const restoredEntries = published.filter(
            (entry) => isInScope(entry, department, targetSemester),
          )

          return [...keptEntries, ...restoredEntries]
        })

        setVersions((previous) => ({
          ...previous,
          [department]: {
            ...previous[department],
            draft: previous[department].published,
          },
        }))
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
  const context = useContext(ScheduleContext)

  if (!context) {
    throw new Error(
      'useSchedule must be used inside ScheduleProvider',
    )
  }

  return context
}
