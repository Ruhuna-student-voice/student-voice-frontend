[Run the integrated Student Voice app locally](https://github.com/Ruhuna-student-voice/student-voice-backend/blob/integration/student-voice/LOCAL.md)

# Student Voice — Student Grievance and Complaint Management System

Frontend of the Student Voice project for the Faculty of Science, University of Ruhuna.

A React-based university complaint management system that includes student verification, complaint submission, case tracking, and staff dashboards.

## Run on Windows / VS Code

1. Install Node.js 20.19+ or 22.12+.
2. Open the `student-voice-frontend` folder in VS Code.
3. Open Terminal → New Terminal.
4. Install dependencies and start Vite.

```sh
npm ci
npm run dev
```

Open the localhost URL printed in the terminal.

## Available Features

- Student welcome page
- Student details verification
- Email verification
- Student complaint submission
- Student case tracking
- Case progress
- Deputy Proctor Dashboard
- Dean Dashboard
- Chairperson Dashboard
- Deputy Counselling Dashboard
- Investigation Workspace

## Main Project Structure

- `src/App.jsx` — Main application routing and page integration.
- `src/components/` — Reusable UI components and layouts.
- `src/pages/` — Application pages and dashboards.
- `src/data.js` — Staff role labels.
- `src/api.js` — API integration.
- `src/index.css` — Global styles and theme.
- `public/` — Static assets such as logos and icons.

## Backend and local deployment

Use the [local installation guide](https://github.com/Ruhuna-student-voice/student-voice-backend/blob/integration/student-voice/LOCAL.md) for the complete app. The Laravel backend provides authentication, case management, email verification, reports and messaging. Vite uses http://127.0.0.1:8000/api during development unless you set VITE_API_URL.

## GitHub Actions

Frontend checks run on pushes and pull requests to main and can also be started manually. The workflow uses Node.js 24 and verifies the local Laravel build without publishing a site.

```sh
npm ci --no-audit --no-fund
npm run lint
VITE_API_URL=/api npm run build -- --base=/build/
```

Laravel serves the generated files under /build/ and handles API requests under /api.
