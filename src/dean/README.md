# Dean module

Copy this `dean/` folder to `src/dean/` and replace `src/App.tsx` with the supplied `App.tsx`.

- Renders inside your existing `AppShell`; no separate layout, profile or notifications page
  (Dean keeps your shared `NotificationsPage` and `ProfileSettings`).
- Page routes follow `navByRole.dean` by **label** (Dashboard / Pending… / Completed… / Schedule Override), see `paths.ts`.
  If a label doesn't contain "dashboard", "pending", "completed" or "override", edit the regexes in `paths.ts` and `index.tsx`.
- Adds `<pending path>/:ref` and `<completed path>/:ref` full-review routes.
- Assumes `../types` exports `Role` and `../config/navigation` exports `navByRole` (items with `path` and `label`).
- Mock data and demo FTL state live in `data.ts` / `DeanContext.tsx` (in-memory, resets on refresh).
