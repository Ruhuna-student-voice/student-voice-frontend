# Student Voice — Student Grievance and Complaint Management System

Frontend of the Student Voice project for the Faculty of Science, University of Ruhuna.

A React-based university complaint management system that includes student verification, complaint submission, case tracking, and staff dashboards.

## Run on Windows / VS Code

1. Install Node.js 20.19+ or 22.12+.
2. Open the `student-voice-tharusha` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```sh
npm ci
npm run dev
```

Open the localhost URL printed in the terminal.

## Presentation demo

Open [http://localhost:5173/?demo=1](http://localhost:5173/?demo=1) after starting the frontend. If Vite prints a different port, use that URL with `?demo=1`. The demo uses fictional records and runs in one browser tab. It simulates email codes and saves changes for that tab across refreshes.

1. **Student** — Choose **Submit a case**, **Use sample details**, then **Send verification code**. Enter `123456`. Choose **Grievance** and **Use sample case and evidence**, then review and submit.
2. **Chairperson** — Open **Staff sign-in**, select **Grievance Chairperson**, and use **Use sample credentials**. Open the new case by reference. Add an internal note, publish a student-visible progress update, or escalate the case to the Dean.
3. **Student tracking** — Open **Student home → Track my case → Use latest demo case**. Request the access code and enter `123456` to see the new status and update.
4. **Dean and Registrar** — Choose the matching role from **Staff sign-in**. The Dean can record an outcome for an escalated case. The Admission Registrar can view the cases and download a sample PDF report.

Choose **Complaint** at submission to demonstrate the Deputy Counselling workflow. **Reset demo** restores the original sample data. Use `?demo=0` to turn off demo mode in the current tab. Enter only fictional details and attach sample evidence when presenting.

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
- Admission Registrar Dashboard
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
