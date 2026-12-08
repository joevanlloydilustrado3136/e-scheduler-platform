# E-Scheduler Platform (CBIT)

Frontend prototype of the E-Scheduler Platform for the College of Business and Information Technology (CBIT), MSU-Naawan. Built for CCC 181 (final project). It uses mock data only; there is no backend.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, React Router. Packaged with Docker and Nginx. Checked by GitHub Actions and deployed on Vercel.

## Features (current)

- Role-based portal selection (Student, Faculty, Chairperson, Dean) with department
- Login that verifies the chosen role and department against the real account
- Account lock for 15 minutes after 5 failed sign-in attempts
- Signing-in and welcome screens before the dashboard
- Protected routes: each role can only open its own pages

## Run locally

1. Install Node.js.
2. Run: `npm install`
3. Run: `npm run dev`
4. Open: http://localhost:5173

## Run with Docker

1. Install Docker Desktop and make sure it is running.
2. Run: `docker compose up --build -d`
3. Open: http://localhost:8080
4. Stop: `docker compose down`

## Demo accounts

Mock data only. The password for every account is `Demo@1234`.

| Role | Department / Program | Email |
|---|---|---|
| Dean | CBIT | lilibeth.coronel@msunaawan.edu.ph |
| Chairperson | DIT | vivian.alfonso@msunaawan.edu.ph |
| Chairperson | DABM | roberto.navarro@msunaawan.edu.ph |
| Chairperson | DHM | teresita.domingo@msunaawan.edu.ph |
| Faculty | DIT | maria.clara@msunaawan.edu.ph |
| Faculty | DABM | carlos.villanueva@msunaawan.edu.ph |
| Faculty | DHM | angelica.tan@msunaawan.edu.ph |
| Student | DIT (BSIT 3A) | juan.delacruz@msunaawan.edu.ph |
| Student | DABM (BSBA 2A) | patricia.lopez@msunaawan.edu.ph |
| Student | DHM (BSHM 3A) | miguel.bautista@msunaawan.edu.ph |

## Notes

- Passwords in the mock data are visible in the frontend code. Never use real passwords.
- Out of scope for this prototype: a backend, real Google sign-in, and the Designated Staff role.


## Deployment

**Live site:** https://cbit-e-scheduler.vercel.app

The app is deployed on Vercel from the `main` branch.

### How the pipeline works

- **CI (GitHub Actions):** `.github/workflows/ci.yml` installs the packages, runs lint, and builds the app on every push and every pull request to `main`.
- **CD (Vercel):** every pull request gets a preview link, and every merge into `main` updates the production site automatically.
- `main` is protected: changes go through a pull request, and the `build-and-test` check must pass before merging.

### Run the project locally

1. `npm install`
2. `npm run dev`
3. Open http://localhost:5173

### Run with Docker

See the "Run with Docker" section above (`docker compose up --build -d`, then http://localhost:8080).