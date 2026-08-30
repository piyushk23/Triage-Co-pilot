# Handoff: PatientTriage.ai — Nurse-Facing Triage Dashboard

## Overview
PatientTriage.ai is an AI-powered decision-support tool for emergency-department triage nurses. It helps staff prioritize and route incoming patients using ESI (Emergency Severity Index) scoring augmented with an AI confidence layer. The dashboard covers four main workflows: a live queue of waiting patients, a new-patient intake wizard, a charge-nurse floor overview, and a HIPAA-compliant audit log.

The design is explicitly built around the "worst-case, not average" brief: safety-first bias toward escalation, age-calibrated vital ranges (pediatric / adult / geriatric), zero-history handling, deterioration monitoring, under-reporter detection, and full clinician override capability.

## About the Design Files
The files in this bundle are **design references created in HTML/React (Babel-in-browser)** — prototypes showing intended look and behavior, not production code to ship. The task is to **recreate these designs in the target codebase's existing environment** (React + Vite/Next.js, Vue, or whatever the hospital software stack uses) using its established patterns, component library, and data layer.

The included React code uses inline Babel and CDN React for zero-build prototyping — it is not the recommended production setup. A real build should use TypeScript, a proper bundler, a component library aligned with the hospital's EHR integration surface, and a real backend for the audit trail / recommendation engine.

## Fidelity
**High-fidelity (hifi)** — final colors, typography, spacing, and interactions are all specified. The developer should recreate the UI pixel-perfectly using the target codebase's existing libraries and patterns. Only the AI recommendation engine (`computeRecommendation` in `views.jsx`) is a simplified heuristic — production must replace it with a properly validated clinical model.

---

## Screens / Views

### 1. Live Queue (default view)
- **Purpose**: Triage nurse sees every waiting patient sorted by AI-assigned ESI acuity, then wait time. Deteriorating patients bubble to the top in their own section.
- **Layout**: 220px dark sidebar (nav) + main column. Main column has a 56px topbar, then filter chip row, then optional "Deteriorating" section, then "Waiting queue" section. Each patient is one full-width card.
- **Patient card** (grid: `60px 1fr auto`):
  - **Left column**: ESI badge (34×34 rounded square, color per ESI level) with severity label below
  - **Middle column**: Patient name (14px, weight 600), meta line (age · sex · MRN, 12px mono, `--ink-3`), chief complaint (13px, `--ink-2`, single-line ellipsis), vitals mini-strip (11px mono), status tags (Pediatric / Geriatric / Escalated / Watch / Zero-history / Deteriorating)
  - **Right column**: Wait time (13px mono, colored red if over ESI threshold), AI confidence bar (90px wide, 4px tall) + percentage
- **Deteriorating cards** get a pulsing red left border and a gradient background wash
- **Filter chips**: All / ESI 1–2 / Deteriorating / Pediatric / Geriatric / Zero-history — each shows a count. Active chip = dark ink background, white text.
- **Sorting rules**: deteriorating first, then ESI ascending (1 = most urgent), then arrival time ascending.

### 2. New Intake Wizard
- **Purpose**: Three-step patient intake with a **live AI recommendation preview** that updates as the nurse types.
- **Layout**: Two-column grid `1fr 380px`. Left = form panel (white card, 20px padding). Right = sticky live-recommendation card.
- **Step 1 — Identity & history**: search field ("Type to search hospital records…"), info banner ("No records found. Continuing with new chart · Consent to treatment: verbal, obtained"), name / age / sex / MRN fields, first-time-patient toggle.
- **Step 2 — Vitals**: 6 numeric fields (HR, RR, SpO₂, SBP, Temp, Pain) in two 3-column rows. When age ≤ 12: purple info banner "Pediatric-calibrated ranges active". When age ≥ 65: blue info banner "Geriatric-calibrated ranges active".
- **Step 3 — Symptoms & observations**: chief complaint textarea, 15-symptom quick-pick chip cloud, 9-item nurse-observation checklist.
- **Step indicator**: 3 side-by-side pills. Active = blue outline + tint. Done = green outline + tint. Includes a numbered circle and label.
- **Live preview panel** (right column, sticky): brand label "Live AI Recommendation", large ESI badge, confidence percentage + bar, escalation badge if applicable, plain-English summary, "To raise confidence: …" hint listing missing inputs.

