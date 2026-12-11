# Task card: Member A, Chairperson support pages

**Goal:** build 3 pages of the Chairperson workspace (stretch: a 4th).
**Branches:** one per page, for example `feat/chair-faculty-sections`, `feat/chair-rooms`, `feat/chair-dashboard`.
**Deadline for the first PR:** tomorrow 6 PM. Dashboard and Rooms by Dec 8 noon.

## Files you own (edit only these)
- `src/pages/chairperson/FacultySections.tsx`, `Rooms.tsx`, `Dashboard.tsx`, `Prospectus.tsx` (stretch)
- `src/data/facultyDirectory.ts`, `src/data/rooms.ts`, `src/data/sections.ts`
- `src/routes/chairpersonSupportRoutes.ts` (add one line per finished page)

## Use the shared pieces (do not reinvent them)
- `src/components/ui.tsx`: `PageHeader`, `Card`, `Pill`, `EmptyState`, `buttonPrimary`, `buttonOutline`
- `useAuth()` from `src/context/AuthContext` gives `user` (with `user.department`: DIT, DABM or DHM)
- Look at `src/pages/student/MySchedule.tsx` and `src/pages/faculty/Dashboard.tsx` to see the style of a finished page.

## Page 1: Faculty & Sections (route `/chairperson/faculty`)  [do this first]
Figma: Faculty Directory node 296-78935, Class Sections 296-79078, Add faculty 296-79727, Edit profile 296-79229.
Requirements (SRS FR-08, FR-09, FR-03):
1. Two tabs: **Faculty Directory** and **Class Sections**.
2. Directory table: name, role, specialization, appointment, status (green "Active", amber "On Study Leave"), and an "Edit Profile ›" button.
3. A blue banner computed from the data: "14 Active CBIT Faculty Members available for scheduling (1 on study leave)" and "15 Total Roster".
4. A "Filter: All Roles" select that filters the table. Footer text "Showing X of Y faculty members".
5. "+ Add Faculty Member" opens a modal with name, role, specialization, appointment and status. Name and specialization are required: show a red message if empty. The new row appears in the table.
6. "Edit Profile" opens the same modal filled with that person's data. Saving updates the row.
7. Only show faculty of the **signed-in chairperson's department** (SRS FR-03). Create at least 7 faculty for DIT (use the Figma names) and 4 each for DABM and DHM.
8. Class Sections tab: a table of sections (section, year level, program, number of students, status) for the department.
Data shape: `{ id, name, role, specialization, appointment, status, department }`. State can live in `useState` (it does not need to persist).
Done when: all 8 points work, empty filter result shows an `EmptyState`, and it looks right at phone width.

## Page 2: Rooms (route `/chairperson/rooms`)
Figma: node 296-80113, room schedule 296-80253, add room 296-80612.
1. Cards or table of rooms: name (CL 1, CL 2, CL 3, R 201, R 203, DIT-201...), type (Lecture/Laboratory), capacity, building and status (Available / Under maintenance).
2. "+ Add Room" modal (name, type, capacity, building). Required fields and a number check for capacity (red messages).
3. Clicking a room shows its weekly usage (reuse the entries in `src/data/facultySchedule.ts` filtered by `room`).
4. Toggle a room's status to Under maintenance, with a visible warning "This room cannot be scheduled".
Done when: add, status toggle and the usage view work, and an empty usage shows "No classes in this room".

## Page 3: Dashboard (route `/chairperson/dashboard`)
Figma: node 296-75258.
1. Greeting and three KPI cards: Scheduled sections 24 / 24, Faculty teaching load 180 units (12 faculty), Schedule conflicts 0 (static numbers for now).
2. A banner "Current schedule: Published v2" and a banner "FTL v2: Pending review". Read the FTL banner from `useFtl()` (`src/context/FtlContext`): show "Pending review" when any Pending record exists for the chairperson's department.
3. Quick links (use `<Link>`) to Scheduling and Teaching loads.
Done when: it uses `PageHeader` and `Card`, and the numbers come from data, not typed into the JSX.

## Stretch: Prospectus (`/chairperson/prospectus`)
Figma: node 296-81128. A table of subjects per program and year level, with a search box.

## Definition of done (every PR)
- `npm run lint` and `npm run build` pass; no red errors in the F12 Console.
- Screenshots in the PR (desktop and phone width). Green CI check.
- Be ready to explain your code out loud: the defense asks every member individual questions.