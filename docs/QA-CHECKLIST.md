# Ashkan Med — Stage 25 Frontend Quality & Navigation

## Changes in this stage
- Added a dependency-free automated test suite for hash-route normalization (`npm test`).
- Normalized route paths consistently: empty/root hashes, missing leading slash, duplicate separators, trailing slash and query strings.
- Avoided redundant navigation when the requested route is already active.
- Improved the signed-in home header: authenticated users now see a direct link to their role dashboard and a sign-out action; guests see the sign-in action.
- Added an accessible label to the language switch.
- Kept the project frontend-only as requested; no backend or database integration was started.

## Automated checks
Run:

```bash
npm test
npm install
npm run build
```

The route tests use Node's built-in test runner and do not require installing packages. A production build still requires installing the Vite/React dependencies.

## Manual smoke-test checklist
1. Open the home page as a guest; verify sign-in is visible.
2. Sign in with each demo role; verify the role dashboard shortcut and sign-out action.
3. Open routes with and without trailing slashes and query strings.
4. Verify unauthorized roles are redirected to the access message.
5. Verify language direction, theme, settings persistence and mobile navigation.
6. Re-test booking, records, billing, messaging, insurance, prescriptions, telemedicine, lab, pharmacy, reports and help flows.

## Known limitations
- Demo data remains in browser LocalStorage.
- Client-side role checks are UX controls, not security boundaries.
- Authentication, clinical data, prescriptions, payments, telemedicine and notifications are not connected to production services.
- `latest` dependency ranges remain in package.json; generate and commit a lockfile after a successful install in the target development environment for reproducible builds.
- No production build or browser-based E2E run is claimed for this stage unless completed separately.

## Stage 26 — Role-aware dashboards
- [x] Patient dashboard includes personal appointment history, booking entry point, records, billing, insurance, prescriptions, messaging, laboratory and settings shortcuts.
- [x] Booking records now capture the signed-in demo user's ID and email for dashboard ownership filtering.
- [x] Doctor dashboard exposes clinical workflow shortcuts and appointment overview.
- [x] Admin dashboard shows system-wide appointment and successful-payment KPIs.
- [x] Reception dashboard remains a dedicated operational view.
- [x] Empty states and responsive dashboard styles added.
- [ ] Verify all workflows against a running browser and real backend before production use.

## Stage 27 — appointment lifecycle
- [x] Active appointments cannot share the same doctor/date/time slot in the local demo store.
- [x] Cancelled appointments release their time slot.
- [x] Rescheduling validates the target slot before saving.
- [x] Patient portal exposes cancel and reschedule actions for the signed-in patient's appointments.
- [x] Reception walk-in appointments use the same availability validation as online bookings.
- [x] Node test suite passes (8 tests).
- [ ] Browser end-to-end testing and production build remain pending until dependencies can be installed.

Note: LocalStorage validation is suitable for this frontend demonstration only. It is not atomic across devices/tabs and is not a substitute for server-side transactional booking and authorization. The Backend phase must enforce slot uniqueness on the server/database.

## Stage 27 — appointment lifecycle
- [x] Active appointments cannot share the same doctor/date/time slot in the local demo store.
- [x] Cancelled appointments release their time slot.
- [x] Rescheduling validates the target slot before saving.
- [x] Patient portal exposes cancel and reschedule actions for signed-in patient appointments.
- [x] Reception walk-in appointments use the same availability validation as online bookings.
- [x] Node test suite passes (8 tests).
- [ ] Browser end-to-end testing and production build remain pending until dependencies can be installed.

Note: LocalStorage validation is suitable for this frontend demonstration only. It is not atomic across devices/tabs and is not a substitute for server-side transactional booking and authorization. The Backend phase must enforce slot uniqueness on the server/database.

## Stage 28 — Doctor working schedule
- [x] Weekly working days can be configured per doctor.
- [x] Opening/closing hours, break period, visit duration, and per-slot capacity are persisted in browser storage.
- [x] Break-overlapping appointment slots are excluded.
- [x] Weekly non-working days and exception closure dates produce no available slots.
- [x] Appointment availability uses the configured schedule and capacity.
- [x] Doctor schedule route is restricted to doctor/admin roles in the frontend.
- [x] Automated unit tests cover slot generation, weekly availability, closure dates, capacity, and invalid ranges.
- [ ] Cross-device consistency and atomic capacity enforcement require the planned backend/database integration.

## Stage 29 — Clinic resources and room allocation

- Added a role-protected `/resources` (alias `/rooms`) workspace for administrators and reception staff.
- Added room CRUD with clinic association, room type, capacity, equipment list, and active/inactive state.
- Added room allocation records with date/time, optional appointment reference, doctor, and patient labels.
- Prevented two active allocations for the same room/date/time; allowed an existing appointment allocation to be updated.
- Prevented deleting rooms that still have active allocations; added allocation release.
- Added clinic filter, text search, summary counters, responsive layout, and global search entry.
- Automated tests: 18 passed, 0 failed (`npm test`).
- Build not verified: `vite` is not installed in the current environment (`npm run build` reports `vite: not found`). Install dependencies with `npm install` before running the production build.
- Persistence remains browser LocalStorage and is not suitable for cross-device coordination or transactional concurrent booking. Server-side validation and database constraints are required in the backend phase.


## Stage 31 — RBAC
- [x] Custom role definitions and module-level view/create/edit/delete permissions
- [x] User role assignment, activation/deactivation, and branch scope UI
- [x] Protected route checks for inactive accounts and configured module permissions
- [x] Automated authorization-service tests (8 new tests)
- [ ] API-side authorization and database persistence (deferred to backend)


## Stage 32 — Audit trail
- [x] Local audit event service and event metadata
- [x] Authentication, appointment, and access-administration event hooks
- [x] Admin-only activity history with filters and CSV export
- [x] Sensitive/clinical fields excluded from operational change diffs
- [x] Automated audit-service tests (6 new tests)
- [ ] Tamper-resistant server-side audit storage (deferred to backend)


## Stage 33 — Support desk
- [x] Patient ticket creation and ownership scoping
- [x] Staff queue, assignment, priority, and status management
- [x] Threaded replies and closed-ticket behavior
- [x] Patient satisfaction rating after closure
- [x] Audit integration and global search route
- [x] Automated support-service tests (7 new tests)
- [ ] Attachments, notifications, SLA automation, and server-side enforcement (future/backend)