### 3. Charge Nurse Dashboard
- **Purpose**: Floor overview for the charge nurse — queue depth, ESI distribution, staffing, bed capacity, system integration health.
- **Layout**: Four-column stat-card grid (`repeat(4, 1fr)`, 12px gap), then ESI distribution bar chart, then staffing stat cards, optional surge banner, then system-integration checklist.
- **Stat cards**: label (uppercase 11px), giant value (28px mono, colored by criticality), sub-text (11px mono).
- **ESI distribution**: 5 rows, each `90px 1fr 40px` grid — swatch + label, horizontal bar (colored per ESI), count.
- **Integration checklist**: 2-column grid of connected-status rows (green dot + service name + connection detail in mono).

### 4. Audit Log
- **Purpose**: HIPAA-compliant record of every AI recommendation, clinician override, deterioration alert, and patient intake.
- **Layout**: Header info card (shield icon + description + Export CSV button), then a bordered table with rows `90px 140px 1fr 140px 110px` (Time / Event badge / Detail / Patient / Clinician).
- **Event type badges**: `override` (warn/orange), `recommendation` (info/blue), `deterioration` (danger/red), `intake` (success/green) — 10px uppercase, 7px horizontal padding.

### 5. Patient Detail Drawer (opens from queue card)
- **Purpose**: Full patient record — vitals, AI reasoning breakdown, observations, history, medications, allergies, per-patient audit timeline.
- **Layout**: 560px right-anchored drawer with backdrop. Header shows ESI badge + name + meta + HIPAA-logged badge + close.
- **Recommendation card**: large ESI badge (52×52), title + escalation subtitle, PatientTriage.ai brand label, confidence row (big % + bar), escalation badge if applicable, plain-English summary (blue-tinted callout), contributing factors (name / bar / weight%), "why escalated" callout (purple), uncertainty callout (yellow), Accept / Override buttons.
- **Vitals grid**: 3-column grid, each cell shows label / value / unit / age-adjusted normal range. Cells tinted orange (abnormal) or red (critical).
- **History / medications / allergies**: mono-font strips. Allergies always red-tinted.
- **Timeline**: left-border vertical timeline of audit events specific to this patient, colored dots per event severity.

### 6. Override Modal
- **Purpose**: Capture clinician override with structured reason + free-text note for legal audit.
- **Fields**: ESI-1..5 segmented picker, radio list of 5 reason options (clinical judgment / additional info / known baseline / workflow constraint / other), optional clinical note textarea.
- **Layout**: 480px centered modal, header (title + current recommendation summary), body (form), footer (Cancel + Submit override).

---

## Interactions & Behavior

- **Queue auto-refresh**: wait times tick every 15s (`setInterval` in `App`).
- **Card click**: opens patient drawer. Backdrop click or close button dismisses.
- **Filter chips**: single-select, active state toggles the queue list content.
- **Surge toggle** (topbar): flips a boolean, generates 10 synthetic surge patients cloned from templates with reduced confidence and `hasHistory: false`. Shows a red banner in the queue view and a status message in the charge view.
- **Override flow**: Override button → modal → submit writes into `overrides` state (keyed by patient ID) and prepends an `override` event to `auditLog`. The queue card immediately re-renders with the new ESI level.
- **Intake wizard**: `computeRecommendation()` runs on every keystroke through a `useMemo` — no debounce (fast enough because the model is a simple heuristic).
- **Deterioration**: Elena Vasquez has scripted `deteriorating: true` and `vitalsInitial`. Her card gets the pulsing red bar and lives in the top section. In production this comes from a background job that re-checks vitals against ESI-level wait thresholds.
- **View persistence**: current view and surge state are saved to `localStorage` (`ptai_view`, `ptai_surge`).
- **Animations**:
  - Drawer slide-in: `slidein` keyframe, 200ms cubic-bezier(0.2, 0.8, 0.2, 1)
  - Modal: `modalin` keyframe, 200ms cubic-bezier(0.2, 0.8, 0.2, 1) + backdrop fadein 150ms
  - Deteriorating card pulse: `pulse-bar` 1.5s infinite
  - Surge toggle dot pulse: `pulse` 1.5s infinite
  - Confidence bar width transition: 500ms
  - Hover/state transitions: 120–150ms

