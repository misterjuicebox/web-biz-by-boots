# Data Models & Database Schema

This document is the source of truth for the **data layer** of the Outbound Lead Machine.

We use **SQLite** as a single-file database. The three core tables are:

- `leads` — one row per business / website.
- `email_events` — one row per email interaction.
- `email_templates` — one row per campaign template per industry and step.

## Leads

The `leads` table stores everything we know about a business:

- Business identity: name, industry, website_url, final_url, source.
- Location: city, state, country, place_id (from Google Places).
- Contact info: primary_email, all_emails, primary_phone, all_phones.
- Analysis: shitty_score (0–100), shitty_flags (JSON string of string[]), analysis_status, analysis_error.
- Outreach: status, last_outreach_step, last_outreach_at, next_action_at, notes.

All non-trivial arrays/objects (like `shitty_flags`, `all_emails`, `all_phones`) are stored as JSON strings and hydrated into arrays in TypeScript models.

## Email Events

The `email_events` table is an **append-only log** of email interactions:

- direction: `sent` or `received`.
- template_key: which template step was used (for sent emails).
- subject, snippet, status.
- raw_metadata: JSON string containing provider response (Postmark).

This powers the email history UI on the lead detail page and helps debug deliverability.

## Email Templates

The `email_templates` table stores **outbound campaign content**:

- industry: auto_repair, hvac, plumber, electrician, law_small, chiro, generic.
- step: 1–5 sequence step.
- template_key: e.g. `auto_step1`.
- subject and body (with placeholders like `{{business_name}}`, `{{city}}`).
- is_active flag.

These templates are read by the outreach worker to generate final emails per lead.

## TypeScript Models

In the backend code, we define:

- `Lead`
- `EmailEvent`
- `EmailTemplate`

All backend modules (analyzer, outreach worker, Places importer, API routes) must use these model types and field names exactly.
