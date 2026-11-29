# warehouse-ui

React and TypeScript frontend for the warehouse management application. The API is a
separate Django repository (`warehouse-api`); see its README for setup.

**Status: in progress.** All screens work. The Playwright tests, hosting and the
project documents are not done yet.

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

## Libraries

React, React Router, Redux Toolkit (RTK Query), Headless UI, Recharts, Tailwind CSS,
Vite and TypeScript. The Barlow and Barlow Semi Condensed fonts are bundled through Fontsource
(SIL Open Font License).
