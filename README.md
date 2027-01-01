# Ruhuna Student Voice — advanced features

This branch combines the React client, Laravel API and migrations, SQLite snapshot and the Student Voice Python summarizer in one checkout. Use the local setup below. Install Python 3.11+ as python3, enable PHP XMLWriter and allow local PHP processes. The optional standalone FastAPI server is not needed. Laravel invokes ai/assist.py over stdin.

## Walkthrough

1. Run `npm run setup:local` then `npm run start:local`. The local runner starts the Laravel scheduler too. Use fictional records only. Open http://127.0.0.1:3000.
2. Use the student details in backend/LOCAL.md. On Write Case try "There is no water in the hostel. The taps stopped working yesterday. Please repair the connection." Confirm the suggested category, choose the location and submit. Download the receipt. Its opaque QR link prefills the reference. Email and OTP are still required. The loopback address works on the same computer. For phones set APP_URL to a reachable HTTPS frontend origin before submission and use a properly hosted API. Do not expose the development server.
3. Staff login uses generated accounts in backend/storage/app/local-staff.txt. The super_admin@example.test account always requires a second code. Local mail including codes is in backend/storage/logs/laravel.log. Keep both files private. For a separate configured installation run php artisan voice:admin EMAIL in backend and configure mail and persistent cache. Do not seed demo accounts there.
4. In Admin, set category deadlines, deputy routing and reminders, place location pins using the map, configure staff, add FAQ lines (keywords|answer), and review administrative activity. Staff role permissions are fixed server-side. Admin cannot use staff case routes. New cases inherit current rules. Grievances stay with the Chairperson. Complaints go to DCSC with optional least-loaded deputy assignment. Unknown categories remain with the committee. Deadline sweep runs every minute, reminds from the day before and escalates after the due date. Run schedule:work separately on a hosted installation. Dates use the server time zone.
5. Follow Notifications & SLA from a staff dashboard. The inbox polls every 12 seconds and shows the latest 100 relevant events. Open a reference for officer suggestions and history. Duplicate links are reciprocal audit entries and do not merge records. The Dean sees aggregate counts, monthly totals, ratings and clickable map markers. Locations below five cases are suppressed. Map tiles use OpenStreetMap and require network access. Pin real locations before using the map. Satisfaction uses rounded mean ratings of at least four stars.
6. Backup management covers encrypted SQLite snapshots only. Back up private evidence and APP_KEY separately. From backend run `php artisan voice:recover FILENAME.enc` with the same key to write a separate verified SQLite file for review. Protect and remove the decrypted copy after use. The command does not overwrite a live database.

## Model scope

Category and duplicate suggestions use word-vector cosine similarity. Priority uses a small labelled prototype classifier plus urgent terms. The summary selects three excerpts when enough material exists. The chatbot retrieves procedural FAQ answers. These are demo baselines, primarily English, with no measured campus accuracy. Officers must verify suggestions. Duplicate comparisons use up to 200 recent visible cases. Writing and translation use a local Ollama server on port 11434. Install Ollama, run `ollama pull qwen2.5:3b` and start the service, or export SV_MODEL to choose an installed model. Without it writing only formats the source and translation is unavailable. Never send sensitive data to an unapproved model.

## Verification

Run npm run lint, npm run build, npm run test:backend and python3 database/check_schema.py after setup. For testing the scheduler manually, use the same DB_DATABASE as the running app and php artisan voice:sweep. The local runner selects backend/database/student-voice-local.sqlite.

# Student Voice

Student complaint and grievance management for the Faculty of Science, University of Ruhuna.

This repository includes the React frontend, Laravel API, database migrations, SQLite schema and tests. A single checkout runs the complete local app.

## Local setup

Use a POSIX shell with Node.js 22.12+ or 24, npm, PHP 8.2+ with SQLite, DOM, mbstring and fileinfo, and Composer 2. From the repository root run

```sh
npm run setup:local
npm run start:local
```

Open http://127.0.0.1:3000 on the same computer. Use fictional data. The setup generates five staff logins and a test student. Emails go to a local log. See the [local testing guide](backend/LOCAL.md) for sign-in details, verification codes and case workflows.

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
