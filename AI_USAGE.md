# AI usage

## Tool

Claude (Anthropic), used as a conversational coding agent with its own Linux
workspace.

## Who did what

**My part**

- Directed the work stage by stage and approved the build plan, including Headless UI.
- Chose Tailwind CSS with RTK Query for the frontend.
- Set up and ran both applications on Windows, and ran tests (details below).
- Committed and pushed the work to GitHub.
- Chose the hosting, deployed both applications on Vercel, configured the custom
  domains in Cloudflare and the environment variables, and rotated the hosted
  passwords.

**Claude's part**

Drafted the specification and build plan, wrote the application code, Django tests,
Playwright tests, deployment configuration and documentation, ran checks in its
workspace, and helped diagnose setup and deployment errors from the output and
screenshots I shared.

## Tasks supported

| Stage | Work |
| --- | --- |
| Planning | Requirements, data model, permissions, build order |
| API | Sign-in and roles, stock operations, dashboard, user administration, seed data, tests |
| UI | Sign-in, map, dialogs, shuttle, dashboard, user administration, mobile layout |
| Testing | Playwright suite and fixtures |
| Deployment | Vercel configuration, environment variables, CORS and domain problems |
| Documentation | READMEs, design notes and this file |

## How outputs were checked

**By Claude, on Linux with Chromium**

- API: 55 Django tests on SQLite and on PostgreSQL 16 during the API stage.
- Simultaneous requests: 10 parallel loads into one location gave one success and
  nine `409` responses; unload, duplicate pallet number and duplicate username were
  checked the same way.
- The Postman collection was run with Newman (16 requests, no failures).
- UI: scripted browser checks at desktop, 375 px and 320 px widths.
- Test usefulness: five faults were introduced on purpose (slow map polling, auditor
  allowed to load, unload not checking stock, password reset keeping sessions, history
  shifted by a day). Each made at least one Playwright test fail.
- Before deployment: the build command and API were rehearsed against PostgreSQL
  behind a transaction-mode connection pooler.
- Final review, 30 November 2026, fresh clones of API `507498f` and UI `e0f9ebe`:
  setup from `evaluation.json` (seeding twice), random passwords, non-default ports,
  8 of 8 Playwright tests passing on two runs, no test password found in the output,
  report or server logs, 55 Django tests passing on SQLite, type check and production
  build passing.

**By me**

- Ran the first-stage Django tests on Windows (18 passed).
- Ran the Playwright suite on Windows on 29 November 2026 (8 passed).
- Tried the API in Postman.
- Ran the applications locally, and used the hosted API from my local UI.

## Corrections and verification examples

1. A trial showed that Playwright prints a typed password when filling a field fails,
   and can save it in a failure snapshot. Password fields now go through a helper that
   hides the value, and snapshots and traces are off. A forced failure was then
   searched for passwords.
2. A browser check found that a dialog wrapper had no size, so the dialog was treated
   as hidden. The wrapper was changed to cover the screen.
3. At 320 px the word "Occupied" overflowed the map cells, and success messages
   covered buttons. Both layouts were changed.
4. The first hosted build stopped because the secret key was not set. The settings
   check that requires it behaved as intended.
5. Requests from my local UI to the hosted API failed with a CORS error. The
   preflight response had no `Access-Control-Allow-Origin` header, and the cause was a
   missing environment variable on the hosted API.
6. Review found that I had added the hosted UI address to the local-only CORS default,
   where it has no effect when hosted, and committed an empty `package-lock.json` to
   the API. Both were reverted.

## Remaining uncertainty

- Automated browser testing used Chromium only. Firefox and Safari are untested.
- The last completed Django test run on PostgreSQL was before the hosting settings
  changed. The later runs used SQLite.
- The Playwright suite has not been run against the hosted services, because it
  changes data.
- Simultaneous changes were tested with small bursts, not load testing.
- Dependencies have not had a separate security audit.
- On serverless hosting, the login rate limit is approximate.
