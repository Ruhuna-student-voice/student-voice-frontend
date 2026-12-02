# Student Voice — pages 11, 12 and 15

React + Tailwind CSS implementation of the supplied University of Ruhuna Figma screens. Includes the local university logo and Manrope fonts.

## Run on Windows / VS Code

1. Install Node.js 20.19+ or 22.12+.
2. Extract this ZIP and open the `student-voice` folder in VS Code.
3. Open Terminal → New Terminal and run:

```sh
npm install
npm run dev
```

Open the localhost URL printed in the terminal. The default page is Deputy Proctor.

| Figma page | Address (default port) | Component |
|---|---|---|
| 11 — Deputy Proctor | http://localhost:5173/#/deputy-proctor | src/pages/DeputyProctor.jsx |
| 12 — Dean | http://localhost:5173/#/dean | src/pages/Dean.jsx |
| 15 — Dean decision and reopening review | http://localhost:5173/#/dean/decision | src/pages/DeanDecision.jsx |

On the Dean page, select the reopened case and click **Open assigned case** to reach page 15. With no selection, that button opens page 15 directly.

## Files

- `src/App.jsx`: hash navigation and shared layout.
- `src/components/StaffLayout.jsx`: responsive sidebar and university branding.
- `src/components/UI.jsx`: buttons, badges, modal and heading.
- `src/pages/Dashboard.jsx`: shared role-specific statistics and case table.
- `src/pages/DeanDecision.jsx`: required fields, review dialog, confirmation and demo success state.
- `src/data.js`: Figma example case data.
- `src/index.css`: Tailwind import and theme tokens.
- `public/assets/ruhuna-logo.png`: exact 165×165 logo node exported from the design.

## Integrate into your existing frontend

Back up your existing files first. Copy the components, pages, data file and logo into matching directories. Merge the theme definitions into your stylesheet. Install `@fontsource/manrope` and import the font weights shown in `main.jsx`. This project uses Tailwind v4 with `@tailwindcss/vite`; merge that plugin into your existing Vite config if using v4. If your project uses Tailwind v3, add the equivalent theme colors and font family to its config instead of replacing its configuration.

You can reuse the page components in your existing router. Wrap each page in `StaffLayout` with the appropriate role. Adapt the hash links in the sidebar and Dashboard to your routing setup. Do not replace a working login or App component without merging its existing routes.

## Backend connection

This is frontend-only: sample counts/cases are from Figma, no API calls or authentication are included. Confirmed decisions exist only in React memory and reset on refresh. Outcome options are illustrative and should be aligned with the agreed university procedure.

Replace demo data with authorized Laravel responses. Submit validated decisions to Laravel before displaying a real success message. Enforce role permissions on the backend, fetch case evidence securely, and wire logout to your authentication flow. Frontend routes do not provide access control.

Messages, Reports, My profile and Sign out show explicit integration notices because those screens/authentication were outside the requested scope. Cases other than the reopened Dean case open a demo summary; page 15 is specifically for FOS-G-2026-0138. No evidence contents were invented.

## Production

```sh
npm run build
npm run preview
```

Deploy `dist` to your web server. Hash routing does not require server-side route rewrites. The app assumes deployment at the domain root.
