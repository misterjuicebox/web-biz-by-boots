# Google Places Importer

The Google Places importer is responsible for discovering new businesses in target industries and locations and mapping them into the `leads` table.

## Goals

- Continuously discover Tier-2 service businesses (auto repair, HVAC, plumbers, electricians, small law firms, chiropractors).
- Only create leads with a **website URL**.
- De-duplicate across runs and across cities.

## Inputs

- A JSON config file `places-locations.json` listing jobs:
  - `industry` (e.g., `auto_repair`)
  - `city`, `state`, optional `country` (default `US`)
  - optional `queryOverride` if we want custom text search.

## API Usage

- Uses Google Places **Text Search** for “{industry label} in CITY, STATE”.
- For each result:
  - Gets `place_id`, `name`, `formatted_address`, `types`.
  - Calls Place Details API to retrieve `website`, `formatted_phone_number`.

## Mapping to Leads

For each business with a website:

- `business_name` ← `name`
- `industry` ← job.industry
- `website_url` ← details.website
- `source` ← `"google_places"`
- `city`, `state`, `country` ← parsed from address or job config
- `place_id` ← place_id
- `primary_phone` ← formatted_phone_number
- `analysis_status` ← `"pending"`
- `status` ← `"new"`

## Deduplication

Normalize website domain:

- Lowercase
- Strip protocol (`http://`, `https://`)
- Strip `www.`
- Strip trailing `/`

Deduplicate by normalized domain and/or `place_id`:

- If no existing lead → insert.
- If existing → update location/phone fields only; do **not** reset analysis or outreach state.

## Safety & Limits

- Use pagination via `next_page_token` (max ~3 pages per query).
- Respect rate limits with small `sleep()` delays.
- Enforce a per-job maximum (e.g., 100 businesses) to avoid runaway imports.

The implementation details live in prompts 9–12 and the `googlePlacesClient` + `placesImporter` modules.
