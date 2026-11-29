# warehouse-ui

React and TypeScript frontend for the warehouse management application. The API is a
separate Django repository 
[warehouseBackend](https://github.com/paragaggarwall/warehouseBackend); see its
[README](https://github.com/paragaggarwall/warehouseBackend/blob/master/README.md) for setup.; see its README for setup.

**Status: in progress.** All screens and the Playwright tests work. Hosting and the
design and AI usage documents are not done yet.

| Page | Roles | Shows |
| --- | --- | --- |
| Map | all | Floor grid, pallet details; load and unload for technicians and admins |
| Shuttle | all | Identifier, status, battery |
| Dashboard | auditor, admin | Counts, 7-day chart, pallets in stock, recent movements |
| Users | admin | Create users, change roles, set passwords, remove access |

## Requirements

Node.js 22.12 or newer.

## Run locally

Start the API first, on `http://127.0.0.1:8000`, with demo accounts seeded. Then:

```bash
npm install
npm start
```

Open `http://127.0.0.1:5173` and sign in with a demo account (`demo_admin`,
`demo_auditor` or `demo_technician`) and the password you set when seeding the API.

| Command | Does |
| --- | --- |
| `npm start` | Development server |
| `npm test` | Playwright end-to-end tests (see below) |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production build in `dist/`; needs `API_BASE_URL` |

## Environment variables

| Name | Default | Purpose |
| --- | --- | --- |
| `API_BASE_URL` | `http://127.0.0.1:8000` | API address |
| `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL` | none | Same; take priority, in this order |
| `HOST` | `127.0.0.1` | Development server host |
| `PORT` | `5173` | Development server port |

Real environment variables take priority over a `.env` file (see `.env.example`).
The API's `CORS_ALLOWED_ORIGINS` must include the address you open the UI on.

## Tests

The tests drive a real browser against your **running** UI and API. They do not start
servers.

1. Start the API with seeded demo accounts, then start the UI with `npm start`.
2. Give the tests the same six `EVAL_*` values the API was seeded with: set them in
   the shell, or copy `.env.example` to `.env` and fill them in (`.env` is ignored by
   Git; shell values take priority).
3. Run:

```bash
npx playwright install chromium   # once per machine
npm test
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `EVAL_{ADMIN,AUDITOR,TECHNICIAN}_USERNAME` / `_PASSWORD` | none | Demo accounts |
| `UI_BASE_URL` or `BASE_URL` | `http://127.0.0.1:5173` | UI under test |
| `API_BASE_URL` | `http://127.0.0.1:8000` | API under test |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | `playwright-report/results.json` | Full JSON report |

The API limits logins to 30 a minute per user by default. Set `LOGIN_RATE_LIMIT`
higher on the API if you run the suite many times in quick succession.

### What is covered

| Test | Checks |
| --- | --- |
| Load and unload | Form sign-in, load, details, unload, API agrees, sign-out revokes the token |
| Conflicts | Duplicate number and barcode, location taken mid-dialog, double unload; input kept, nothing changed |
| Second session | A load and an unload appear within 5 seconds without a reload |
| Auditor read-only | No stock buttons or user page; the API returns 403; technician has no dashboard; visitors get 401 |
| User lifecycle | Create, sign in, change role, reset password, remove access; old tokens stop working |
| Shuttle | All three roles see the values the API returns |
| Dashboard | Counts match the map, seven consecutive days, a new pallet changes only today |
| Phone (375x667) | Grid fits the width, dialog is usable, load and unload |

### Test data

Tests run one at a time because they share one warehouse. Each picks free locations
(at least 3 must be free), uses unique pallet numbers and unloads its pallets
afterwards, even after a failure. Unloaded test pallets remain in movement history,
and the user test leaves a removed `e2e-...` account.

Passwords come only from the environment. To keep them out of logs and reports,
traces and failure page snapshots are off, and password fields are filled through a
helper that hides the typed value.

### Recorded results

29 November 2026, Windows, Playwright 1.63.0 (Chromium), local UI and API:

```
  ✓ auditor is read-only, in the screens and in the API
  ✓ admin creates a user, changes role and password, then removes access
  ✓ technician signs in, loads a pallet, inspects it and unloads it
  ✓ conflicting loads and repeated unloads are rejected and change nothing
  ✓ another session sees a load and an unload within five seconds
  ✓ every role sees the shuttle values stored by the API
  ✓ dashboard matches the map, covers seven days and updates live
  ✓ on a phone: technician can sign in, read the map, load and unload

  8 passed (50.3s)
```

### Known gaps

- Chromium only; no Firefox, Safari or physical phone.
- Not covered: the out-of-date warnings during an API outage, an open session picking
  up a role change without a reload, and form validation messages.
- The dashboard test compares past days with the API's own figures. Day-boundary
  calculation is covered by the API's Django tests.

## Source layout

| Folder | Contents |
| --- | --- |
| `src/api` | Base request setup, response types, error reading |
| `src/app` | Redux store and typed hooks |
| `src/features/auth` | Sign-in, session, role checks |
| `src/features/map` | Floor grid, dialogs, map requests |
| `src/features/shuttle` | Shuttle status page |
| `src/features/dashboard` | Dashboard and chart |
| `src/features/users` | User administration |
| `src/components` | Shared layout, table, buttons, dialog, messages |
| `e2e` | Playwright tests; `e2e/support` holds fixtures and helpers |

## Libraries

React, React Router, Redux Toolkit (RTK Query), Headless UI, Recharts, Tailwind CSS,
Vite and TypeScript; Playwright for tests. The Barlow and Barlow Semi Condensed fonts are bundled through Fontsource
(SIL Open Font License).
