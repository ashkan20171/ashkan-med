# Stage 31 — Role-Based Access Control

## Delivered
- Added local-first RBAC service with default roles and customizable roles.
- Added per-module view/create/edit/delete permissions.
- Added user role assignment, account activation state, and branch scope.
- Added access management UI at `#/access`, `#/permissions`, and `#/roles`.
- Extended protected routes to check account status and selected module permissions.
- Added tests for role defaults, permission checks, branch restrictions, inactive users, role deletion constraints, and duplicate emails.

## Important security boundary
This is a frontend demonstration and local browser persistence only. It is not a security boundary. Production authorization must be enforced by the ASP.NET Core API on every request, with server-side identity, claims/policies, tenant/branch scoping, and audit logging. Client-side permissions only control navigation and presentation.
