# Prompt 8 — Email Templates Table + API

I want to store my cold email campaign templates per industry and step in the database so the outreach worker can use them automatically.

## Requirements

### `email_templates` Table

Create a new SQLite table `email_templates` with at least:

- `id` – primary key
- `created_at`, `updated_at` – timestamps
- `industry` – text (`auto_repair`, `hvac`, `plumber`, `electrician`, `law_small`, `chiro`, or `generic`)
- `step` – integer (1–5, representing which step in the sequence)
- `template_key` – text (e.g., `auto_step1`, `hvac_step2`)
- `subject` – text
- `body` – text (full email body with placeholders like `{{name}}`, `{{city}}`, `{{business_name}}`)
- `is_active` – boolean/int (0/1)

### Seeding Templates

Create a seed migration or script that populates `email_templates` with default 5-step sequences per industry:

Industries:

- `auto_repair`
- `hvac`
- `plumber`
- `electrician`
- `law_small`
- `chiro`

For each industry, define 5 steps (step 1–5) with:

- A brief but realistic `subject` line (e.g. “Quick idea for your auto repair website”).
- Body text aligned with earlier strategy: short, personalized, offering a free mockup or 2-minute video, minimal CTA (e.g. “Want me to send it?”).

Use placeholders (`{{name}}`, `{{business_name}}`, `{{city}}`) where appropriate.

### API Routes

Add read-only routes to Fastify:

1. `GET /api/email-templates?industry=auto_repair`
   - Returns all active templates for that industry, sorted by `step` ascending.

2. `GET /api/email-templates/:id`
   - Returns a single template by ID.

No write endpoints are needed yet (we’ll manage templates via DB/seed scripts for now).

### Implementation Details

- Define a TypeScript interface for `EmailTemplate` in the backend.
- Ensure the seed script can be safely re-run (e.g., upsert by `industry + step` or `template_key`).

## Deliverables

1. SQLite migration for `email_templates`.
2. Seed script or migration to insert default templates for each industry.
3. Fastify route(s) implementing the two GET endpoints.
4. Any necessary TypeScript types and data-mapping helpers.
