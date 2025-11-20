# Prompt 12 — Fastify Endpoint to Trigger Places Import (Optional Admin)

As an optional step, I’d like to be able to trigger Google Places imports via an HTTP endpoint from my internal dashboard (instead of only running the CLI).

## Requirements

### Refactor Import Logic

First, refactor the core import logic from Prompt 11 into a shared module, e.g., `services/placesImporter.ts`, exposing a function like:

```ts
type PlacesImportJob = {
  industry: string; // auto_repair, hvac, plumber, electrician, law_small, chiro
  city: string;
  state: string;
  country?: string;
};

type PlacesImportResult = {
  job: PlacesImportJob;
  inserted: number;
  updated: number;
  skipped: number;
};

async function runPlacesImport(jobs: PlacesImportJob[]): Promise<PlacesImportResult[]> { ... }
```

- The CLI (`scripts/importFromPlaces.ts`) should call `runPlacesImport` with jobs loaded from `places-locations.json`.
- The HTTP route will also call `runPlacesImport`, but with jobs from the request body.

### New Admin Route

Add a Fastify route:

**`POST /api/admin/import-places`**

- Request body JSON:
  ```json
  {
    "jobs": [
      { "industry": "auto_repair", "city": "Bellingham", "state": "WA" },
      { "industry": "plumber", "city": "Seattle", "state": "WA" }
    ]
  }
  ```

- Validate that:
  - `jobs` is a non-empty array.
  - Each job has `industry`, `city`, `state` as non-empty strings.

- Behavior:
  - Call `runPlacesImport(jobs)`.
  - Return JSON:
    ```json
    {
      "results": [
        { "industry": "auto_repair", "city": "Bellingham", "state": "WA", "inserted": 10, "updated": 2, "skipped": 5 },
        ...
      ]
    }
    ```

### Notes

- For now, no authentication is required (internal dev use), but leave TODO comments on how to secure this (API key, JWT, etc.).
- Log basic information server-side when the route is called and when import finishes.

## Deliverables

1. Shared module `services/placesImporter.ts` with `runPlacesImport`.
2. Updated CLI script to use `runPlacesImport` instead of its own internal logic.
3. Fastify route implementation for `POST /api/admin/import-places` with validation and proper JSON response.
4. Comments indicating where to add auth in the future.
