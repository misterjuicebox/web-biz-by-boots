# Prompt 5 — Fastify API Routes for Leads & Email Events

Now I want to expose a minimal JSON API from the Fastify backend to support a Next.js dashboard that manages leads and outreach state.

## Context

- DB: SQLite with `leads` and `email_events` tables from Prompt 1.
- Backend: Fastify (Node + TypeScript).

## Requirements

Implement a Fastify plugin (e.g., `routes/leadsRoutes.ts`) that registers these endpoints:

---

### 1. `GET /api/leads` — List Leads with Filters

Query parameters:

- `industry` – optional, comma-separated list (e.g., `auto_repair,hvac`)
- `minScore` – optional, minimum `shitty_score`
- `status` – optional, comma-separated list of lead statuses
- `q` – optional, free-text search on `business_name` and `city`
- `limit` – optional, default 50
- `offset` – optional, default 0

Response:

- JSON with an array of leads. Each item should include **essential fields only** (no giant blobs):
  - `id`
  - `business_name`
  - `industry`
  - `city`
  - `state`
  - `shitty_score`
  - `status`
  - `primary_email`
  - `primary_phone`
  - `last_outreach_at`
  - `last_outreach_step`

---

### 2. `GET /api/leads/:id` — Lead Detail

Path param: `id` (lead ID).

Response:

- JSON object with:
  - `lead`: full lead row including all fields (`notes`, `shitty_flags`, contact info, etc.).
  - `email_events`: array of events for this lead from the `email_events` table, sorted newest-first.

Handle the case where the lead is not found with a 404-style JSON error.

---

### 3. `PATCH /api/leads/:id` — Update Lead Fields

Path param: `id`.

Body (JSON):

- Allow updates to:
  - `status`
  - `notes`
  - `last_outreach_step`
  - `last_outreach_at`
  - `next_action_at`

Apply partial update semantics — only fields present in the body should be changed.

Response:

- The updated lead object, or a basic success result.

Validate the input using Fastify’s schema/validation approach (e.g., JSON schema) so invalid types are rejected cleanly.

---

### 4. `POST /api/leads/:id/email-events` — Log an Email Event

Path param: `id` (lead ID).

Body (JSON):

- `direction`: `sent` or `received`
- `template_key`: string or null
- `subject`: string
- `snippet`: string
- `status`: string (e.g., `sent`, `bounced`, `delivered`, `opened`, `received`)
- `raw_metadata`: optional, any JSON you want to persist as a string

Behavior:

- Insert a new row in `email_events` for this `lead_id`.
- Return the created event object.

Validate that the `lead_id` exists; if not, return a 404-style error.

---

## General Implementation Notes

- Follow whatever Fastify plugin pattern the starter project uses (e.g., `fastify.register(leadsRoutes, { prefix: '/api/leads' })`).
- Use async/await with proper error handling.
- Keep handlers focused on DB I/O and simple business logic — no complex analysis here.

## Deliverables

1. Fastify route plugin(s) implementing `/api/leads` and its subroutes.
2. Input validation schemas for the PATCH and POST endpoints.
3. Any mapper/helper functions needed to convert SQLite rows into clean JSON responses.
