# Stage 32 — Audit Log

## Delivered
- Local audit event service with actor, timestamp, action, module, entity reference, and branch metadata.
- Event hooks for authentication, appointment creation/update, and role/user administration.
- Admin-only audit screen with date, user, action, module, and text filters.
- CSV export and local retention capped at 2,000 events.
- Operational change diffs are restricted to a small allowlist; personal and clinical fields are excluded.

## Production requirements
Local browser storage is editable and device-local. Production audit records must be written by the API, use server timestamps and authenticated actor IDs, enforce append-only permissions, and be protected with retention, backup, access monitoring, and appropriate privacy controls.
