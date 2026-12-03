
# Student Voice — Student Grievance and Complaint Management System

Frontend of the Student Voice project for the Faculty of Science, University of Ruhuna.

React implementation of the university complaint management system, including student case tracking and staff dashboards.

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

## Available Pages

| Page | URL |
|---|---|
| Student Case Tracking | `/track` |
| Case Progress | `/case/:reference` |
| Deputy Proctor Dashboard | `/deputy-proctor` |
| Dean Dashboard | `/dean` |
| Dean Decision | `/dean/decision/:id` |
| Supuni Dashboards | `/supuni` |

## Main Project Structure

- `src/App.jsx` — Main application routing and page integration.
- `src/components/` — Reusable UI components and layouts.
- `src/pages/` — Application pages and dashboards.
- `src/data.js` — Example data.
- `src/api.js` — API integration.
- `src/index.css` — Global styles and theme.
- `public/` — Static assets such as logos and icons.

## Supuni Dashboard Components

- Chairperson Dashboard
- Deputy Counselling Dashboard
- Investigation Workspace

## Backend Integration

Some pages may currently use demonstration data or frontend-only interactions.

Connect the frontend to the authorized backend API for:
- User authentication and authorization.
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
