# Design

## Interpretation of the brief

- The floor is a fixed 5x5 grid. A1 is only a transfer point, so it is not stored as a
  location and the database cannot place a pallet there. The other 24 locations hold
  one pallet each.
- A **pallet record is one stay in the warehouse**, from load to unload. Unloading
  fills in the unload time and user. The record is kept, so one table answers both
  "what is here now" and "what was here then".
- Operations complete immediately. The shuttle's identifier, status and battery are
  stored values for display. Its status does not block loading or unloading, because
  nothing in this application changes it.
- Pallet numbers and barcodes must be unique **among pallets in stock**. A returning
  pallet can reuse both after it has been unloaded.
- One warehouse, one shuttle, synthetic data.

## Architecture

```
Browser (React, RTK Query)
   |  HTTPS, JSON, "Authorization: Token <token>"
Django REST Framework API
   views (HTTP, permissions) -> serializers (input) -> services (rules) -> models
   |
SQLite (local) or PostgreSQL (hosted)
```

The two applications are separate repositories and deployments. The API allows only
configured browser origins (CORS). It uses no cookies, so it has no session or CSRF
middleware.

In the API, `accounts` covers sign-in, roles and user administration, and `warehouse`
covers the map, shuttle, stock operations and dashboard. Views stay thin; rules and
database work are in `services.py`.

In the UI, each feature folder holds its pages and API requests. Server data lives in
the RTK Query cache. The only other client state is the session token and the success
notices.

## Data

| Table | Main fields | Relationships |
| --- | --- | --- |
| User | username, password hash, role, active flag | Loads and unloads pallets |
| StorageLocation | code, column, row | Has many pallet stays, at most one in stock |
| Pallet | number, barcode, item, quantity, load and unload time and user | Belongs to a location and to users |
| Shuttle | code, status, battery percent | None |
| Auth token (django-rest-knox) | token hash, expiry | Belongs to a user |

The database enforces the important rules, not only the application:

- One in-stock pallet per location, per pallet number and per barcode (partial unique
  constraints).
- Quantity from 1 to 100,000; battery at most 100; valid role and shuttle status.
- Unload time and unload user are set together, and not before the load time.
- Usernames are unique regardless of letter case.
- Locations and users referenced by pallets cannot be deleted.

Migrations create the 24 locations and the shuttle. `seed_demo` creates the demo
accounts and sample history.

## Permissions

| Action | Admin | Auditor | Technician |
| --- | --- | --- | --- |
| Map, pallet details, shuttle | yes | yes | yes |
| Load and unload | yes | no | yes |
| Dashboard | yes | yes | no |
| User administration | yes | no | no |

The API checks the role on every request (`accounts/permissions.py`). Authentication
is required by default, so a new endpoint is private unless it opts out. The UI hides
what a role cannot use and shows "No access" for a direct link, but this is a
convenience; the API is the protection.

## Workflows

**Sign-in.** The API returns a random token that lasts 12 hours and stores only its
hash. Sign-out revokes that session only. A `401` response signs the browser out.
Login attempts are limited per username.

**Load.** The dialog checks the input for quick feedback; the API applies the same
rules and has the final say. The API inserts the pallet first and lets the unique
constraints decide. Checking "is it free?" before inserting would let two people pass
the check together. A rejected insert returns `409` naming the clashing field, and the
dialog keeps what was typed.

**Unload.** The request names a **pallet**, not a location, so an out-of-date screen
cannot remove a newer pallet in the same place. One conditional update marks it
unloaded; a second attempt changes nothing and returns `409`.

**Seeing other people's changes.** The map and dashboard poll every 3 seconds, which
leaves room within the 5-second requirement. The shuttle page polls every 5 seconds.
After the user's own load or unload, successful or not, the data is fetched again.

**User administration.** Admins create auditors and technicians, change their roles,
set passwords and remove access.

- Removing access deactivates the account and ends its sessions. The row remains so
  history still names who moved stock. The username cannot be reused.
- Admin accounts cannot be demoted or removed, so the application cannot lose its
  last admin. Their passwords can be set.
- Setting a password ends that user's sessions.
- An open browser learns of a role change within about 15 seconds. The API applies it
  to the next request immediately.

## Validation

| Field | Rule |
| --- | --- |
| Pallet number | 1-32 letters, digits, `-`, `_`; stored in upper case |
| Barcode | 4-64 characters without spaces; case kept |
| Item name | 1-120 characters |
| Quantity | Whole number, 1-100,000 |
| Destination | An existing storage location; A1 is rejected |
| Username | 3-150 characters: English letters, digits, `@ . + - _` |
| Password | 12-128 characters without whitespace |

## Failure handling

| Situation | Behaviour |
| --- | --- |
| Two people load the same location | One succeeds; the other gets `409` and chooses again |
| Chosen location fills while the dialog is open | The dialog says so before submitting |
| Pallet already unloaded | Message in the dialog; the confirm button is disabled once the map shows it |
| No response, or a server error, during a change | The UI says the outcome is unknown and asks the user to check the map before retrying |
| A load succeeded but the response was lost | A retry is rejected as already in stock, so stock is not duplicated |
| A refresh fails | Old data stays on screen with its time and a warning |
| Session expired or revoked | Returns to sign-in |
| Server is slow to wake | Sign-in waits up to 90 seconds |
| On Vercel without a database URL, or hosted without a secret key | The API refuses to start |

## The historical chart

The chart shows **today and the six days before it**, in `Asia/Kolkata`.

- A past day's *occupied* value is the number of pallets in stock **at the end of that
  day**. *Free* is 24 minus occupied.
- Today's value is the occupancy **now**.
- A pallet loaded and unloaded on the same past day does not appear in that day's bar.

Values are calculated from the pallet records when requested, so history and current
state come from the same data. There is no separate snapshot table.

`seed_demo` adds 14 synthetic stays (10 still in stock) dated relative to the first
run, giving 6, 7, 7, 8, 9, 10, 10. It adds them only when there are no pallets, and
does not move them forward later. Without new activity, the chart becomes flat after
about a week.

## Trade-offs

| Decision | Benefit | Cost |
| --- | --- | --- |
| Polling instead of WebSockets | Simple; works on serverless hosting | Repeated requests, up to a few seconds of delay |
| History calculated from stays | Cannot disagree with current stock; no scheduled job | One count query per day shown; relies on records not being edited |
| Token in `localStorage` | Simple across two domains; survives reloads; no CSRF exposure | A cross-site scripting flaw could read it. An HttpOnly cookie would resist that but needs CSRF protection and same-site hosting decisions |
| Login limit keyed on username | Client address headers can be spoofed | Someone can temporarily block another user's sign-in |
| Limit counts held in memory | No extra service | Only approximate on serverless hosting |
| Deactivate instead of delete | History stays complete | Usernames cannot be reused |
| SQLite locally, PostgreSQL hosted | Meets the local requirement; durable hosting | Two database engines to keep compatible |

## Deferred work

- Moving a pallet between locations, or correcting its details.
- Users changing their own password (only admins can set passwords).
- Restoring a removed user, and an audit log of administrator actions.
- Search and paging for users and movements.
- Shuttle status updates or hardware integration.
- A shared store for login rate limits.
- Continuous integration, monitoring and error reporting.
- Tests in Firefox and Safari.
