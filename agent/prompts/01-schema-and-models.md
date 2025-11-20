# Prompt 1 — SQLite Schema + Data Model

Act as a senior backend engineer. I’m building an internal outbound tool using a **Node + Fastify** server and a **SQLite** database (using an existing Fastify starter with SQLite support).  

I want you to design and implement the initial SQLite schema and TypeScript data model for a “leads” system for website redesign outreach. Do **not** write any frontend code yet.

## Constraints

- Database is **SQLite**, not Postgres.  
- We already have Fastify configured and a basic SQLite connection in place from the starter. Use whatever DB helper/migration system is already present.  
- Keep the schema minimal but expressive and easy to evolve.

## Requirements

### `leads` table

One row per business / website.

Fields:

- `id` – primary key
- `created_at`, `updated_at` – timestamps
- `business_name` – text
- `industry` – text enum (values like: `auto_repair`, `hvac`, `plumber`, `electrician`, `law_small`, `chiro`)
- `website_url` – original URL we discovered
- `final_url` – URL after HTTP redirects / analysis
- `source` – text (e.g. `google_places`, `manual`)
- `city` – text
- `state` – text
- `country` – text
- `place_id` – text (Google Places ID, nullable)

**Contact info:**

- `primary_email` – text, nullable
- `all_emails` – text, nullable (store comma-separated or JSON string)
- `primary_phone` – text, nullable
- `all_phones` – text, nullable (comma-separated or JSON string)

**Analysis info:**

- `shitty_score` – integer 0–100, nullable
- `shitty_flags` – text, nullable (JSON string representing string[] like `["no_https","no_viewport"]`)
- `analysis_status` – text: `pending`, `success`, or `error`
- `analysis_error` – text, nullable

**Outreach state:**

- `status` – text, e.g.:  
  - `new`  
  - `ready_to_contact`  
  - `emailed_step1` … `emailed_step5`  
  - `replied`  
  - `interested`  
  - `won`  
  - `not_interested`  
  - `bad_fit`  
  - `bounced`
- `last_outreach_at` – timestamp, nullable
- `last_outreach_step` – integer, nullable (0–5)
- `next_action_at` – timestamp, nullable
- `notes` – text, nullable

### `email_events` table

Tracks individual email interactions (sent or received).

Fields:

- `id` – primary key
- `created_at` – timestamp
- `lead_id` – foreign key to `leads.id`
- `direction` – text: `sent` or `received`
- `template_key` – text, e.g. `auto_step1`, `hvac_step3` (nullable for received emails)
- `subject` – text
- `snippet` – short body preview text
- `status` – text, e.g. `sent`, `bounced`, `delivered`, `opened` (we can evolve this later)
- `raw_metadata` – text, nullable (JSON string containing raw provider data if needed)

## Deliverables

1. SQLite migration(s) to create these two tables using the migration style that matches the existing Fastify starter.
2. TypeScript types or interfaces representing a `Lead` and an `EmailEvent` in the codebase.
3. Helper functions for serializing/deserializing the JSON-like columns (`shitty_flags`, `all_emails`, `all_phones`, `raw_metadata`) so they are easy to work with as arrays/objects in TypeScript.
4. A brief explanation of any SQLite-specific choices (how you represent enums, timestamps, JSON-like fields, and foreign keys).