---

## State Management

Top-level `App` component state:
- `view` — `'queue' | 'intake' | 'charge' | 'audit'`
- `surge` — boolean
- `selectedId` — currently open patient in drawer
- `filter` — active queue filter chip
- `overrides` — object keyed by patient ID: `{ newEsi, reason, note }`
- `auditLog` — array of audit events (newest first)
- `now` — ticking timestamp for wait-time calculation
- `surgePatients` — array of synthetic patients spawned in surge mode

**In production**: replace `overrides`, `auditLog`, and the patient list with a proper backend. Audit log must be write-once (WORM storage), encrypted at rest, and satisfy HIPAA §164.312(b) audit-control requirements. Recommendations should be signed and versioned so clinical accountability can trace which model version made which call.

---

## Design Tokens

### Colors (CSS custom properties, see `styles.css` `:root`)
- **Background**: `--bg` `#f7f8fa`, `--bg-elev` `#ffffff`, `--bg-sunken` `#eef0f4`
- **Ink (text)**: `--ink` `#0f1720`, `--ink-2` `#2d3743`, `--ink-3` `#5a6774`, `--ink-4` `#8892a0`
- **Borders**: `--border` `#e2e6ec`, `--border-strong` `#c8cfd8`
- **Accent (brand blue)**: `--accent` `#1e5fd6`, `--accent-soft` `#eaf1fd`
- **ESI severity palette (semantic — do not swap)**:
  - ESI-1 (Immediate): `#c62828` on `#fdecec`
  - ESI-2 (Emergent): `#e26510` on `#fdefe1`
  - ESI-3 (Urgent): `#b8860b` on `#fbf3d8`
  - ESI-4 (Less Urgent): `#2e7d32` on `#e6f2e7`
  - ESI-5 (Non-Urgent): `#4a6fa5` on `#e8eef7`
- **Status**: `--warn` `#b3541e`, `--danger` `#c62828`, `--info` `#1e5fd6`, `--ok` `#2e7d32`
- **Sidebar (dark)**: background `#0f1720`, border `#1a2430`, hover `#1a2430`, muted text `#7a8593`, active text `#f5f6f8`

### Typography
- **Sans**: `Inter`, weights 400/500/600/700 (Google Fonts)
- **Mono**: `JetBrains Mono`, weights 400/500/600 — used for vitals, MRN, timestamps, ESI badges
- Base body: 14px / line-height 1.5
- Headings: 15–17px, weight 600, letter-spacing −0.01em
- Section labels: 10–12px uppercase, letter-spacing 0.06–0.10em, weight 600

### Spacing
- Card padding: 12–16px
- Gap between queue cards: 8px
- Content padding: 20–24px
- Modal padding: 18–20px

### Radius
- Small: 5px (`--radius-sm`) — form inputs, inline callouts
- Medium: 8px (`--radius`) — cards, buttons, sections
- Large: 12px (`--radius-lg`) — modals

### Shadows
- `--shadow-sm`: `0 1px 2px rgba(15, 23, 32, 0.04), 0 0 0 1px rgba(15, 23, 32, 0.04)`
- `--shadow-md`: `0 4px 12px rgba(15, 23, 32, 0.06), 0 0 0 1px rgba(15, 23, 32, 0.04)`
- `--shadow-lg`: `0 12px 32px rgba(15, 23, 32, 0.12), 0 0 0 1px rgba(15, 23, 32, 0.06)` — for modals and drawer

---

## Simulated Dataset

25 patients live in `data.js`. Five are scripted "hero" cases the demo revolves around:

| ID | Name | Age | Story |
|---|---|---|---|
| P-10847 | Margaret Chen | 68F | Silent MI — chief complaint "indigestion", AI escalates ESI-3 → ESI-2 on atypical-MI risk pattern (age + sex + diabetes + BP arm differential + diaphoresis) |
| P-10851 | Liam Torres | 3M | Pediatric fever + lethargy — adult scoring would say ESI-4, pediatric-calibrated model escalates to ESI-2 for sepsis screen |
| P-10855 | Robert Hayes | 54M | Under-reporter — self-reports pain 4/10 but HR 118, rigid abdomen, diaphoresis. AI flags objective/subjective mismatch |
| P-10859 | Jane Doe | ~42F | Zero-history walk-in with AMS. Low 54% confidence, mandatory escalation per safety protocol |
| P-10843 | Elena Vasquez | 27F | Deteriorating in waiting room — initial ESI-4 migraine, vitals worsen at 42min mark, auto re-triaged to ESI-2 |

