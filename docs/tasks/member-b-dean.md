# Task card: Member B, Dean pages

**Goal:** build 3 pages of the Dean workspace (stretch: a 4th).
**Branches:** `feat/dean-dashboard`, `feat/dean-pending-approvals`, `feat/dean-completed-approvals`.
**Deadline for the first PR:** tomorrow 6 PM. All three by Dec 8 noon.

## Files you own (edit only these)
- `src/pages/dean/Dashboard.tsx`, `PendingApprovals.tsx`, `CompletedApprovals.tsx`, `ScheduleOverride.tsx` (stretch)
- `src/routes/deanRoutes.ts` (add one line per finished page)

## Use the shared pieces
- `src/context/FtlContext.tsx`: `const { items, counts, decide } = useFtl()`. `items` are the FTL records (`src/data/ftl.ts`); `counts` has `pending`, `approved`, `declined`, `total`; `decide(id, 'Approved' | 'Declined', note)` changes a record. **Counts must always come from the data**, never typed in.
- `src/components/ui.tsx`: `PageHeader`, `Card`, `Pill`, `EmptyState`, `buttonPrimary`, `buttonOutline`
- Look at `src/pages/student/MySchedule.tsx` for the style of a finished page.

## Page 1: Dashboard (route `/dean/dashboard`)
Figma: node 238-10359. SRS Rev 1.1: the Dean approves FTLs only.
1. Title "Your approval desk." and 3 KPI cards: Pending FTLs (yellow tag), Approved FTLs (green tag), Declined FTLs (red tag), from `counts`.
2. "Recently submitted requests": the 5 most recent records by `submitted` date, with columns FTL reference, faculty, academic year, semester, submitted, status pill (`Pill`: Pending amber, Approved green, Declined red) and a link ("Review →" for Pending, "View →" for others).
3. Footer text "Showing 5 of {total} submissions", and a note card "FTL approval does not publish a schedule."
4. "Review →" opens `/dean/pending-approvals`; "View →" opens `/dean/completed-approvals`.

## Page 2: Pending FTL approvals (route `/dean/pending-approvals`)  [the most important]
Figma: list 238-11273, review modal 238-10486, decline modal 238-11067, recorded 238-10693.
1. Table of Pending records: reference, faculty name with department under it, academic year, semester, submission date, status, and "Review →".
2. Search box (reference or faculty), a sort button "Oldest first / Newest first", and pagination with 8 rows per page ("Showing 1–8 of 12 pending FTLs").
3. "Review" opens a modal with the details: faculty, department, units, subjects, and the buttons **Approve & record FTL**, **Decline FTL** and **Cancel**.
4. Approve: calls `decide(id, 'Approved')`, closes the modal, and shows a green message "FTL-2026-046 approved and recorded". The row disappears from the pending list and the counters change.
5. Decline: opens a reason box. **The reason is required**: if it is empty show a red message and do not decline. Then `decide(id, 'Declined', reason)`.
6. Empty states: no results for a search ("No pending FTLs match your search" + a reset button) and no pending left ("All caught up").
Done when: the counters on the Dean Dashboard and on this page change after an approval, and the sidebar badge logic is untouched.

## Page 3: Completed FTL approvals (route `/dean/completed-approvals`)
Figma: node 238-13026, details 238-13327.
1. Table of Approved and Declined records, a filter (All decisions / Approved / Declined), and a search box.
2. "View →" opens a details panel with the decision and, for Declined, the reason you saved.
3. A "Download approved FTL" button that calls `window.print()`.
4. Empty state when nothing matches.

## Stretch: Schedule Override (`/dean/schedule-override`)
Figma: node 238-7467 (submitted 238-7843, validation 238-7962). A form: department, reason category, details (required), "Submit override request". After submitting show a success banner and a request log below. Empty details shows a red error.

## Definition of done (every PR)
- `npm run lint` and `npm run build` pass; no red errors in the F12 Console.
- Screenshots in the PR (desktop and phone width). Green CI check.
- Be ready to explain your code out loud: the defense asks every member individual questions.