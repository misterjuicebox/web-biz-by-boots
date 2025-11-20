# API & Frontend Plan

This document summarizes the key API endpoints and frontend pages.

## Backend API (Fastify)

### `/api/leads`

- `GET /api/leads`
  - Filters:
    - `industry` (comma-separated)
    - `minScore`
    - `status` (comma-separated)
    - `q` (search business_name / city)
    - `limit`, `offset`
  - Returns a paginated list of leads with essential fields.

- `GET /api/leads/:id`
  - Returns full lead object and its email events.

- `PATCH /api/leads/:id`
  - Partial update of:
    - `status`
    - `notes`
    - `last_outreach_step`
    - `last_outreach_at`
    - `next_action_at`

- `POST /api/leads/:id/email-events`
  - Logs an email event (sent/received).

### `/api/email-templates`

- `GET /api/email-templates?industry=auto_repair`
  - List of active templates for that industry, sorted by step.

- `GET /api/email-templates/:id`
  - Single template by id.

### `/api/admin/import-places` (optional)

- `POST /api/admin/import-places`
  - Input: list of jobs `{ industry, city, state, country? }`.
  - Calls shared Places importer logic.
  - Returns stats per job: inserted/updated/skipped.

### `/api/email-events/postmark-inbound`

- `POST /api/email-events/postmark-inbound`
  - Inbound webhook from Postmark for replies.
  - Parses payload, finds matching lead by `From` email.
  - Inserts `email_events` row (direction = received).
  - Updates lead status to `replied`, clears `next_action_at`.

---

## Frontend (Next.js)

MAKE IT ALL DARK MODE AS DEFAULT

### `/leads` page

- Displays list of leads.
- Allows filtering by:
  - industry
  - minimum ShittyScore
  - status
  - text search
- Clicking a row navigates to `/leads/[id]`.

### `/leads/[id]` page

- Displays full lead detail:
  - business info, links
  - ShittyScore & flags
  - contact info
  - outreach state (status, last_outreach_step, next_action_at, notes)
  - email events history
- Allows:
  - updating status, notes, and next_action_at
  - logging email events manually (e.g. if you send/reply outside the system).

---

## Workers & Scripts

- `analyzeLeads` CLI script:
  - Finds pending leads, uses analyzer to compute ShittyScore and flags.
- `importFromPlaces` CLI script:
  - Reads config of jobs, calls Google Places, inserts/updates leads.
- `runOutreach` CLI script:
  - Picks leads due for outreach (based on status + next_action_at),
  - Fetches email templates, sends via Postmark, logs `email_events`, and updates lead status.

Each worker uses the same DB models and service modules defined in the prompts.