The remaining 20 are routine baseline cases spanning all ESI levels, pediatric / adult / geriatric ages, and various complaints.

Age-calibrated vital ranges live in `VITAL_RANGES` (`data.js`). Safe max wait per ESI level lives in `ESI_MAX_WAIT`.

---

## Recommendation Engine

The prototype includes two engines:
1. **Static reasoning** on each seeded patient — `reasoning: { summary, factors, escalated, escalationReason, uncertainty }` — pre-authored to make the demo storytelling crisp.
2. **Live engine** in `views.jsx` → `computeRecommendation()` — a simple heuristic used by the intake wizard preview. Handles chest pain, dyspnea, fever, abdominal pain, trauma, critical observations, age adjustments, zero-history escalation, and the under-reporter pattern.

**Neither is production-grade.** A real deployment would replace both with a validated clinical model (e.g. eCART, MEWS+, or a locally-trained model) with prospective validation, monitoring, and clinician-in-the-loop update cadence.

---

## Assumptions Stated Up Front (for judges / stakeholders)

- **Framework**: ESI 5-level (US standard) with an AI confidence layer bolted on
- **Jurisdiction**: HIPAA (US) — audit log entries, PHI badges, WORM storage note, 7-year retention
- **Safety posture**: bias-toward-escalation. Confidence < 60% or age extremes (<5, >75) round the ESI level UP one; visible "Escalated under uncertainty" badge
- **Data availability**: ~50% of arrivals have prior records; system handles both paths (rich history vs. zero-history walk-ins) with explicit UI treatment
- **Volume**: ED sizes from 100–500+ visits/day; surge mode simulates 3× arrivals
- **Integration**: designed to sit over Epic EHR, Philips vitals stream, Teletracking bed management, Symplr rostering, Epic Beaker labs — status shown on charge dashboard

---

## Files
The prototype is a single-page React app loaded via Babel-in-browser (no build step):

- `PatientTriage.ai.html` — entry HTML, mounts React
- `styles.css` — full design system (custom properties, all component styles)
- `data.js` — patient dataset, vital ranges, ESI utilities (exposes to `window`)
- `components.jsx` — Icon, EsiBadge, ConfidenceBar, PatientCard, RecommendationCard, VitalsGrid, PatientDrawer, OverrideModal
- `views.jsx` — IntakeView (+ `computeRecommendation`), ChargeView, AuditView
- `app.jsx` — top-level App component, state, routing, sidebar, topbar, filters

All are self-contained and require only React 18 + Babel Standalone + Inter + JetBrains Mono (CDN links in the HTML).

---

## Next Steps for the Developer

1. **Choose a framework** aligned with the hospital's stack. React + TypeScript + Vite is a reasonable default. If integrating into an existing EHR shell (Epic Hyperspace, Cerner PowerChart), follow the vendor's embedded-app SDK.
2. **Replace the CDN Babel setup** with a real build.
3. **Extract design tokens** into your design-system package (Tailwind config, CSS-in-JS theme, or plain custom properties). The palette is semantic — do not remap ESI colors.
4. **Wire up a real backend**: patient list from EHR (FHIR `Encounter` / `Patient` / `Observation`), audit log to WORM storage, override reasons persisted with digital signature.
5. **Replace `computeRecommendation`** with a validated clinical model behind an API.
6. **Add authentication + role-based access** (triage nurse vs. charge nurse vs. physician) — the design already anticipates a role switch, currently hardcoded to `RN-M.Alvarez`.
7. **Accessibility pass**: this design uses semantic colors that need WCAG AA contrast confirmation, keyboard navigation on the queue and drawer, screen-reader labels on ESI badges and vital-cell status.
8. **Localization**: all copy is in English; extract to a translation layer if the hospital serves multilingual populations.
