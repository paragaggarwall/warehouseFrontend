# Warehouse management system

A warehouse application for a 5x5 floor: columns A-E, rows 1-5. A1 is the transfer
point and the other 24 locations hold one pallet each. Technicians load and unload
pallets, auditors inspect occupancy and seven days of history, and admins also manage
users.

This repository is the **React and TypeScript frontend** and holds the project
documents. The **Django REST Framework API** is a separate repository.

## Links

| | |
| --- | --- |
| UI repository | <https://github.com/paragaggarwall/warehouseFrontend> |
| API repository | <https://github.com/paragaggarwall/warehouseBackend> |
| API setup README | <https://github.com/paragaggarwall/warehouseBackend/blob/master/README.md> |
| Hosted UI | <https://warehouseui.paragaggarwall.com> |
| Hosted login | <https://warehouseui.paragaggarwall.com/login> |
| Hosted API | <https://warehouseapi.paragaggarwall.com> ([health](https://warehouseapi.paragaggarwall.com/health/)) |
| Design | [DESIGN.md](DESIGN.md) |
| AI usage | [AI_USAGE.md](AI_USAGE.md) |

## Demo accounts

| Username | Role |
| --- | --- |
| `demo_admin` | Admin |
| `demo_auditor` | Auditor |
| `demo_technician` | Technician |

Hosted passwords are supplied in the submission form and are not stored in either
repository. Locally, you choose the passwords when seeding the API.

## Pages

| Page | Roles | Shows |
| --- | --- | --- |
| Map | all | Floor grid, pallet details; load and unload for technicians and admins |
| Shuttle | all | Identifier, status, battery |
| Dashboard | auditor, admin | Counts, 7-day chart, pallets in stock, recent movements |
| Users | admin | Create users, change roles, set passwords, remove access |

## Supported runtimes

- Frontend: Node.js 22.12 or newer.
- API: Python 3.12.

## Run locally

### 1. API

```bash
git clone https://github.com/paragaggarwall/warehouseBackend
cd warehouseBackend
python3.12 -m venv .venv
source .venv/bin/activate          # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Demo accounts: your own passwords, 12-128 characters without spaces
export EVAL_ADMIN_USERNAME=demo_admin
export EVAL_ADMIN_PASSWORD='<password>'
export EVAL_AUDITOR_USERNAME=demo_auditor
export EVAL_AUDITOR_PASSWORD='<password>'
export EVAL_TECHNICIAN_USERNAME=demo_technician
export EVAL_TECHNICIAN_PASSWORD='<password>'

python manage.py migrate --noinput
python manage.py seed_demo
python manage.py runserver 127.0.0.1:8000 --noreload
```

On Windows, create the environment with `py -3.12 -m venv .venv`. In PowerShell, set
variables with `$env:EVAL_ADMIN_USERNAME="demo_admin"` instead of
`export`.

`seed_demo` can be run again: it updates the three accounts and adds sample history
only when there are no pallets.

### 2. Frontend

```bash
git clone https://github.com/paragaggarwall/warehouseFrontend
cd warehouseFrontend
npm install
npm start
```

Open `http://127.0.0.1:5173` and sign in with a demo account.

| Command | Does |
| --- | --- |
| `npm start` | Development server |
| `npm test` | Playwright end-to-end tests (see below) |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production build in `dist/`; needs `API_BASE_URL` |

## Environment variables

Frontend:

| Name | Default | Purpose |
| --- | --- | --- |
| `API_BASE_URL` | `http://127.0.0.1:8000` | API address; fixed into a production build |
| `VITE_API_BASE_URL`, `REACT_APP_API_BASE_URL` | none | Same; take priority, in this order |
| `HOST` | `127.0.0.1` | Development server host |
| `PORT` | `5173` | Development server port |

Real environment variables take priority over a `.env` file (see `.env.example`).
The API's `CORS_ALLOWED_ORIGINS` must include the address you open the UI on. All API
variables are listed in the
[API README](https://github.com/paragaggarwall/warehouseBackend/blob/master/README.md).

## Tests

The tests drive a real browser against your **running** local UI and API. They do not
start servers. They create and change data, so do not point them at the hosted demo.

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

30 November 2026, Ubuntu 24.04, Node 22.23.5, fresh clones (UI `e0f9ebe`, API
`507498f`) with SQLite: **8 passed** (34.2s), and 8 passed again on a second run.
The API's 55 Django tests also passed.

No tests were failing or skipped in these runs. Later commits change documentation
only.

## Known limitations

**Hosted demo**

- The first request after a quiet period can be slower while the API and database
  start.
- Sample history is dated from the first setup and is not moved forward, so the chart
  becomes flat after about a week without new activity.
- Anyone signed in as admin can change or remove the other demo accounts. Redeploying
  the API restores the three demo accounts and their passwords.
- The login rate limit is approximate, because each serverless instance counts
  separately.

**Application**

- No moving or editing of pallets; users cannot change their own password.
- Removed users cannot be restored, and their usernames cannot be reused.
- Shuttle values are display only.
- The session token is kept in `localStorage` (see [DESIGN.md](DESIGN.md)).

**Testing**

- Chromium only; Firefox and Safari are untested. The phone test uses a 375x667
  browser window.
- Not covered by Playwright: the out-of-date warnings during an API outage, an open
  session picking up a role change without a reload, and form validation messages.
- The dashboard test compares past days with the API's own figures. Day-boundary
  calculation is covered by the API's Django tests.

## Deployment

The frontend is a static build on Vercel. `API_BASE_URL` is set in the project's
environment variables before building, and `vercel.json` serves `index.html` for page
addresses such as `/dashboard`. API deployment is described in the API README.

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

## Libraries and attribution

- Frontend: React, React Router, Redux Toolkit (RTK Query), Headless UI, Recharts,
  Tailwind CSS, Vite and TypeScript; Playwright for tests.
- API: Django, Django REST Framework, django-rest-knox, django-cors-headers,
  dj-database-url, psycopg and Gunicorn.
- Fonts: Barlow and Barlow Semi Condensed, bundled through Fontsource (SIL Open Font
  License).

No application template or earlier project was used as a starting point.
