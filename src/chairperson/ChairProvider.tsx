import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNotifications } from '../context/NotificationsContext'
import { publishSchedule } from '../data/publishedSchedule'
import {
  detectConflicts,
  isBlockFree,
  isInstructorFree,
  isQualified,
  isRoomFree,
  pickInstructor,
  resolveConflict,
  unitsOf as unitsFn,
} from './conflicts'
import { dayPattern, fmt24, fmtRange } from './data'
import { getDepartmentData } from './departments'
import { subscribeToFacultyUpdates } from '../data/facultyDirectory'
import {
  packetStatusFor,
  readStoredFtls,
  submitFtlPacket,
  subscribeToStoredFtls,
} from '../data/ftlStore'
import type { Dept } from '../dean/data'
import { subscribeToProspectusUpdates } from '../data/prospectus'
import { subscribeToRoomUpdates } from '../data/rooms'
import { subscribeToSectionUpdates } from '../data/sections'
import { ChairContext, type ChairCtx, type ExternalLink } from './useChair'
import type { AuditEntry, DraftVersion, Section, Unplaced } from './types'

const now = () =>
  new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage blocked or full.
    }
  }, [key, value])

  return [value, setValue] as const
}

export function ChairProvider({
  children,
  dept,
  chairName,
  canPublish = true,
  canEmergencyPublish = false,
  actorLabel,
  overrideReason = '',
}: {
  children: ReactNode
  dept: string
  chairName: string
  canPublish?: boolean
  canEmergencyPublish?: boolean
  actorLabel?: string
  overrideReason?: string
}) {
  // Rebuild the department data whenever faculty, sections, rooms or the
  // prospectus change, so qualifications are never stale.
  const [rev, setRev] = useState(0)

  useEffect(() => {
    const bump = () => setRev((r) => r + 1)
    const offs = [
      subscribeToFacultyUpdates(bump),
      subscribeToSectionUpdates(bump),
      subscribeToRoomUpdates(bump),
      subscribeToProspectusUpdates(bump),
    ]
    return () => offs.forEach((off) => off())
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const d = useMemo(() => getDepartmentData(dept), [dept, rev])

  // FTLs submitted to the Dean, shared with the Dean portal.
  const [storedFtls, setStoredFtls] = useState(readStoredFtls)

  useEffect(
    () => subscribeToStoredFtls(() => setStoredFtls(readStoredFtls())),
    [],
  )
  const { push } = useNotifications()

  const k = (name: string) => `escheduler:v1:chair:${dept}:${name}`

  const [sections, setSections] = usePersisted<Section[]>(
    k('sections'),
    d.sections,
  )
  const [waivers, setWaivers] = usePersisted<Record<string, string>>(
    k('waivers'),
    {},
  )
  const [published, setPublished] = usePersisted(k('published'), {
    version: 2,
    since: '6 Nov',
  })
  const [draftVersion, setDraftVersion] = usePersisted(k('draftVersion'), 3)
  const [generatedAt, setGeneratedAt] = usePersisted(k('generatedAt'), '8:42 AM')
  const [ftl, setFtl] = usePersisted<ChairCtx['ftl']>(k('ftl'), {
    status: 'not_submitted',
    version: 3,
  })
  const [unplaced, setUnplaced] = usePersisted<Unplaced[]>(k('unplaced'), [])
  const [audit, setAudit] = usePersisted<AuditEntry[]>(k('audit'), [])
  const [drafts, setDrafts] = usePersisted<DraftVersion[]>(k('drafts'), [])
  const [links, setLinks] = usePersisted<ExternalLink[]>(k('links'), [
    { id: 'l0', ...d.seedLink },
  ])
  const [updates, setUpdates] = usePersisted<ChairCtx['updates']>(k('updates'), [
    {
      id: 'u1',
      title: `${d.seedLink.dept} link sent`,
      detail: 'Published v2 shared for external coordination.',
      tag: 'Sent',
      time: '8:35 AM',
    },
  ])

  const value = useMemo<ChairCtx>(() => {
    const packet = packetStatusFor(storedFtls, d.code)

    const ftlView: ChairCtx['ftl'] = packet
      ? {
          status: packet.status,
          version: packet.version,
          submittedAt: new Date(packet.submittedAt).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
          }),
          remarks: packet.remarks,
          total: packet.total,
          approved: packet.approved,
          declined: packet.declined,
        }
      : ftl

    const ACTOR = actorLabel ?? `${chairName} (Chairperson)`
    const isDeanPublishing = ACTOR.toLowerCase().includes('dean')
    const deanReason = overrideReason.trim()

    const insName = (id: string | null) =>
      d.instructors.find((i) => i.id === id)?.name ?? 'Unassigned'

    const roomName = (id: string) =>
      d.rooms.find((r) => r.id === id)?.name ?? id

    const describe = (s: Section) =>
      `${s.code} ${s.block} · ${fmtRange(s.start, s.end)} · ${roomName(s.roomId)} · ${insName(s.instructorId)}`

    const unitsOf = (id: string) =>
      unitsFn(sections, d.baseUnits, id)

    const conflicts = detectConflicts(sections, d)
    const hardConflicts = conflicts.filter((c) => c.hard)

    // Every class in the timetable needs an instructor before it can be published.
    const unassignedSections = sections.filter((s) => !s.instructorId)

    const unassignedMessage = (action: string) =>
      `Cannot ${action}: ${unassignedSections.length} class${unassignedSections.length > 1 ? 'es have' : ' has'} no instructor assigned (${unassignedSections
        .slice(0, 3)
        .map((s) => `${s.code} ${s.block}`)
        .join(', ')}${unassignedSections.length > 3 ? ', …' : ''}). Assign an instructor to every class first.`

    const overloadAlerts = d.instructors.filter(
      (i) => unitsOf(i.id) > i.maxUnits && !waivers[i.id],
    )

    const log = (title: string, detail: string, tag: string) =>
      setUpdates((u) =>
        [
          {
            id: `u${Date.now()}${u.length}`,
            title,
            detail,
            tag,
            time: now(),
          },
          ...u,
        ].slice(0, 20),
      )

    const record = (
      action: string,
      oldValue: string,
      newValue: string,
    ) =>
      setAudit((a) =>
        [
          {
            id: `a${Date.now()}${a.length}`,
            actor: ACTOR,
            time: now(),
            action,
            oldValue,
            newValue,
          },
          ...a,
        ].slice(0, 50),
      )

    // ---------- Saved drafts ----------
    const MAX_DRAFTS = 30

    const makeDraft = (name: string, auto: boolean): DraftVersion => ({
      id: `d${Date.now()}${Math.floor(Math.random() * 1000)}`,
      name,
      savedAt: new Date().toISOString(),
      draftVersion,
      auto,
      sections: JSON.parse(JSON.stringify(sections)) as Section[],
      conflicts: conflicts.length,
      unassigned: unassignedSections.length,
    })

    // True when the working timetable is identical to the newest saved draft.
    const sameAsLatestDraft = () =>
      drafts.length > 0 &&
      JSON.stringify(drafts[0].sections) === JSON.stringify(sections)

    // Auto-save the working timetable before something overwrites it.
    const autoSaveDraft = (name: string) => {
      if (sameAsLatestDraft()) return
      setDrafts((list) => [makeDraft(name, true), ...list].slice(0, MAX_DRAFTS))
    }

    const apply = (
      next: Section[],
      title: string,
      detail: string,
      tag: string,
      action: string,
      oldValue: string,
      newValue: string,
    ) => {
      setSections(next)
      setGeneratedAt(now())
      log(title, detail, tag)
      record(
        action,
        oldValue,
        isDeanPublishing && deanReason
          ? `${newValue} · Reason: ${deanReason}`
          : newValue,
      )

      if (isDeanPublishing) {
        push({
          role: 'chairperson',
          department: d.code,
          kind: 'DEAN SCHEDULE OVERRIDE',
          tone: 'amber',
          title: `The Dean directly modified the ${d.code} schedule`,
          detail: `${ACTOR} modified a schedule entry. Previous: ${oldValue}. Updated: ${newValue}. Reason provided by Dean: "${deanReason || 'No reason provided'}".`,
          link: {
            label: 'Review schedule and audit history →',
            to: '/chairperson/scheduling',
          },
        })
      }
    }

    const validate = (
      cand: Section,
      all: Section[],
    ): string | null => {
      const room = d.rooms.find((r) => r.id === cand.roomId)

      if (!room) return 'Select a valid room.'
      if (cand.start >= cand.end)
        return 'Start time must be earlier than end time.'

      if (
        cand.instructorId &&
        !isQualified(d, cand.instructorId, cand.code)
      ) {
        return `${insName(cand.instructorId)} has no recorded qualification for ${cand.code}.`
      }

      if (cand.lab && room.type !== 'Lab')
        return `${cand.code} is a laboratory class and needs a Lab room, not ${room.name}.`

      if (cand.students > room.capacity)
        return `${room.name} seats ${room.capacity}; ${cand.block} has ${cand.students} students.`

      if (!isRoomFree(all, cand.roomId, cand))
        return `Room ${room.name} is already booked at ${fmtRange(cand.start, cand.end)}.`

      if (
        cand.instructorId &&
        !isInstructorFree(all, cand.instructorId, cand)
      ) {
        return `${insName(cand.instructorId)} already teaches at that time.`
      }

      if (!isBlockFree(all, cand))
        return `${cand.block} already has a class at that time.`

      return null
    }

    const build = (start: Section[]) => {
      let cur = start
      const failed: Unplaced[] = []

      for (const s of start.filter((x) => !x.instructorId)) {
        const pick = pickInstructor(cur, d, s)

        if (pick) {
          cur = cur.map((x) =>
            x.id === s.id ? { ...x, instructorId: pick.id } : x,
          )
        } else {
          failed.push({
            id: s.id,
            code: s.code,
            block: s.block,
            reason:
              'No qualified instructor with spare load units is free at this time.',
          })
        }
      }

      const tried = new Set<string>()

      for (let i = 0; i < 40; i++) {
        const c = detectConflicts(cur, d).find(
          (x) => !tried.has(x.id),
        )

        if (!c) break

        const next = resolveConflict(cur, d, c)

        if (next) {
          cur = next
        } else {
          tried.add(c.id)
          const s = cur.find((x) => x.id === c.sectionIds[0])

          if (s && !failed.some((f) => f.id === s.id)) {
            failed.push({
              id: s.id,
              code: s.code,
              block: s.block,
              reason: `${c.title.split(' on ')[0]} — no valid replacement slot, room or instructor.`,
            })
          }
        }
      }

      return { cur, failed }
    }

    return {
      dept: d.code,
      deptName: d.name,
      chairName,
      canPublish,
      canEmergencyPublish,
      actorLabel: ACTOR,
      overrideReason: deanReason,
      defaultBlock: d.defaultBlock,
      rooms: d.rooms,
      baseUnits: d.baseUnits,
      partners: d.partners,
      isQualified: (insId, code) => isQualified(d, insId, code),
      sections,
      instructors: d.instructors,
      conflicts,
      hardConflicts,
      unassignedSections,
      drafts,
      unplaced,
      audit,
      unitsOf,
      overloadAlerts,
      waivers,
      published,
      draftVersion,
      generatedAt,
      ftl: ftlView,
      ftlItems: packet?.items ?? [],
      links,
      updates,

      saveAssignment: (id, patch) => {
        const cur = sections.find((s) => s.id === id)

        if (!cur)
          return {
            ok: false,
            message: 'Select a class in the timetable first.',
          }

        const cand = { ...cur, ...patch }
        const err = validate(cand, sections)

        if (err) return { ok: false, message: err }

        apply(
          sections.map((s) => (s.id === id ? cand : s)),
          `${cand.code} assignment saved`,
          `${cand.block} · ${fmtRange(cand.start, cand.end)} · ${roomName(cand.roomId)}`,
          'Saved',
          `Edit schedule entry ${cand.code} ${cand.block}`,
          describe(cur),
          describe(cand),
        )

        return {
          ok: true,
          message: `${cand.code} saved to draft v${draftVersion}.`,
        }
      },

      assignInstructor: (sectionId, insId) => {
        const cur = sections.find((s) => s.id === sectionId)

        if (!cur) return { ok: false, message: 'Section not found.' }

        if (insId && !isQualified(d, insId, cur.code)) {
          return {
            ok: false,
            message: `${insName(insId)} has no recorded qualification for ${cur.code}.`,
          }
        }

        if (
          insId &&
          !isInstructorFree(sections, insId, {
            ...cur,
            instructorId: insId,
          })
        ) {
          return {
            ok: false,
            message: `${insName(insId)} has a time conflict with ${cur.code} (${fmtRange(cur.start, cur.end)}).`,
          }
        }

        apply(
          sections.map((s) =>
            s.id === sectionId ? { ...s, instructorId: insId } : s,
          ),
          `${cur.code} ${cur.block} reassigned`,
          insName(insId),
          'Assigned',
          `Assign instructor ${cur.code} ${cur.block}`,
          insName(cur.instructorId),
          insName(insId),
        )

        return { ok: true }
      },

      resolve: (cid) => {
        const c = conflicts.find((x) => x.id === cid)

        if (!c) return { ok: false, message: 'Conflict no longer exists.' }

        const next = resolveConflict(sections, d, c)

        if (!next) {
          return {
            ok: false,
            message:
              'No automatic fix is available. Adjust the assignment manually in the Timetable tab.',
          }
        }

        const t = sections.find((s) => s.id === c.sectionIds[0])!
        const n = next.find((s) => s.id === t.id)!

        apply(
          next,
          c.title.split(' (')[0],
          c.fix,
          'Resolved',
          `Resolve conflict: ${c.label.split(' · ')[1].toLowerCase()}`,
          describe(t),
          describe(n),
        )

        return { ok: true, message: c.fix }
      },

      resolveAll: () => {
        const { cur, failed } = build(sections)
        const before = conflicts.length
        const left = detectConflicts(cur, d).length

        if (cur !== sections) {
          apply(
            cur,
            `${before - left} conflict(s) auto-resolved`,
            left
              ? `${left} still need manual review.`
              : 'No active conflicts.',
            'Resolved',
            'Auto-resolve all conflicts',
            `${before} active conflicts`,
            `${left} active conflicts`,
          )
        }

        setUnplaced(failed)

        return {
          ok: left === 0,
          message: left
            ? `${before - left} resolved, ${left} need manual review.`
            : `${before - left} resolved. No active conflicts.`,
        }
      },

      generate: () => {
        const { cur, failed } = build(sections)
        const left = detectConflicts(cur, d).length

        autoSaveDraft(`Auto-saved before generating draft v${draftVersion}`)

        setSections(cur)
        setGeneratedAt(now())
        setUnplaced(failed)

        record(
          `Generate candidate schedule (draft v${draftVersion})`,
          `${conflicts.length} active conflicts`,
          `${left} active conflicts, ${failed.length} unplaced`,
        )

        log(
          `Draft v${draftVersion} regenerated`,
          failed.length
            ? `${failed.length} class(es) could not be placed.`
            : `${cur.length} of ${cur.length} sections scheduled`,
          failed.length || left ? 'Review' : 'Ready',
        )

        return {
          ok: failed.length === 0 && left === 0,
          message: failed.length
            ? `Draft generated, but ${failed.length} class(es) could not be placed — see "Unplaced classes".`
            : left
              ? `Draft generated with ${left} rule warning(s) left to review.`
              : 'Draft generated with no conflicts.',
        }
      },

      saveDraft: (name?: string) => {
        if (sameAsLatestDraft() && !drafts[0].auto) {
          return {
            ok: false,
            message: `This timetable is already saved as "${drafts[0].name}".`,
          }
        }

        const label =
          name?.trim() ||
          `Draft v${draftVersion} · ${new Date().toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          })}`

        setDrafts((list) => [makeDraft(label, false), ...list].slice(0, MAX_DRAFTS))

        record(`Save draft "${label}"`, '—', `${sections.length} classes saved`)

        return { ok: true, message: `Draft saved as "${label}".` }
      },

      restoreDraft: (id: string) => {
        const target = drafts.find((x) => x.id === id)

        if (!target) {
          return { ok: false, message: 'That draft no longer exists.' }
        }

        // Keep the current working copy so nothing is lost by restoring.
        autoSaveDraft(`Auto-saved before restoring "${target.name}"`)

        setSections(JSON.parse(JSON.stringify(target.sections)) as Section[])
        setUnplaced([])
        setGeneratedAt(now())

        record(
          `Restore draft "${target.name}"`,
          `${sections.length} classes`,
          `${target.sections.length} classes restored`,
        )

        log(
          `Draft "${target.name}" restored`,
          'The timetable now matches the restored draft. Your previous working copy was auto-saved.',
          'Restored',
        )

        return {
          ok: true,
          message: `Restored "${target.name}". Your previous working copy was auto-saved.`,
        }
      },

      deleteDraft: (id: string) => {
        const target = drafts.find((x) => x.id === id)

        if (!target) {
          return { ok: false, message: 'That draft no longer exists.' }
        }

        setDrafts((list) => list.filter((x) => x.id !== id))

        record(`Delete draft "${target.name}"`, 'Saved draft', 'Deleted')

        return { ok: true, message: `Deleted "${target.name}".` }
      },

      publish: () => {
        if (!canPublish) {
          return {
            ok: false,
            message:
              'Publication is not enabled for this scheduling workspace.',
          }
        }

        if (hardConflicts.length) {
          return {
            ok: false,
            message: `Cannot publish: ${hardConflicts.length} unresolved hard conflict${hardConflicts.length > 1 ? 's' : ''} (${hardConflicts.map((c) => c.label.split(' · ')[1].toLowerCase()).join(', ')}). Resolve them in the Conflict inspector first.`,
          }
        }

        if (unassignedSections.length) {
          return {
            ok: false,
            message: unassignedMessage('publish'),
          }
        }

        const warn = conflicts.length
        const versionBeingPublished = draftVersion

        setPublished({
          version: versionBeingPublished,
          since: new Date().toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
          }),
        })
        publishSchedule(d.code, versionBeingPublished, sections, d.instructors, d.rooms)

        for (const role of ['student', 'faculty'] as const) {
          push({
            role,
            department: d.code,
            kind: 'SCHEDULE PUBLISHED',
            tone: 'green',
            title: `${d.code} schedule v${versionBeingPublished} is published`,
            detail: 'The Chairperson published the 1st Semester, AY 2026–2027 timetable.',
            link: {
              label: 'View schedule →',
              to: role === 'student' ? '/student/schedule' : '/faculty/schedule',
            },
          })
        }

        setDraftVersion(versionBeingPublished + 1)
        setFtl((f) => ({
          ...f,
          version: versionBeingPublished + 1,
        }))

        log(
          `Schedule v${versionBeingPublished} published`,
          'Students and faculty now see this schedule.',
          'Published',
        )

        record(
          `Finalize and publish schedule v${versionBeingPublished}`,
          `Published v${published.version}`,
          `Published v${versionBeingPublished}`,
        )

        if (isDeanPublishing) {
          push({
            role: 'chairperson',
            department: d.code,
            kind: 'DEAN SCHEDULE UPDATE',
            tone: 'amber',
            title: `The Dean published an updated ${d.code} timetable`,
            detail: `${ACTOR} published schedule version ${versionBeingPublished} for ${d.name}. Please review the updated weekly timetable.`,
            link: {
              label: 'Review updated timetable →',
              to: '/chairperson/scheduling',
            },
          })
        }

        return {
          ok: true,
          message: `Draft v${versionBeingPublished} is finalized and published.${warn ? ` ${warn} rule warning(s) remain for review.` : ''}`,
        }
      },

      emergencyPublish: () => {
        if (!canEmergencyPublish || !isDeanPublishing) {
          return {
            ok: false,
            message:
              'Emergency publication is available only to the Dean when the Department Chairperson is officially unavailable.',
          }
        }

        if (deanReason.length < 10) {
          return {
            ok: false,
            message:
              'Enter an emergency justification of at least 10 characters before publishing.',
          }
        }

        if (hardConflicts.length) {
          return {
            ok: false,
            message: `Cannot emergency-publish: ${hardConflicts.length} unresolved hard conflict${hardConflicts.length > 1 ? 's' : ''}. Resolve them first.`,
          }
        }

        if (unassignedSections.length) {
          return {
            ok: false,
            message: unassignedMessage('emergency-publish'),
          }
        }

        const versionBeingPublished = draftVersion
        setPublished({
          version: versionBeingPublished,
          since: new Date().toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
          }),
        })
        publishSchedule(d.code, versionBeingPublished, sections, d.instructors, d.rooms)

        for (const role of ['student', 'faculty'] as const) {
          push({
            role,
            department: d.code,
            kind: 'SCHEDULE PUBLISHED',
            tone: 'green',
            title: `${d.code} schedule v${versionBeingPublished} is published`,
            detail: 'The Chairperson published the 1st Semester, AY 2026–2027 timetable.',
            link: {
              label: 'View schedule →',
              to: role === 'student' ? '/student/schedule' : '/faculty/schedule',
            },
          })
        }
        setDraftVersion(versionBeingPublished + 1)
        setFtl((f) => ({
          ...f,
          version: versionBeingPublished + 1,
        }))

        log(
          `Emergency schedule v${versionBeingPublished} published by Dean`,
          `${d.name} timetable emergency-published. Reason: ${deanReason}`,
          'Emergency Published',
        )
        record(
          `Dean emergency-published schedule v${versionBeingPublished}`,
          `Previously published v${published.version}`,
          `Emergency published v${versionBeingPublished}. Reason: ${deanReason}`,
        )
        push({
          role: 'chairperson',
          department: d.code,
          kind: 'DEAN EMERGENCY PUBLICATION',
          tone: 'amber',
          title: `The Dean emergency-published the ${d.code} timetable`,
          detail: `${ACTOR} emergency-published schedule version ${versionBeingPublished} for ${d.name}. Reason provided by Dean: "${deanReason}". Please review the timetable and audit history.`,
          link: {
            label: 'Review schedule and audit history →',
            to: '/chairperson/scheduling',
          },
        })

        return {
          ok: true,
          message: `Schedule v${versionBeingPublished} was emergency-published. The Chairperson was notified.`,
        }
      },

      sendLink: (l) => {
        setLinks((p) => [
          { ...l, id: `l${Date.now()}`, sentAt: now() },
          ...p,
        ])

        log(
          `${l.dept} link sent`,
          `${l.version} shared for external coordination.`,
          'Sent',
        )
      },

      addWaiver: (insId, file) => {
        setWaivers((w) => ({ ...w, [insId]: file }))
        log(
          'Overload waiver recorded',
          `${insName(insId)} · ${file}`,
          'Recorded',
        )
        record(
          'Record overload waiver',
          'No waiver',
          `${insName(insId)} · ${file}`,
        )
      },

      reassignExcess: (insId) => {
        const ex = sections
          .filter((s) => s.instructorId === insId)
          .sort((a, b) => b.start - a.start)[0]

        if (!ex) {
          return {
            ok: false,
            message:
              'No scheduled subject can be moved; upload a waiver instead.',
          }
        }

        const to = pickInstructor(sections, d, ex, insId)

        if (!to) {
          return {
            ok: false,
            message:
              'No qualified instructor has spare units and a free slot. Upload a waiver or adjust manually.',
          }
        }

        apply(
          sections.map((s) =>
            s.id === ex.id ? { ...s, instructorId: to.id } : s,
          ),
          `${ex.code} reassigned`,
          `${insName(insId)} → ${to.name}`,
          'Assigned',
          `Reassign excess subject ${ex.code} ${ex.block}`,
          insName(insId),
          to.name,
        )

        return {
          ok: true,
          message: `${ex.code} (${ex.block}) reassigned to ${to.name}.`,
        }
      },

      submitPacket: () => {
        if (packet?.status === 'pending_dean') {
          return {
            ok: false,
            message: 'An FTL packet is already pending Dean review.',
          }
        }

        if (packet?.status === 'approved') {
          return {
            ok: false,
            message: `FTL packet v${packet.version} was already approved by the Dean.`,
          }
        }

        if (overloadAlerts.length) {
          return {
            ok: false,
            message: `Fix ${overloadAlerts.length} overload alert${overloadAlerts.length > 1 ? 's' : ''} (or upload a waiver) before submitting.`,
          }
        }

        if (sections.some((s) => !s.instructorId)) {
          return {
            ok: false,
            message:
              'Every section needs an instructor before FTL submission.',
          }
        }

        if (hardConflicts.length) {
          return {
            ok: false,
            message: `Resolve ${hardConflicts.length} hard conflict${hardConflicts.length > 1 ? 's' : ''} before submitting the FTL packet.`,
          }
        }

        const items = d.instructors
          .map((ins) => ({
            faculty: ins.name,
            subjects: sections
              .filter((s) => s.instructorId === ins.id)
              .map((s) => ({
                code: s.code,
                title: s.title,
                section: s.block,
                schedule: `${dayPattern(s.days)} ${fmt24(s.start)}–${fmt24(s.end)}`,
                units: s.units,
              })),
            conflicts: hardConflicts
              .filter((c) => c.instructorId === ins.id)
              .map((c) => c.title),
          }))
          .filter((item) => item.subjects.length > 0)

        if (!items.length) {
          return {
            ok: false,
            message: 'No instructor has an assigned class yet. Assign instructors first.',
          }
        }

        submitFtlPacket({
          deptCode: d.code,
          dept: d.name as Dept,
          chair: chairName,
          version: draftVersion,
          items,
        })

        setFtl({
          status: 'pending_dean',
          version: draftVersion,
          submittedAt: now(),
        })

        push({
          role: 'dean',
          kind: 'FTL',
          tone: 'amber',
          title: `FTL submitted by the ${d.code} Chairperson`,
          detail: `Faculty teaching load v${draftVersion} · ${items.length} faculty · ${items.reduce((a, i) => a + i.subjects.reduce((x, sub) => x + sub.units, 0), 0)} units.`,
          link: { label: 'Review →', to: '/dean/pending-approvals' },
        })

        log(
          `FTL v${draftVersion} submitted to the Dean`,
          `${items.length} FTLs compiled into 1 packet.`,
          'Submitted',
        )

        return {
          ok: true,
          message: `${items.length} FTLs compiled and submitted to the Dean as 1 packet.`,
        }
      },
    }
  }, [
    d,
    chairName,
    canPublish,
    canEmergencyPublish,
    actorLabel,
    overrideReason,
    sections,
    waivers,
    published,
    draftVersion,
    generatedAt,
    ftl,
    links,
    updates,
    unplaced,
    audit,
    drafts,
    storedFtls,
    push,
    setAudit,
    setDrafts,
    setDraftVersion,
    setFtl,
    setGeneratedAt,
    setLinks,
    setPublished,
    setSections,
    setUnplaced,
    setUpdates,
    setWaivers,
  ])

  return (
    <ChairContext.Provider value={value}>
      {children}
    </ChairContext.Provider>
  )
}