# Student Voice

Student complaint and grievance management for the Faculty of Science, University of Ruhuna.

This repository includes the React frontend, Laravel API, database migrations, SQLite schema and tests. A single checkout runs the complete local app.

## Local setup

Use a POSIX shell with Node.js 22.12+ or 24, npm, PHP 8.2+ with SQLite, DOM, mbstring and fileinfo, and Composer 2. From the repository root run

```sh
npm run setup:local
npm run start:local
```

Open http://127.0.0.1:3000 on the same computer. Use fictional data. The setup generates four staff logins and a test student. Emails go to a local log. See the [local testing guide](backend/LOCAL.md) for sign-in details, verification codes and case workflows.

## Project layout

| Location | Purpose |
| --- | --- |
| `src/` and `public/` | React frontend and static assets |
| `backend/` | Laravel API, private file storage, tests and local server |
| `backend/database/migrations/` | Database schema used by the running app |
| [database/](database/README.md) | SQLite snapshot and legacy import tools |

## Checks

```sh
npm run lint
npm run build
npm run test:backend
```

GitHub Actions verifies the combined local setup, frontend build, backend tests and SQLite schema on pushes and pull requests to main. It does not publish a site.
