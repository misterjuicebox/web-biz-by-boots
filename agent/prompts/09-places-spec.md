# Prompt 9 — Google Places Importer Specification

Design a clear specification for importing leads from the **Google Places API** into the `leads` SQLite table for these industries:

- `auto_repair`
- `hvac`
- `plumber`
- `electrician`
- `law_small`
- `chiro`

We will implement the actual code in later prompts. For now, define **how it should work.**

## 1. Industry → Places Mapping

For each industry, define how we should query Google Places — using either the `type` parameter or Text Search queries, or both:

- `auto_repair`  
  - Prefer Places type: `car_repair`  
  - Or Text Search: “auto repair in CITY, STATE”

- `hvac`  
  - No official `hvac_contractor` type in all regions; rely on Text Search:  
    - “HVAC contractor in CITY, STATE”  
    - or “heating and cooling in CITY, STATE”

- `plumber`  
  - Places type: `plumber`

- `electrician`  
  - Places type: `electrician`

- `law_small`  
  - Places type: `lawyer`  
  - Optionally refine with Text Search “family law in CITY, STATE” or “small law firm in CITY, STATE”

- `chiro`  
  - Places type: `chiropractor`

For each, specify whether we use **Text Search** API, **Nearby Search**, or a combo, and how to build the `query` string.

## 2. Locations Configuration

Define a simple **JSON config file** (e.g., `places-locations.json`) that lists import jobs. Each job includes:

- `industry` – one of the six industries
- `city`
- `state`
- (Optionally) `country` (default `US`)
- (Optionally) a `queryOverride` if we want custom text search for that job.

Example config snippet:

```json
[
  { "industry": "auto_repair", "city": "Bellingham", "state": "WA" },
  { "industry": "hvac", "city": "Seattle", "state": "WA" },
  { "industry": "plumber", "city": "Portland", "state": "OR" }
]
```

## 3. Data to Pull from Places

For each candidate business, we want:

- `place_id`
- `name`
- `types`
- `formatted_address`
- `website` (via Place Details)
- `formatted_phone_number`
- (Optionally) `geometry.location` for future geo stuff

We **only** insert leads that have a website URL.

## 4. De-duplication Rules

Avoid duplicating leads. Define:

- Normalize `website_url` to a **dedupe key**:  
  - lowercased, strip protocol (`http://`, `https://`), strip `www.`, strip trailing `/`  
- Primary dedupe: normalized website domain
- Secondary dedupe: `place_id` if present

If a lead already exists with the same normalized website (or same place_id):

- Do **not** create a new row.
- Instead, **update missing fields only**:
  - `city`, `state`, `country`
  - `place_id`
  - `primary_phone` (if we don’t have one)
- Preserve existing fields like `shitty_score`, `analysis_status`, `status`, etc.

## 5. Mapping Places → `leads` Table

For a **new** lead, map:

- `business_name` ← Places `name`
- `industry` ← from job’s `industry`
- `website_url` ← Places `website`
- `source` ← `'google_places'`
- `city`, `state`, `country` ← parse from `formatted_address` or config
- `place_id` ← Places `place_id`
- `primary_phone` ← `formatted_phone_number`

Defaults:

- `analysis_status` = `'pending'`
- `status` = `'new'`

## 6. Pagination & Rate Limiting

- Use `next_page_token` from Places Text Search to page through up to 3 pages per query.
- Insert a delay (e.g., 2–3 seconds) before using each `next_page_token` (as per Google’s docs).
- Add a safety limit on total places processed per job (e.g., max 100 per job) to avoid huge runs accidentally.
- Retry behavior for transient HTTP errors (up to N retries with small backoff).

## 7. Output / Logging Expectations

The import script should, for each run, log summary stats:

- number of jobs processed
- for each job:
  - `inserted` – new leads inserted
  - `updated` – existing leads updated
  - `skipped` – skipped because no website or filtered out (e.g., known big chains)

This spec will be used in the next prompts to implement:

- a Google Places client module
- a CLI importer that uses the config file and writes to `leads`.
