# Prompt 14 — Outreach Worker Using Postmark & Email Templates

Now we’ll implement the **outreach worker** that uses:

- `leads` table
- `email_templates` table
- `email_events` table
- Postmark-based `sendLeadEmailAndLog` (Prompt 13)

This worker is responsible for deciding **who to email, which step to send, and when**, and updating lead state accordingly.

## Goals

- Automate sending cold email sequences per industry and step (1–5).
- Respect lead statuses and `next_action_at` scheduling.
- Keep all state in SQLite so the Next.js dashboard reflects reality.

## Requirements

### Script Overview

Create a script, e.g., `scripts/runOutreach.ts`, that can be run manually or on a cron schedule (e.g., every 15 minutes).

Steps:

1. Connect to SQLite.
2. Select leads that are **ready for outreach**:
   - `status IN ('ready_to_contact', 'emailed_step1', 'emailed_step2', 'emailed_step3', 'emailed_step4')`
   - `next_action_at IS NULL OR next_action_at <= NOW()`
   - `shitty_score` is not null and above a threshold (e.g., >= 70)
   - Has at least one email (`primary_email` or an email in `all_emails`)
   - Exclude leads with `status` like `replied`, `interested`, `won`, `not_interested`, `bad_fit`, `bounced`.

3. For each selected lead, determine the **next step**:
   - If `status = 'ready_to_contact'` and `last_outreach_step` is null/0 → next step = 1.
   - If `status = 'emailed_step1'` and `last_outreach_step = 1` → next step = 2.
   - … up to step 5.
   - If `last_outreach_step >= 5`, skip (sequence complete).

4. For the next step, load the appropriate template:
   - Query `email_templates` where `industry = lead.industry` and `step = nextStep` and `is_active = 1`.
   - If no industry-specific template, fall back to `industry = 'generic'` (if available).

5. Render the email:
   - Replace placeholders in `body` and `subject` like `{{name}}`, `{{business_name}}`, `{{city}}` with data from the `lead` row (you can add a small `renderTemplate(body, lead)` helper).

6. Send the email via `sendLeadEmailAndLog`:
   - `to = lead.primary_email` (or first email from `all_emails` if primary missing).
   - `subject` = rendered subject.
   - `htmlBody` = rendered body (you can treat it as simple HTML for now).
   - `leadId` = lead.id.
   - `templateKey` = the template’s `template_key`.

7. After a successful send, update the lead row:
   - `status`:
     - If it was `ready_to_contact` → set to `emailed_step1`
     - If it was `emailed_stepN` → keep the pattern (`emailed_step2`, etc.)
   - `last_outreach_step` = nextStep
   - `last_outreach_at` = now
   - `next_action_at` = now + some delay (e.g., 3 days) to schedule the next follow-up step.

8. Log progress to console: which lead was emailed, which step, and what template.

### Concurrency / Safety

- Limit how many leads you email per run (e.g., max 50 per execution or configurable).
- Use a simple concurrency control for sending if needed, but emailing is much lighter than website fetching.

### Edge Cases

- If no matching email template is found for a lead + step, log a warning and skip that lead.
- If sending fails for a lead, log the error and do not advance `last_outreach_step` or `status` for that lead.

### CLI Wiring

- Add an npm script like:
  - `"outreach:run": "ts-node scripts/runOutreach.ts"`

## Deliverables

1. TypeScript implementation of `scripts/runOutreach.ts`.
2. Helper function(s) to:
   - select eligible leads
   - compute next step
   - render templates with lead data
3. Comments describing how to adjust thresholds (min score, delays, max sends per run).
