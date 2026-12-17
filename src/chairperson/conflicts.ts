import { DAY_END, DAY_START, INSTRUCTORS, MIN_BREAK, QUALIFICATIONS, ROOMS, TRAVEL_BUFFER, dayPattern, fmtRange, fmtTime } from './data'
import type { Conflict, Day, Instructor, Section } from './types'

const WEEK: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const overlap = (a: Section, b: Section) =>
  a.days.some((d) => b.days.includes(d)) && a.start < b.end && b.start < a.end
const sharedDays = (a: Section, b: Section) => a.days.filter((d) => b.days.includes(d))
const instName = (id: string | null) => INSTRUCTORS.find((i) => i.id === id)?.name ?? 'Unassigned'
const roomName = (id: string) => ROOMS.find((r) => r.id === id)?.name ?? id
const surname = (n: string) => n.split(',')[0]
const longDay = (d: Day) => ({ Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' })[d]
const neededRoomType = (s: Section) => (s.lab ? 'Lab' : 'Lecture')

export const isQualified = (insId: string, code: string) => (QUALIFICATIONS[insId] ?? []).includes(code)

export function unitsOf(sections: Section[], baseUnits: Record<string, number>, id: string): number {
  // base units represent teaching outside this timetable (other programs); scheduled sections add to it
  return (baseUnits[id] ?? 0) + sections.filter((s) => s.instructorId === id).reduce((a, s) => a + s.units, 0)
}

export function isRoomFree(sections: Section[], roomId: string, cand: Section): boolean {
  return !sections.some((s) => s.id !== cand.id && s.roomId === roomId && overlap(s, cand))
}
export function isInstructorFree(sections: Section[], instructorId: string, cand: Section): boolean {
  return !sections.some((s) => s.id !== cand.id && s.instructorId === instructorId && overlap(s, cand))
}
export function isBlockFree(sections: Section[], cand: Section): boolean {
  return !sections.some((s) => s.id !== cand.id && s.block === cand.block && overlap(s, cand))
}

/** Suitable room for a section at its current time (type + capacity + free). */
export function pickRoom(sections: Section[], s: Section): string | undefined {
  return ROOMS.find((r) => r.id !== s.roomId && r.type === neededRoomType(s) && r.capacity >= s.students && isRoomFree(sections, r.id, { ...s, roomId: r.id }))?.id
}

/** Qualified instructor with spare units who is free at the section's time. */
export function pickInstructor(sections: Section[], baseUnits: Record<string, number>, s: Section, exclude?: string): Instructor | undefined {
  return INSTRUCTORS
    .filter((i) => i.id !== exclude && i.role !== 'Chairperson')
    .filter((i) => i.dept === s.dept || i.dept === 'ALL')
    .filter((i) => isQualified(i.id, s.code))
    .filter((i) => unitsOf(sections, baseUnits, i.id) + s.units <= i.maxUnits)
    .filter((i) => isInstructorFree(sections, i.id, s))
    .sort((a, b) => unitsOf(sections, baseUnits, a.id) / a.maxUnits - unitsOf(sections, baseUnits, b.id) / b.maxUnits)[0]
}

/** Earliest start (on a 30-min grid, >= from) where room, instructor and block are all free. */
export function findSlot(sections: Section[], s: Section, from: number): number | null {
  const len = s.end - s.start
  for (let t = Math.ceil(from / 30) * 30; t + len <= DAY_END; t += 30) {
    if (t < DAY_START) continue
    const cand = { ...s, start: t, end: t + len }
    if (!isRoomFree(sections, s.roomId, cand)) continue
    if (s.instructorId && !isInstructorFree(sections, s.instructorId, cand)) continue
    if (!isBlockFree(sections, cand)) continue
    // do not create a new back-to-back with the same block
    const near = sections.some(
      (x) => x.id !== s.id && x.block === s.block && x.days.some((d) => s.days.includes(d)) &&
        ((cand.start >= x.end && cand.start - x.end < MIN_BREAK) || (x.start >= cand.end && x.start - cand.end < MIN_BREAK)),
    )
    if (near) continue
    return t
  }
  return null
}

export function detectConflicts(sections: Section[], baseUnits: Record<string, number>): Conflict[] {
  const out: Conflict[] = []
  const push = (c: Conflict) => { if (!out.some((o) => o.id === c.id)) out.push(c) }

  // --- HARD conflicts (SRS FR-23, FR-24, FR-25 · VR-03, VR-04, VR-05) ---------------------------
  for (let i = 0; i < sections.length; i++)
    for (let j = i + 1; j < sections.length; j++) {
      const a = sections[i], b = sections[j]
      if (!overlap(a, b)) continue
      const when = `${sharedDays(a, b)[0]} at ${fmtRange(Math.max(a.start, b.start), Math.min(a.end, b.end))}`

      if (a.roomId === b.roomId) {
        const alt = pickRoom(sections, b)
        out.push({
          id: `room:${a.id}:${b.id}`, kind: 'room', severity: 'critical', hard: true, label: 'CRITICAL · ROOM DOUBLE-BOOKING',
          title: `Room ${roomName(a.roomId)} assigned to two classes on ${when}`,
          detail: `${a.code} (${a.block} · ${instName(a.instructorId)}) overlaps with ${b.code} (${b.block} · ${instName(b.instructorId)}).`,
          fix: alt ? `Move ${b.code} (${b.block}) to Room ${roomName(alt)} (Available, ${ROOMS.find((r) => r.id === alt)?.capacity} seats).` : `No free room found — change the time slot of ${b.code}.`,
          sectionIds: [b.id, a.id],
        })
      }
      if (a.instructorId && a.instructorId === b.instructorId) {
        const alt = pickInstructor(sections, baseUnits, b, a.instructorId)
        push({
          id: `instructor:${a.id}:${b.id}`, kind: 'instructor', severity: 'critical', hard: true, label: 'CRITICAL · INSTRUCTOR DOUBLE-BOOKING',
          title: `${instName(a.instructorId)} is assigned to two classes on ${when}`,
          detail: `${a.code} (${a.block}) overlaps with ${b.code} (${b.block}).`,
          fix: alt ? `Reassign ${b.code} (${b.block}) to ${alt.name} (qualified and free).` : `Move ${b.code} (${b.block}) to another time slot.`,
          sectionIds: [b.id, a.id], instructorId: a.instructorId,
        })
      }
      if (a.block === b.block) {
        const slot = findSlot(sections, b, DAY_START)
        push({
          id: `section:${a.id}:${b.id}`, kind: 'section', severity: 'critical', hard: true, label: 'CRITICAL · SECTION OVERLAP',
          title: `${a.block} has two classes at the same time on ${when}`,
          detail: `${a.code} overlaps with ${b.code} for the same section.`,
          fix: slot != null ? `Move ${b.code} to ${fmtRange(slot, slot + (b.end - b.start))}.` : `No free slot — move ${b.code} to another day.`,
          sectionIds: [b.id, a.id],
        })
      }
    }

  // --- Rule violations (warnings) --------------------------------------------------------------
  // Faculty load cap (SRS VR-08). Blocks FTL submission, not schedule publication.
  for (const ins of INSTRUCTORS) {
    const total = unitsOf(sections, baseUnits, ins.id)
    if (total > ins.maxUnits) {
      const mine = sections.filter((s) => s.instructorId === ins.id).sort((a, b) => b.start - a.start)
      const excess = mine[0]
      const target = excess && pickInstructor(sections, baseUnits, excess, ins.id)
      out.push({
        id: `load:${ins.id}`, kind: 'load', severity: 'critical', hard: false, label: 'CRITICAL · FACULTY LOAD CAP EXCEEDED',
        title: `Prof. ${surname(ins.name)} exceeds ${ins.maxUnits}-unit regular load limit (${total} / ${ins.maxUnits} units)`,
        detail: excess ? `${dayPattern(excess.days)} ${fmtRange(excess.start, excess.end)} ${excess.code} (${excess.title} · ${excess.units} units) pushes total load ${total - ins.maxUnits} units above the cap.` : 'Reduce assigned units.',
        fix: target ? `Reassign ${excess.code} to ${target.name} (currently ${unitsOf(sections, baseUnits, target.id)} / ${target.maxUnits} units).` : 'No qualified instructor with spare units found.',
        sectionIds: excess ? [excess.id] : [], instructorId: ins.id,
      })
    }
  }

  // Mandatory 1-hour break within a block
  for (const block of [...new Set(sections.map((s) => s.block))]) {
    const bs = sections.filter((s) => s.block === block)
    for (const d of WEEK) {
      const day = bs.filter((s) => s.days.includes(d)).sort((a, b) => a.start - b.start)
      for (let k = 0; k < day.length - 1; k++) {
        const a = day[k], b = day[k + 1], gap = b.start - a.end
        if (gap >= 0 && gap < MIN_BREAK) {
          const slot = findSlot(sections, b, a.end + MIN_BREAK)
          push({
            id: `break:${a.id}:${b.id}`, kind: 'break', severity: 'warning', hard: false, label: 'WARNING · 1-HOUR MANDATORY BREAK',
            title: `${block} has back-to-back classes without a 1-hour break on ${longDay(d)}`,
            detail: `${a.code} ends at ${fmtTime(a.end)} in ${roomName(a.roomId)} and ${b.code} starts at ${fmtTime(b.start)} in ${roomName(b.roomId)}.`,
            fix: slot != null ? `Shift ${b.code} (${block}) to ${fmtRange(slot, slot + (b.end - b.start))}.` : `No free slot — move ${b.code} to another day.`,
            sectionIds: [b.id, a.id],
          })
          break
        }
      }
    }
  }

  // Instructor travel buffer
  for (const ins of INSTRUCTORS) {
    const mine = sections.filter((s) => s.instructorId === ins.id)
    for (const d of WEEK) {
      const day = mine.filter((s) => s.days.includes(d)).sort((a, b) => a.start - b.start)
      for (let k = 0; k < day.length - 1; k++) {
        const a = day[k], b = day[k + 1], gap = b.start - a.end
        if (gap >= 0 && gap < TRAVEL_BUFFER && a.roomId !== b.roomId && a.block !== b.block) {
          const slot = findSlot(sections, b, a.end + TRAVEL_BUFFER)
          push({
            id: `travel:${a.id}:${b.id}`, kind: 'travel', severity: 'warning', hard: false, label: 'WARNING · INSTRUCTOR TRAVEL BUFFER',
            title: `${ins.name.replace(/^(\w+), (\w+).*/, 'Dr. $2 $1')} has ${gap}-minute gap between ${roomName(a.roomId)} and ${roomName(b.roomId)}`,
            detail: `${longDay(d)} ${fmtRange(a.start, a.end)} ends in ${roomName(a.roomId)}; ${fmtTime(b.start)} starts immediately in ${roomName(b.roomId)}.`,
            fix: slot != null ? `Move ${b.code} session to ${fmtRange(slot, slot + (b.end - b.start))}.` : `Move ${b.code} to another day.`,
            sectionIds: [b.id, a.id], instructorId: ins.id,
          })
          break
        }
      }
    }
  }
  // hard conflicts first, then warnings
  return out.sort((x, y) => Number(y.hard) - Number(x.hard))
}

/** Apply a conflict's recommended fix; returns new sections or null if no fix exists. */
export function resolveConflict(sections: Section[], baseUnits: Record<string, number>, c: Conflict): Section[] | null {
  const target = sections.find((s) => s.id === c.sectionIds[0])
  if (!target) return null
  const replace = (patch: Partial<Section>) => sections.map((s) => (s.id === target.id ? { ...s, ...patch } : s))

  if (c.kind === 'room') {
    const r = pickRoom(sections, target)
    return r ? replace({ roomId: r }) : null
  }
  if (c.kind === 'load') {
    const ins = pickInstructor(sections, baseUnits, target, c.instructorId)
    return ins ? replace({ instructorId: ins.id }) : null
  }
  if (c.kind === 'instructor') {
    const ins = pickInstructor(sections, baseUnits, target, c.instructorId)
    if (ins) return replace({ instructorId: ins.id })
  }
  const prev = sections.find((s) => s.id === c.sectionIds[1])
  const from = c.kind === 'section' || c.kind === 'instructor' ? DAY_START : (prev?.end ?? DAY_START) + (c.kind === 'break' ? MIN_BREAK : TRAVEL_BUFFER)
  const t = findSlot(sections, target, from)
  return t == null ? null : replace({ start: t, end: t + (target.end - target.start) })
}