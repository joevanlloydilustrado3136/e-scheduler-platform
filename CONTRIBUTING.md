# Team workflow (read this first)

E-Scheduler Platform, CCC 181. Repository: https://github.com/joevanlloydilustrado3136/cbit-e-scheduler

## One-time setup (Windows)
1. Accept the GitHub invitation (check your email or github.com/notifications).
2. Install Git, VS Code and Node.js (run `node -v`; it should print v26).
3. Tell Git who you are. Use your OWN name and the email of your GitHub account, because commits are graded per member:
```bash
git config --global user.name "Your Full Name"
git config --global user.email "your-github-email@example.com"
```
4. Download the project and run it:
```bash
git clone https://github.com/joevanlloydilustrado3136/cbit-e-scheduler.git
cd cbit-e-scheduler
npm install
npm run dev
```
Open http://localhost:5173. Demo accounts and the password are in README.md.

## For every task (8 steps)
1. `git checkout main` then `git pull`
2. `git checkout -b feat/short-name` (example: `feat/dean-pending-approvals`)
3. Look at the BRANCH NAME in the bottom-left corner of VS Code. Never work on `main`.
4. Work only in the files listed in your task card. Commit small and often:
```bash
git add src/pages/dean/Dashboard.tsx
git commit -m "feat: add dean dashboard"
```
5. Before pushing: `npm run lint` and `npm run build` must both pass.
6. `git push -u origin feat/short-name`
7. On GitHub click "Compare & pull request", fill the template, create it, and wait for the green "build-and-test" check.
8. Tell the lead. The lead reviews and merges. DO NOT merge your own PR.
   After it is merged: `git checkout main` then `git pull`.

## Rules
- One task = one branch = one pull request.
- Commit messages start with `feat:`, `fix:`, `docs:` or `ci:`.
- Never commit `.env` files or real passwords. All data here is mock data.
- Do not edit files that are not in your task card (App.tsx, AppShell.tsx, shared data). Ask the lead instead.
- Never use `git push --force`. `main` is protected.
- Run `git status` before every `git checkout`. It must say "working tree clean".

## When something goes wrong
Send the lead: your branch name, the output of `git status`, and the exact error text (or a screenshot).
If Git says CONFLICT, stop and ask. Do not click "Accept" without understanding it.