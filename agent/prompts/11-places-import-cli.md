# Prompt 11 — CLI Script to Import Google Places Leads into SQLite

Now implement the actual importer that uses:

- `googlePlacesClient` (Prompt 10)
- The SQLite `leads` table (Prompt 1)
- The import **spec** (Prompt 9)

This script will be run manually or via cron to populate/update our leads database for specific industries and locations.

## Requirements

### Config File

Assume we have a JSON file, e.g., `places-locations.json`, in the project root like:

```json
[
  { "industry": "auto_repair", "city": "Bellingham", "state": "WA" },
  { "industry": "hvac", "city": "Seattle", "state": "WA" },
  { "industry": "plumber", "city": "Portland", "state": "OR" }
]
```

The script should:

- Read this file.
- Treat each object as an **import job**.

### Script Behavior

Create `scripts/importFromPlaces.ts` that:

1. Connects to the SQLite database using the existing DB helper.
2. Loads the JSON config of jobs.
3. For each job:
   - Map `industry` to a Places search query according to Prompt 9 (e.g., `auto_repair` → Text Search “auto repair in CITY, STATE”).
   - Call `textSearch` on Google Places.
   - Page through results using `next_page_token` (up to a max pages per job).

4. For each `TextSearchResult`:
   - Call `getPlaceDetails(place_id)` to obtain `website` and `formatted_phone_number` (if not already present).
   - If no website, **skip** this result.
   - Normalize website URL into a dedupe key (lowercase, no protocol, no `www`, no trailing slash).

5. Dedupe logic:
   - Check if a lead exists with the same normalized domain or same `place_id`.
   - If **no existing lead**:
     - Insert a new row into `leads` with mapped fields (business_name, industry, website_url, source, city, state, country, place_id, primary_phone, analysis_status=`pending`, status=`new`).
   - If **existing lead**:
     - Update missing fields only (city, state, country, place_id, primary_phone), but **do not** overwrite analysis fields (`shitty_score`, `analysis_status`, `status`, etc.).

6. Per-job logging:
   - Track `inserted`, `updated`, `skipped` counts per job.
   - After each job, log a summary, e.g.  
     - `Job auto_repair Bellingham, WA: inserted=12, updated=3, skipped=15`.

7. Final summary:
   - Print totals across all jobs and exit.

### Safety Limits

- Add a per-job limit (e.g., max 100 places per job) to avoid accidental huge imports.
- Add a short delay between pages and/or per-detail calls to avoid hammering the API.

### CLI Integration

- Wire it into `package.json` as:  
  - `"import:places": "ts-node scripts/importFromPlaces.ts"`  
    (or the starter’s standard way of running TS scripts).

## Deliverables

1. TypeScript implementation of `scripts/importFromPlaces.ts`.
2. Helper function `normalizeDomain(url: string): string` used for deduplication.
3. Any small helper to map `industry` → text search query.
4. Comment at the top of the script explaining how to run it and how to edit `places-locations.json`.
