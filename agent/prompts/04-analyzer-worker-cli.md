# Prompt 4 — CLI Worker Script to Analyze Pending Leads

Now I want a **CLI worker script** that uses the website analyzer module to process leads that haven’t been analyzed yet.

The goal is to periodically run this script (via `npm run analyze-leads` or a cron job) so that all leads in the database have a computed ShittyScore and extracted contact info.

## Requirements

### Context

- We are using **SQLite** as the DB, with a `leads` table defined in Prompt 1.
- We already implemented `services/websiteAnalyzer.ts` in Prompt 3.
- The Fastify starter has a way to reuse the DB connection and config; follow whatever pattern is present there.

### Script Responsibilities

Create a script, e.g. `scripts/analyzeLeads.ts`, that will:

1. Connect to the SQLite database.
2. Select leads to analyze:  
   - Either: `analysis_status = 'pending'` OR `shitty_score IS NULL`.  
   - Apply a reasonable limit per run (e.g., 100 or configurable).
3. For each selected lead:
   - Call `analyzeLeadWebsite(lead)` from the analyzer module.
   - Based on the result:
     - Update that lead’s row with:
       - `final_url`
       - `shitty_score`
       - `shitty_flags` (JSON string of the flags array)
       - `primary_email` and `all_emails` (if new emails found)
       - `primary_phone` and `all_phones` (if new phones found)
       - `analysis_status` = `success` or `error`
       - `analysis_error` if an error occurred
     - Optionally set `status = 'ready_to_contact'` if:
       - `shitty_score` >= some threshold (e.g., 70)
       - AND we have at least one email or phone.
4. Log progress to the console:
   - “Analyzing lead 123 (example.com) … success (score 82)”
   - “Analyzing lead 124 (foo.com) … error (timeout)”
5. Exit cleanly when all selected leads are processed.

### Concurrency

- Implement simple concurrency (e.g., using `Promise.all` with a limit) so you don’t hammer remote servers and your IP.
- For example, no more than 5–10 concurrent site fetches at a time.

### Code Details

- Implement in TypeScript and wire it into `package.json` as `"analyze-leads": "ts-node scripts/analyzeLeads.ts"` or similar.
- Reuse the same DB utilities used by the Fastify app; do not duplicate DB connection logic.
- Be careful to close the DB connection when the script finishes.

## Deliverables

1. TypeScript code for `scripts/analyzeLeads.ts`.
2. Any small refactors needed in the analyzer module to support CLI usage (e.g., exporting additional types).
3. Comments at the top of the script explaining how to run it and what it does.
