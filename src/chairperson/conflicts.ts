import { DAY_END, DAY_START, MIN_BREAK, MWF, TRAVEL_BUFFER, TTH, dayPattern, fmtRange, fmtTime } from './data'
import type { Conflict, Day, DeptData, Instructor, Section } from './types'

const WEEK: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const overlap = (a: Section, b: Section) =>
  a.days.some((d) => b.days.includes(d)) && a.start < b.end && b.start < a.end
const sharedDays = (a: Section, b: Section) => a.days.filter((d) => b.days.includes(d))
const surname = (n: string) => n.split(',')[0]
const longDay = (d: Day) => ({ Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' })[d]
const neededRoomType = (s: Section) => (s.lab ? 'Lab' : 'Lecture')

export const isQualified = (d: DeptData, insId: string, code: string) => (d.qualifications[insId] ?? []).includes(code)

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
export function pickRoom(d: DeptData, sections: Section[], s: Section): string | undefined {
  return d.rooms.find((r) => r.id !== s.roomId && r.type === neededRoomType(s) && r.capacity >= s.students && isRoomFree(sections, r.id, { ...s, roomId: r.id }))?.id
}

/** Qualified instructor with spare units who is free at the section's time. */
export function pickInstructor(sections: Section[], d: DeptData, s: Section, exclude?: string): Instructor | undefined {
  const baseUnits = d.baseUnits
  return d.instructors
    .filter((i) => i.id !== exclude && i.role !== 'Chairperson')
    .filter((i) => isQualified(d, i.id, s.code))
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

/**
 * Other day sets with the SAME number of meetings per week, so a move never
 * changes the class's weekly hours. A one-day class moves to another weekday
 * (nearest following day first); MWF <-> TTh style swaps for 2- and 3-day classes.
 */
function altDaySets(days: Day[]): Day[][] {
  const WORK: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  const same = (a: Day[], b: Day[]) => a.join() === b.join()
  let options: Day[][] = []

  if (days.length === 1) {
    const i = WORK.indexOf(days[0])
    options = WORK.map((_, k) => [WORK[(i + 1 + k) % WORK.length]]).filter((o) => o[0] !== days[0])
  } else if (days.length === 2) {
    options = [TTH, ['Mon', 'Wed'], ['Wed', 'Fri']]
  } else if (days.length === 3) {
    options = [MWF]
  }
  return options.filter((o) => !same(o, days))
}

/**
 * Fallback when no time slot works on the section's current days:
 * move it to another day set, searching the whole teaching day.
 */
export function findAltDaySlot(
  sections: Section[],
  s: Section,
): { days: Day[]; start: number; end: number } | null {
  for (const days of altDaySets(s.days)) {
    const t = findSlot(sections, { ...s, days }, DAY_START)
    if (t != null) return { days, start: t, end: t + (s.end - s.start) }
  }
  return null
}

/** Text for the "recommended fix" when a same-day slot is not available. */
const altDayText = (sections: Section[], s: Section): string => {
  const alt = findAltDaySlot(sections, s)
  return alt
    ? `No free slot on ${dayPattern(s.days)} — move ${s.code} to ${dayPattern(alt.days)} ${fmtRange(alt.start, alt.end)}.`
    : `No free slot — move ${s.code} to another day.`
}

export function detectConflicts(sections: Section[], d: DeptData): Conflict[] {
  const baseUnits = d.baseUnits
  const instName = (id: string | null) => d.instructors.find((i) => i.id === id)?.name ?? 'Unassigned'
  const roomName = (id: string) => d.rooms.find((r) => r.id === id)?.name ?? id
  const out: Conflict[] = []
  const push = (c: Conflict) => { if (!out.some((o) => o.id === c.id)) out.push(c) }

  // --- HARD conflicts (SRS FR-23, FR-24, FR-25 · VR-03, VR-04, VR-05) ---------------------------
  for (let i = 0; i < sections.length; i++)
    for (let j = i + 1; j < sections.length; j++) {
      const a = sections[i], b = sections[j]
      if (!overlap(a, b)) continue
      const when = `${sharedDays(a, b)[0]} at ${fmtRange(Math.max(a.start, b.start), Math.min(a.end, b.end))}`

      if (a.roomId === b.roomId) {
        const alt = pickRoom(d, sections, b)
        out.push({
          id: `room:${a.id}:${b.id}`, kind: 'room', severity: 'critical', hard: true, label: 'CRITICAL · ROOM DOUBLE-BOOKING',
          title: `Room ${roomName(a.roomId)} assigned to two classes on ${when}`,
          detail: `${a.code} (${a.block} · ${instName(a.instructorId)}) overlaps with ${b.code} (${b.block} · ${instName(b.instructorId)}).`,
          fix: alt ? `Move ${b.code} (${b.block}) to Room ${roomName(alt)} (Available, ${d.rooms.find((r) => r.id === alt)?.capacity} seats).` : `No free room found — change the time slot of ${b.code}.`,
          sectionIds: [b.id, a.id],
        })
      }
      if (a.instructorId && a.instructorId === b.instructorId) {
        const alt = pickInstructor(sections, d, b, a.instructorId)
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
          fix: slot != null ? `Move ${b.code} to ${fmtRange(slot, slot + (b.end - b.start))}.` : altDayText(sections, b),
          sectionIds: [b.id, a.id],
        })
      }
    }

  // --- Rule violations (warnings) --------------------------------------------------------------
  // Faculty load cap (SRS VR-08). Blocks FTL submission, not schedule publication.
  for (const ins of d.instructors) {
    const total = unitsOf(sections, baseUnits, ins.id)
    if (total > ins.maxUnits) {
      const mine = sections.filter((s) => s.instructorId === ins.id).sort((a, b) => b.start - a.start)
      const excess = mine[0]
      const target = excess && pickInstructor(sections, d, excess, ins.id)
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
            fix: slot != null ? `Shift ${b.code} (${block}) to ${fmtRange(slot, slot + (b.end - b.start))}.` : altDayText(sections, b),
            sectionIds: [b.id, a.id],
          })
          break
        }
      }
    }
  }

  // Instructor travel buffer
  for (const ins of d.instructors) {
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
            fix: slot != null ? `Move ${b.code} session to ${fmtRange(slot, slot + (b.end - b.start))}.` : altDayText(sections, b),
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
export function resolveConflict(sections: Section[], d: DeptData, c: Conflict): Section[] | null {
  const target = sections.find((s) => s.id === c.sectionIds[0])
  if (!target) return null
  const replace = (patch: Partial<Section>) => sections.map((s) => (s.id === target.id ? { ...s, ...patch } : s))
  const len = target.end - target.start

  // 1. Another room, when one is free.
  if (c.kind === 'room') {
    const r = pickRoom(d, sections, target)
    if (r) return replace({ roomId: r })
  }
  // 2. Another qualified instructor with spare units, when one is free.
  if (c.kind === 'load') {
    const ins = pickInstructor(sections, d, target, c.instructorId)
    return ins ? replace({ instructorId: ins.id }) : null
  }
  if (c.kind === 'instructor') {
    const ins = pickInstructor(sections, d, target, c.instructorId)
    if (ins) return replace({ instructorId: ins.id })
  }

  // 3. Move to another time on the same days.
  const prev = sections.find((s) => s.id === c.sectionIds[1])
  const from =
    c.kind === 'section' || c.kind === 'instructor' || c.kind === 'room'
      ? DAY_START
      : (prev?.end ?? DAY_START) + (c.kind === 'break' ? MIN_BREAK : TRAVEL_BUFFER)
  const t = findSlot(sections, target, from)
  if (t != null) return replace({ start: t, end: t + len })

  // 4. No same-day slot: move to the other day pattern (MWF <-> TTh).
  const alt = findAltDaySlot(sections, target)
  return alt ? replace({ days: alt.days, start: alt.start, end: alt.end }) : null
}