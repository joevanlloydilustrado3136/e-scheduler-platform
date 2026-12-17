/**
 * ONE PLACE to edit each CBIT department's program, blocks and default block.
 * Add/remove a block here and it appears in the Timetable dropdown automatically.
 */
export type DeptCode = 'DIT' | 'DABM' | 'DHM'

export interface DeptConfig {
  code: DeptCode
  name: string          // shown in the print/export header
  program: string       // e.g. "BSIT"  (block names start with this)
  blocks: string[]      // every block the chairperson can pick
  defaultBlock: string
}

export const DEPT_CONFIG: Record<DeptCode, DeptConfig> = {
  DIT: {
    code: 'DIT',
    name: 'Information Technology',
    program: 'BSIT',
    blocks: ['BSIT 1A', 'BSIT 1B', 'BSIT 2A', 'BSIT 2B', 'BSIT 2C', 'BSIT 3A', 'BSIT 3B', 'BSIT 4A', 'BSIT 4B'],
    defaultBlock: 'BSIT 2A',
  },
  DABM: {
    code: 'DABM',
    name: 'Accountancy and Business Management',
    program: 'BSBA',
    blocks: ['BSBA 1A', 'BSBA 1B', 'BSBA 2A', 'BSBA 2B', 'BSBA 3A', 'BSBA 3B', 'BSBA 4A', 'BSBA 4B'],
    defaultBlock: 'BSBA 2A',
  },
  DHM: {
    code: 'DHM',
    name: 'Hospitality Management',
    program: 'BSHM',
    blocks: ['BSHM 1A', 'BSHM 1B', 'BSHM 2A', 'BSHM 2B', 'BSHM 3A', 'BSHM 3B', 'BSHM 4A'],
    defaultBlock: 'BSHM 2A',
  },
}

/** Falls back to DIT if a user has no (or an unknown) department. */
export const getDeptConfig = (dept?: string): DeptConfig =>
  DEPT_CONFIG[(dept as DeptCode) in DEPT_CONFIG ? (dept as DeptCode) : 'DIT']

/** "BSBA 2A" -> "DABM" */
export const deptOfBlock = (block: string): DeptCode =>
  (Object.values(DEPT_CONFIG).find((d) => block.startsWith(d.program + ' '))?.code ?? 'DIT')