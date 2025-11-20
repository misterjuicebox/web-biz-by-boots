# Prompt 13 — Postmark Email Sending Module (`sendEmail`)

We’ve designed a pipeline where **our system manages everything**: selecting leads, choosing templates, sending emails, and tracking replies. We decided to use **Postmark** as the email infrastructure provider.

Now we need a reusable email sending module that integrates with Postmark and logs email events.

## Context

- Backend: Fastify + Node + TypeScript
- DB: SQLite with `leads` and `email_events` tables (Prompt 1)
- Email templates: `email_templates` table + API (Prompt 8)
- We will later build:
  - an outreach worker (Prompt 14) that calls this module
  - an inbound webhook handler for replies (Prompt 15)

## Requirements

### Postmark Setup

Implement a module, e.g., `services/emailSender.ts`, that:

- Uses **Postmark’s API** via their official Node client or direct HTTP calls.
- Reads these environment variables:
  - `POSTMARK_SERVER_TOKEN` – the API token
  - `OUTBOUND_FROM_EMAIL` – default From address (e.g., `outreach@mydomain.com`)
  - `OUTBOUND_REPLY_TO_EMAIL` – default Reply-To address (optional)

### `sendEmail` Function

Expose a function like:

```ts
type SendEmailInput = {
  to: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
  from?: string;      // override default
  replyTo?: string;   // override default
  leadId?: number;    // optional, for logging
  templateKey?: string; // e.g. "auto_step1"
};

type SendEmailResult = {
  messageId: string;
  to: string;
  subject: string;
  provider: "postmark";
  rawResponse: any;
};
```

Implement:

```ts
async function sendEmail(input: SendEmailInput): Promise<SendEmailResult>
```

Behavior:

1. Determine `from` and `replyTo`:
   - Use `OUTBOUND_FROM_EMAIL` and `OUTBOUND_REPLY_TO_EMAIL` if not provided explicitly.
2. Call Postmark’s **send email** API.
3. On success, return a `SendEmailResult` containing at least:
   - `messageId` (Postmark’s message ID if available)
   - `to`, `subject`
   - `provider = "postmark"`
   - `rawResponse` (full provider response object)

### Integration with `email_events`

Add a helper in the same module or a nearby service that:

```ts
async function sendLeadEmailAndLog(input: SendEmailInput & { leadId: number; status?: string }): Promise<SendEmailResult>
```

Behavior:

1. Call `sendEmail(input)`.
2. Insert an `email_events` row with:
   - `lead_id = input.leadId`
   - `direction` = "sent"
   - `template_key` = input.templateKey || null
   - `subject` = input.subject
   - `snippet` = maybe the first N characters of the text body or a stripped HTML snippet
   - `status` = input.status || "sent"
   - `raw_metadata` = JSON string of `SendEmailResult` or `rawResponse` (trimmed if too large)
3. Return the same `SendEmailResult`.

Do **not** modify the `leads` table here — that will be handled by the outreach worker.

### Error Handling

- If the Postmark API call fails, throw a descriptive error.
- Do **not** insert `email_events` if sending fails.
- Consider logging failures (console or Fastify logger).

## Deliverables

1. TypeScript module `services/emailSender.ts` (or similar) with:
   - `sendEmail`
   - `sendLeadEmailAndLog`
2. Types/interfaces for inputs and results.
3. Inline comments describing how to configure Postmark (DKIM, SPF) separately in the control panel (no need to implement that in code).
