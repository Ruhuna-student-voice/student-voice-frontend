<<<<<<< HEAD
# Student Voice — simple React + Tailwind frontend

Pages 11 (Deputy Proctor), 12 (Dean), and 15 (Dean decision and reopening review), based on the supplied Figma design.

## Start the project

1. Extract the ZIP.
2. Open the `student-voice-simple` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
npm run dev
```

`npm start` also works. Use Node.js 20.19+ or 22.12+.

Open these addresses (replace 5173 if Vite prints a different port):

| Screen | URL |
|---|---|
| Deputy Proctor | http://localhost:5173/#/deputy-proctor |
| Dean | http://localhost:5173/#/dean |
| Dean decision | http://localhost:5173/#/dean/decision |

Select the second case on the Dean page and click **Open assigned case** to reach the decision page. With no selection, the button asks you to select a case. Other cases show a simple message identifying the case.

## Small project structure

| File | What it does |
|---|---|
| src/main.jsx | Starts React and loads the fonts and CSS. |
| src/App.jsx | Lists the three routes with React Router. |
| src/pages/DeputyProctor.jsx | Page 11, its example cases and selection handler. |
| src/pages/Dean.jsx | Page 12, its example cases and navigation handler. |
| src/pages/DeanDecision.jsx | Page 15, form inputs, validation and confirmation. |
| src/components/Sidebar.jsx | Shared university logo and staff navigation. |
| src/components/Button.jsx | Small reusable styled button. |
| src/index.css | Tailwind import, theme colors and basic global styles. |
| public/assets/ruhuna-logo.png | Local 165 × 165 university logo. |
| vite.config.js | Enables Tailwind v4 in Vite. |

## Why this version is simpler

- Each page has its own clearly named component.
- No shared Dashboard with a `dean` flag and nested role checks.
- No manually managed hashchange event or routing effect.
- Case data is an array of objects inside each dashboard file. Each object contains its own type and status.
- Selecting a case stores the case object, rather than an array index.
- Statistics are written directly in JSX.
- Functions such as `openCase` and `handleSubmit` contain the interaction logic.
- Form inputs have separate `useState` values.
- `window.confirm` provides a simple review step instead of a custom modal component.

Some dashboard markup is intentionally repeated so each page is easy to read independently. You can extract shared components once you are comfortable with React.

## Learning order

Read main.jsx → App.jsx → DeputyProctor.jsx → Dean.jsx → DeanDecision.jsx → Sidebar.jsx → Button.jsx → index.css.

`useState` remembers a value and updates the screen when it changes. `.map()` renders a row for each case. `onClick` runs a function on a button click. `useNavigate` opens another route. `event.preventDefault()` prevents a form submission from refreshing the browser. Tailwind classes in `className` control the appearance.

## Connect to your team's frontend

Copy the page and component files, logo, and theme definitions into your existing project. Merge the routes into your current App.jsx; do not overwrite your teammates' routes. If the team already uses BrowserRouter, keep that router and add the three Route elements. Do not nest HashRouter inside BrowserRouter. With BrowserRouter, the page URLs have no # and the production server must serve index.html for frontend routes.

Dependencies used: react, react-dom, react-router-dom, @fontsource/manrope, vite, tailwindcss, @tailwindcss/vite. Font imports are in main.jsx. This is Tailwind v4; do not paste its @theme configuration directly into a Tailwind v3 setup.

## Demo scope

This is frontend only. Counts and cases are examples from Figma; counts are not calculated from the three visible cases. No login, logout, API, database persistence, real messaging, or evidence downloads are implemented. Navigation for out-of-scope pages displays an honest notice. The university's actual decision options should replace the example options in the form.

The decision form requires all three fields, rejects whitespace-only explanations, shows a browser confirmation with all entered values, and displays a demo success message only after confirmation. Cancel leaves the form unchanged. Refreshing or leaving the page loses the form values. Connect Laravel before using this with real cases; enforce roles and authorization on the backend.

## Production build

```bash
npm run build
npm run preview
```

Deploy the generated dist folder at the domain root. HashRouter avoids server route rewrite requirements. Source code is included; node_modules and dist are intentionally omitted from this ZIP.
=======

