# Chairperson module — Scheduling + Teaching loads

Copy this folder to `src/chairperson/`. Covers the Figma "Chairperson Frames" for:
- **Scheduling**: Timetable (weekly grid, 2 time pages, assignment panel, Generate schedule, Publish, Send external link),
  Availability matrix, Conflict inspector (4 conflict types, Resolve + Auto-Resolve All).
- **Teaching loads**: Load Overview (View Loads modal, overload alerts, reassign / waiver), Assign Instructors, FTL Submissions
  (preview modal, compile & submit packet).

Not included yet: Dashboard, Faculty & sections, Rooms, Prospectus (use your existing placeholders).

## Wire into `App.tsx` (3 small edits)
```tsx
import { ChairState } from './chairperson'
import { chairpersonPage } from './chairperson/chairpersonPage'

// 1) wrap the chairperson routes with the shared state
<Route element={role === 'chairperson' ? <ChairState /> : <RoleState role={role} />}>

// 2) pick the page by nav label (next to the existing deanPage call)
built[item.path] ??
  (role === 'dean' ? deanPage(item.label) : role === 'chairperson' ? chairpersonPage(item.label) : undefined) ??
  <ModulePage title={item.label} />
```
Pages are matched by nav **label** (`/scheduling/i`, `/teaching/i`) so no paths are hard-coded.

## Mock data
`data.ts` holds a self-contained seed (24 sections, 14 faculty, 7 rooms) that starts with the 4 issues shown in the
"Conflict Inspector – Active Errors" frame. Swap `INSTRUCTORS`, `ROOMS`, `INITIAL_SECTIONS` for your `src/data/*` files if you
want to share data with other pages; keep the `Section` shape in `types.ts` (minutes-from-midnight start/end).
Conflict rules live in `conflicts.ts` (1-hour block break, 15-min travel buffer, max-units cap, room double-booking).
