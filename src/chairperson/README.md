# Chairperson Scheduling Workspace

The Chairperson workspace reads its academic records
from the management data modules.

## Authoritative data sources

- `src/data/prospectus.ts`
- `src/data/facultyDirectory.ts`
- `src/data/sections.ts`
- `src/data/rooms.ts`

## Scheduling data

`src/chairperson/data.ts` contains scheduling
constants and formatting helpers only.

Do not add another faculty, course, section,
room or qualification seed catalogue here.

The scheduling projection is assembled in:

`src/chairperson/departments.ts`

It uses the management records as its source.

## Future improvements

When extending the academic model:

1. Add an explicit course delivery type
   (Lecture or Laboratory) to Prospectus.

2. Add explicit faculty-to-course qualifications
   to the Faculty Directory.

3. Keep academic records centralized.

4. Avoid creating duplicate datasets
   inside the Chairperson scheduling workspace.