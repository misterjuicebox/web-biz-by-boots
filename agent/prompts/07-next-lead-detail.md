# Prompt 7 — Next.js Dashboard: Lead Detail Page

Now implement a **Lead Detail** page at `/leads/[id]` in the Next.js app.

This page lets me see everything about a single lead and manage their outreach state.

## Requirements

### Data Fetching

- Fetch data from `GET /api/leads/:id` (Fastify backend).
- The response returns:
  - `lead` – full lead object
  - `email_events` – list of email events for this lead

Fetch on the server or client according to the project's Next.js pattern (server components or `getServerSideProps`).

### UI Layout

The page should display:

1. **Header / Summary**
   - `business_name`
   - `industry`
   - city, state, country
   - `website_url` and `final_url` (clickable links)

2. **ShittyScore Section**
   - Show `shitty_score`
   - Render `shitty_flags` as badges (e.g., `no_https`, `no_viewport`, `no_booking`)
   - Maybe color-code score (e.g., red for very high = very shitty)

3. **Contact Info Section**
   - `primary_email` and `all_emails`
   - `primary_phone` and `all_phones`

4. **Outreach State Section**
   - `status` (dropdown with the enum values)
   - `last_outreach_step`
   - `last_outreach_at`
   - `next_action_at`
   - `notes` (editable textarea)

   Controls:
   - Ability to update `status`, `notes`, and `next_action_at` via a small form.
   - When saving, call `PATCH /api/leads/:id`.
   - Show success/error message on save.

5. **Email Events Section**
   - List `email_events` newest-first.
   - Show `created_at`, `direction`, `template_key`, `subject`, `snippet`, `status`.
   - Provide a small form to log a new email event manually:
     - Fields: `direction`, `template_key`, `subject`, `snippet`, `status`.
     - On submit: POST to `/api/leads/:id/email-events`, then refresh the list (or update state).

### UX / State Handling

- Show loading state while fetching.
- Handle 404 (lead not found) with a simple message.
- After PATCH or POST requests succeed:
  - Either refetch the lead data from the backend, or update the local component state to reflect changes.
- Provide minimal but clear validation / error messages on the forms.

## Deliverables

1. React/Next.js code for `/leads/[id]` implementing the above.
2. Integration with `PATCH /api/leads/:id` and `POST /api/leads/:id/email-events`.
3. Basic handling of success and error states when saving changes.
