# Worker Pipeline

The Outbound Lead Machine uses three main **worker scripts**:

1. `analyzeLeads` — analyzes websites and computes ShittyScore.
2. `importFromPlaces` — imports/updates leads from Google Places.
3. `runOutreach` — sends step-based email sequences via Postmark.

Each worker is a CLI script (e.g., `scripts/*.ts`) that:

- Reuses shared **services** (analyzer, Places client, email sender).
- Uses common **SQLite DB helpers**.
- Is wired to `npm` scripts (e.g., `npm run analyze-leads`).

## 1. Website Analysis Worker (`analyzeLeads`)

- Queries `leads` where `analysis_status = 'pending'` OR `shitty_score IS NULL`.
- Processes in small batches with limited concurrency.
- For each lead:
  - Calls `analyzeLeadWebsite(lead)` from `services/websiteAnalyzer.ts`.
  - Updates `final_url`, `shitty_score`, `shitty_flags`, contact info.
  - Sets `analysis_status` = `success` or `error`.
  - Optionally sets `status = 'ready_to_contact'` for high-scoring leads with contact info.

## 2. Google Places Import Worker (`importFromPlaces`)

- Reads `places-locations.json` config of jobs `{ industry, city, state, country }`.
- For each job:
  - Uses `googlePlacesClient.textSearch()` and `getPlaceDetails()` to get businesses.
  - Filters to those with a website URL.
  - Dedupes by normalized domain and/or `place_id`.
  - Inserts new `leads` rows or updates existing ones without touching analysis/outreach fields.

## 3. Outreach Worker (`runOutreach`)

- Finds leads whose `status` and `next_action_at` indicate they are due for outreach.
- Computes the next step based on `status` and `last_outreach_step`.
- Loads the appropriate `email_templates` row.
- Renders templates with lead data and sends via Postmark using `sendLeadEmailAndLog`.
- Updates `status`, `last_outreach_step`, `last_outreach_at`, `next_action_at`.

## Scheduling

You can wire these workers to:

- Manual invocations during development.
- Cron jobs in production (e.g., every X minutes for outreach, once a night for analysis).

All workers log progress to stdout for easy monitoring.
