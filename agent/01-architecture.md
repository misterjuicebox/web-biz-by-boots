# Outbound Lead Machine – Architecture

## Tech Stack

- **Backend**: Node.js + Fastify
- **Database**: SQLite (simple file-based DB)
- **Frontend**: Next.js (React)
- **Email provider**: Postmark (API + inbound webhooks)
- **Lead source**: Google Places API (Text Search + Details)

## Main Components

1. **Database schema**
   - `leads` – one row per business / website.
   - `email_events` – one row per email interaction (sent/received).
   - `email_templates` – stores cold email sequences per industry and step.

2. **Backend services**
   - Website analyzer:
     - Fetch HTML, compute ShittyScore, extract contact info.
   - Google Places client:
     - Wraps Places Text Search and Details API.
   - Places importer:
     - Reads config of industries + cities, writes/updates `leads`.
   - Email sender (Postmark):
     - `sendEmail` + `sendLeadEmailAndLog` helpers.
   - Outreach worker:
     - Picks eligible leads, chooses template, sends email, updates status.
   - Inbound webhook handler (Postmark):
     - Receives replies, logs `email_events`, updates lead status.

3. **API layer (Fastify)**
   - `/api/leads`:
     - List leads with filters.
     - Get lead detail with email events.
     - Update lead status/notes/next_action_at.
     - Log email events manually.
   - `/api/email-templates`:
     - Read templates per industry and step.
   - `/api/admin/import-places` (optional):
     - Trigger Places import jobs via HTTP.
   - `/api/email-events/postmark-inbound`:
     - Handle inbound reply webhooks from Postmark.

4. **Frontend (Next.js)**
   - `/leads`:
     - Leads list view with filters (industry, score, status, search).
   - `/leads/[id]`:
     - Lead detail view (flags, contact info, outreach status, email history).
   - (Optional later) Admin pages to trigger imports, see queues, etc.

## Data Flow

1. **Lead discovery**  
   - CLI or HTTP-triggered import uses Google Places for (industry, city).
   - For each result with a website → insert/update `leads` with `analysis_status = 'pending'`.

2. **Website analysis**  
   - Analyzer worker selects leads with `analysis_status = 'pending'` or `shitty_score IS NULL`.
   - For each lead:
     - Fetch HTML, compute ShittyScore and flags, extract emails/phones.
     - Update `leads` row; optionally mark `status = 'ready_to_contact'` if good.

3. **Lead management**  
   - Dashboard uses `/api/leads` to filter and display leads by score, industry, and status.
   - User can inspect individual leads, see flags, and edit notes/status.

4. **Email outreach**  
   - Outreach worker selects leads whose `status` and `next_action_at` indicate a step is due.
   - Worker loads appropriate `email_templates` row for (industry, step).
   - Renders body with placeholders, sends via Postmark, logs `email_events`, updates lead status and `next_action_at`.

5. **Replies**  
   - Postmark inbound webhook posts to `/api/email-events/postmark-inbound`.
   - Backend identifies lead by `From` email, logs a `received` `email_events` row, sets `status = 'replied'` and clears `next_action_at`.

## Conventions

- All long-lived domain knowledge lives in `/agent`.
- SQLite is the single source of truth for leads, events, and templates.
- Backend services are modular, so CLI workers and HTTP routes share logic (e.g. Places importer).
