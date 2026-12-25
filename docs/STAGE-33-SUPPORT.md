# Stage 33 — Patient Support & Complaints

## Delivered
- Ticket creation with category, priority, subject, and description.
- Ticket ownership scoped to the signed-in patient in the local demo service.
- Threaded replies, staff assignment, status and priority management.
- Patient feedback after a ticket is closed.
- Admin/staff support queue and patient self-service list.
- Audit events for ticket creation, replies, and status changes.
- Routes: `#/support`, `#/tickets`, `#/helpdesk`.

## Limitations
- Data is stored in browser LocalStorage and is not shared across devices.
- Attachments, email/SMS notifications, SLA timers, and server-side authorization are not implemented in this frontend stage.
- Production must enforce ownership, roles, branch scope, and audit records in the API. Avoid storing clinical or highly sensitive data in support tickets unless proper privacy and retention controls are in place.
