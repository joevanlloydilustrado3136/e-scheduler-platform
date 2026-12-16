import { useState } from 'react'
import { useChair } from '../useChair'
import { PageTitle, PrimaryBtn, Tabs } from '../ui'
import AssignInstructors from './AssignInstructors'
import FtlSubmissions from './FtlSubmissions'
import LoadOverview from './LoadOverview'

type Tab = 'overview' | 'assign' | 'ftl'
const SUB: Record<Tab, [string, string]> = {
  overview: ['Load Overview', "Check each instructor's total units and load status before moving to assignments or FTL."],
  assign: ['Assign Instructors', 'Assign a qualified, conflict-free instructor to every offered section.'],
  ftl: ['FTL Submissions', 'Review individual FTLs generated from the finalized schedule — they compile into 1 packet for Dean approval.'],
}

export default function TeachingLoads() {
  const c = useChair()
  const [tab, setTab] = useState<Tab>('overview')
  const blocked = c.overloadAlerts.length
  const next: Partial<Record<Tab, { label: string; to: Tab; disabled?: boolean }>> = {
    overview: { label: blocked ? `FTL Submissions (Fix ${blocked} Alert${blocked > 1 ? 's' : ''})` : 'Proceed to FTL Submissions →', to: 'ftl', disabled: blocked > 0 },
    assign: { label: 'Proceed to FTL Submissions →', to: 'ftl' },
  }
  const n = next[tab]
  return (
    <>
      <PageTitle title={SUB[tab][0]} subtitle={SUB[tab][1]} right={n && <PrimaryBtn disabled={n.disabled} onClick={() => setTab(n.to)}>{n.label}</PrimaryBtn>} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} tabs={[{ id: 'overview', label: 'Load Overview' }, { id: 'assign', label: 'Assign Instructors' }, { id: 'ftl', label: 'FTL Submissions' }]} /></div>
      {tab === 'overview' && <LoadOverview goTo={(t) => setTab(t)} />}
      {tab === 'assign' && <AssignInstructors goTo={() => setTab('overview')} />}
      {tab === 'ftl' && <FtlSubmissions />}
    </>
  )
}
