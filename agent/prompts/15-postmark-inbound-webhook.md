# Prompt 15 — Postmark Inbound Webhook for Replies & Events

To complete the email portion of the pipeline, we need to handle **inbound emails and events from Postmark**, so that when a lead replies, our system:

- logs an `email_events` record
- updates the `leads` table (`status = 'replied'`, etc.)
- stops further automated follow-ups

## Context

- Outbound emails are sent via Postmark using `sendLeadEmailAndLog` (Prompt 13).
- Each outbound email’s `From` or `Reply-To` is an address we control (e.g., `outreach@yourdomain.com`).
- We now configure Postmark to send **inbound webhooks** to a Fastify route.

## Requirements

### Webhook Route

Implement a Fastify route, e.g.:

**`POST /api/email-events/postmark-inbound`**

This route will receive POST requests from Postmark for:

- Inbound email (replies)
- (Optionally) bounce/spam notifications if you want to extend it

For now, focus on **replies**.

### Expected Payload

Check Postmark’s Inbound webhook documentation, but at a high level you can expect fields like:

- `From` – sender email
- `To` – recipient address
- `Subject`
- `TextBody`
- `HtmlBody`
- `MessageID`
- Misc headers

You don’t need exact types here, just parse the key fields above.

### Behavior

1. **Verify the request** (basic):  
   - Optionally, check a Postmark signature header or an internal shared secret (if configured).  
   - At minimum, ensure the content-type is JSON and required fields are present.

2. **Identify the lead**:  
   - Extract `From` (the prospect’s email address).
   - Normalize it (lowercase, trim).
   - Look up a lead where `primary_email = fromEmail` OR `fromEmail` is in `all_emails` list.  
   - If you can’t find a lead, log the event and return 200 (don’t fail the webhook).

3. **Insert `email_events` row** for the reply:
   - `lead_id` = resolved lead’s id
   - `direction` = `"received"`
   - `template_key` = `null` (we don’t know which step they’re replying to; we could infer later)
   - `subject` = the inbound `Subject`
   - `snippet` = first N characters of `TextBody` or a simplified text version of `HtmlBody`
   - `status` = `"received"`
   - `raw_metadata` = JSON string of the full webhook payload (or a subset)

4. **Update the lead**:
   - `status` = `"replied"` if it’s not already `interested` or `won`
   - `next_action_at` = `NULL` (stop automated follow-ups)
   - Optionally set `last_outreach_at` = now (or keep the previous sent time)

5. Respond with 200 JSON like `{ "ok": true }` so Postmark knows the webhook succeeded.

### Additional Event Types (Optional)

If you wish, you can also handle Postmark’s bounce/spam events in a separate route or by checking event type in the payload:

- If a bounce is detected:
  - Insert `email_events` row with `status = 'bounced'`
  - Update `leads.status = 'bounced'`

For this prompt, focus mainly on inbound replies.

### Security

- Leave TODO comments where you could add verification of Postmark signatures or an IP allow list.
- Do **not** expose this route publicly in docs; it’s internal for Postmark only.

## Deliverables

1. Fastify route implementation for `POST /api/email-events/postmark-inbound`.
2. Logic to:
   - parse inbound payload
   - identify the lead by email
   - insert a `received` `email_events` row
   - update the `leads` row to `status = 'replied'` and clear `next_action_at`
3. Comments explaining where to configure this URL in Postmark and how to tighten security later.
