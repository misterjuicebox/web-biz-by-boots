# Outreach Worker

The outreach worker automates the sending of multi-step cold email sequences to high-value leads.

## Responsibilities

- Decide **which leads** to email today.
- Determine **which step** in the sequence to send.
- Choose the correct **email template**.
- Render and send the email via Postmark.
- Update the lead’s outreach state so we don’t double-send.

## Lead Eligibility

A lead is considered eligible when:

- `status` is one of:
  - `ready_to_contact`
  - `emailed_step1`
  - `emailed_step2`
  - `emailed_step3`
  - `emailed_step4`
- `next_action_at` is `NULL` or in the past.
- `shitty_score` is not null and above a threshold (e.g., >= 70).
- The lead has at least one email address.
- The lead is **not** in a terminal state:
  - `replied`, `interested`, `won`, `not_interested`, `bad_fit`, `bounced`.

## Step Progression

- If `status = 'ready_to_contact'` and no previous step → send step 1.
- If `status = 'emailed_step1'` and `last_outreach_step = 1` → send step 2.
- Continue up to step 5.
- After step 5, the lead is no longer automatically emailed.

## Template Selection

- Primary: templates where `industry = lead.industry` and `step = nextStep`.
- Fallback: `industry = 'generic'` and `step = nextStep` if no specific template exists.
- Only use templates with `is_active = 1`.

## Sending & Logging

- Render subject/body by substituting placeholders with lead fields.
- Choose `to` as `primary_email` or the first in `all_emails`.
- Use `sendLeadEmailAndLog` for sending + logging `email_events`.

After a successful send:

- Update `status` to match the emailed step (`emailed_step1`, `emailed_step2`, etc.).
- Set `last_outreach_step` to the current step.
- Set `last_outreach_at` to now.
- Set `next_action_at` to now + delay (e.g., 3 days) for the next follow-up.

## Safety Controls

- Limit sends per run (e.g., max 50 emails).
- Log each action to stdout.
- Skip leads with missing templates.

Combined with the inbound webhook, this worker forms the backbone of an automated but controllable outreach pipeline.
