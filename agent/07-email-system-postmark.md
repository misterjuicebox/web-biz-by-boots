# Email System — Postmark Outbound & Inbound

The email subsystem is built on **Postmark** and is responsible for:

- Sending outbound campaign emails (step-based sequences).
- Logging all email events (sent, delivered, bounced, received).
- Handling inbound replies to stop automation and mark leads as engaged.

## Outbound Flow

1. Outreach worker selects eligible leads.
2. It chooses an `email_templates` row for the lead's industry and sequence step.
3. It renders the template with lead data (e.g., `{{business_name}}`, `{{city}}`).
4. It calls `sendLeadEmailAndLog()` in `services/emailSender.ts`, which:
   - Sends the email via Postmark (`sendEmail`).
   - Logs a `sent` `email_events` row with metadata.

## Email Sender Module

`services/emailSender.ts`:

- Reads config from:
  - `POSTMARK_SERVER_TOKEN`
  - `OUTBOUND_FROM_EMAIL`
  - `OUTBOUND_REPLY_TO_EMAIL`
- Provides:
  - `sendEmail(input: SendEmailInput): Promise<SendEmailResult>`
  - `sendLeadEmailAndLog(input: SendEmailInput & { leadId: number; status?: string })`

On success, it returns a result with Postmark’s `messageId` and stores the provider response in `raw_metadata`.

## Inbound Replies

Fastify route:

- `POST /api/email-events/postmark-inbound`

Behavior:

- Parses Postmark’s inbound webhook JSON.
- Extracts `From`, `Subject`, `TextBody`/`HtmlBody`.
- Finds the corresponding lead by `primary_email` or presence in `all_emails`.
- Inserts an `email_events` row with `direction = "received"`.
- Updates:
  - `leads.status` → `"replied"` (unless already `interested`/`won`).
  - `next_action_at` → `NULL` (stop further automated steps).

Optional extension: handle bounces/spam by marking `status = 'bounced'`.

## Dashboard Integration

- Lead detail page shows full email history from `email_events`.
- Status changes triggered by replies are visible in the UI.

This design keeps all email-related state in SQLite but outsources the actual delivery and inbound processing to Postmark.
