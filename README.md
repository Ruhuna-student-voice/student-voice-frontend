[Run the integrated Student Voice app locally](https://github.com/Ruhuna-student-voice/student-voice-backend/blob/integration/student-voice/LOCAL.md)

# Student Voice — Student Grievance and Complaint Management System

Frontend of the Student Voice project for the Faculty of Science, University of Ruhuna.

A React-based university complaint management system that includes student verification, complaint submission, case tracking, and staff dashboards.

## Run on Windows / VS Code

1. Install Node.js 20.19+ or 22.12+.
2. Open the `student-voice-tharusha` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```sh
npm install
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
- `src/data.js` — Example data.
- `src/api.js` — API integration.
- `src/index.css` — Global styles and theme.
- `public/` — Static assets such as logos and icons.

## Backend Integration

Some pages may currently use demonstration data or frontend-only interactions.

Connect the frontend to the authorized backend API for:

- User authentication and authorization.
- Student details verification.
- Email verification.
- Complaint submission and tracking.
- Case assignment and investigation.
- Status and priority updates.
- Decision management.
- Messages and reports.

Enforce permissions and validate all important operations on the backend. Frontend routes alone do not provide security.

## Build for Production

```sh
npm run build
npm run preview
```

The production files will be generated in the `dist` directory.