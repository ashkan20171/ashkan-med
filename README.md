# Ashkan Med

A Persian-first, RTL-ready medical appointment discovery and clinic management frontend built with React and Vite.

## Stage 17 — Electronic Prescriptions

- Doctor/admin prescription creation with patient, issue date, diagnosis and notes.
- Multiple medication lines with dose, frequency, duration, quantity and instructions.
- Patient-scoped prescription list and doctor-wide demo list.
- Prescription detail view, print action, and demo completion/cancellation states.
- Local browser persistence using the existing storage utility.
- Safety notice clarifying that all medication data is illustrative and not a valid prescription.

## Stage 16 — Insurance Management

- Insurance provider directory with add/activate/deactivate actions.
- Patient policy registration, validity dates, coverage percentage and coverage ceiling.
- Reimbursement claim submission with estimated coverage calculation and demo review actions.
- Local browser persistence through the existing storage utility.
- Responsive Persian-first interface with English labels for primary navigation and notices.
- Explicit demo-data and coverage-estimate disclaimer.

## Stage 15 — Smart Doctor Recommendations

- Preference-based doctor matching by specialty, city, visit mode and budget.
- Transparent match reasons and configurable ranking priorities.
- Locally saved recommendation preferences (demo only).
- Responsive, light/dark-aware interface.
- Clear safety notice: recommendations do not diagnose, triage or prescribe.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/#/prescriptions` after signing in as a patient, doctor or admin. Insurance management is at `http://localhost:5173/#/insurance`. Recommendations remain at `http://localhost:5173/#/recommendations`.

## Important

This is a frontend prototype using mock doctor records and local browser storage. Match percentages are illustrative ranking scores, not clinical quality measures. Authentication, real availability, location-aware ranking, verified reviews, privacy controls and production persistence require a backend and appropriate security review. No real AI model is connected in this stage.


## Stage 18 — Telemedicine (Frontend demo)

- Schedule online consultation sessions with date, time, duration and audio/video preference.
- Upcoming sessions and consultation history.
- Demo consultation room with local UI controls for microphone/camera state.
- Session chat and clinician notes stored in browser LocalStorage.
- Finish or cancel a session and persist its status.
- Responsive Persian-first interface with English language context support.

**Demo limitation:** the room is a frontend simulation. It does not access a camera or microphone, establish WebRTC/video calls, send real-time messages, or connect to a healthcare provider. Do not enter real patient information.


## Stage 19 — Laboratory Management (Frontend demo)

- Laboratory test catalog with sample type, category and demo pricing.
- Clinician workflow for creating laboratory orders and selecting multiple tests.
- Sample/order lifecycle: registered, collected, processing, resulted and cancelled.
- Result entry with units, reference ranges and automatic high/low/in-range flagging.
- Patient-facing results list and reference range display.
- Browser LocalStorage persistence and demo-data disclaimer.

**Demo limitation:** no real laboratory integration, specimen barcode workflow, file upload storage, clinical interpretation, or backend synchronization is included.


## Stage 20 — Pharmacy Management (Frontend demo)

- Medicine catalog with generic name, category, form, strength, demo price and expiry.
- Stock threshold alerts and near-expiry overview.
- Stock intake/issue movements with insufficient-stock validation.
- Prescription list integration and draft medicine availability matching.
- Medicine handover request queue and demo status transitions.
- Browser LocalStorage persistence and safety disclaimer.

**Demo limitation:** prescription-to-stock matching is by display name only; no dispensing verification, drug interaction checking, barcode scanning, real pricing, inventory backend or clinical approval is included.


## Stage 21 — Reports & Analytics

- Role-aware reports for patients, doctors, staff and administrators.
- Date-range filters, appointment status breakdown and recent activity.
- Financial totals, prescription/lab indicators, clinic and pharmacy inventory summaries.
- CSV export (UTF-8 BOM) and browser print support.
- Charts are rendered with native React/CSS; no chart dependency added.
- Data remains demo/localStorage-based until the backend phase. Patient/doctor views apply basic ownership filters; this is not a security boundary.


## Stage 22 — Settings & Personalization

- Editable local profile preferences.
- Persian/English language and RTL/LTR switching, light/dark theme, Jalali/Gregorian calendar preference.
- Notification preferences for appointments, payments, prescriptions, labs, email, SMS and announcements.
- Demo security preferences for sign-in alerts and two-step verification display.
- Settings persist in browser LocalStorage. Profile/authentication and security changes are not server-backed and do not alter the authenticated identity in this frontend-only stage.


## Stage 23 — Help Center & UX Polish

- Searchable FAQ/help center with topic filters and role-neutral guidance.
- Global command search opened with Ctrl/Cmd + K or the floating search control.
- Navigation shortcuts to major modules, Help Center links in the public navigation and user portal.
- Improved focus-visible states, responsive help layouts and accessible labels/expanded states.
- Search/navigation are frontend-only; support contact and medical workflows are informational demo content.


## Stage 24 — QA & Frontend Stabilization

- Audited relative imports and route wiring.
- Fixed Settings profile initialization to restore locally saved values when reopening Settings.
- Removed a stray temporary source file.
- Added `docs/QA-CHECKLIST.md` with automated checks, manual smoke tests and explicit verification limitations.
- No backend/database was introduced; the frontend-first plan remains unchanged.


## Stage 26 updates
- Role-aware patient, doctor and administrator dashboards with relevant workflow shortcuts and appointment summaries.
- Appointment records created while signed in now retain demo user ownership metadata for patient-specific filtering.
- Added appointment persistence and tracking unit tests. Run `npm test` to execute the automated checks.

### Doctor working schedule (Stage 28)
Doctors can manage weekly working days, clinic hours, break times, appointment duration, slot capacity, and exceptional closed dates from the **برنامه کاری پزشک** section in their dashboard. Appointment slot generation uses these settings. This frontend demo stores schedules in browser LocalStorage; cross-device synchronization and transactional capacity enforcement are reserved for the backend phase.

### Stage 29 — Clinic resources

The admin and reception resource workspace is available at `#/resources` (also `#/rooms`). It supports room management, equipment metadata, clinic filtering, room allocation to an appointment/time, allocation release, and duplicate room/time conflict checks. Data is stored locally in the browser for this frontend prototype; server-side transactional enforcement is required before production multi-user use.

## Stage 30 — Human Resources

- Staff directory with create, edit, delete, branch, role, specialty, contact and active-status fields.
- Weekly shift-day selection and leave registration/removal with duplicate-date validation.
- Admin-only routes: `#/staff`, `#/employees`, and `#/hr`.
- Staff data is currently stored in browser LocalStorage for demo use. Server-side authorization, audit history, payroll, and synchronization with appointment availability require the planned backend.
- Automated coverage includes staff creation, filtering, validation, leave management, and deletion.
"# ashkan-med" 
