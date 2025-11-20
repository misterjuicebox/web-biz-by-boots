# Prompt 10 — Implement Google Places Client Module

Using the specification in Prompt 9, implement a **reusable Google Places client module** in the Node/TypeScript backend (Fastify project).

This module should handle all HTTP calls to the Places API and expose simple functions. It should **not** touch the database.

## Requirements

### Module

Create `services/googlePlacesClient.ts` (or similar) that:

- Reads the API key from `process.env.GOOGLE_PLACES_API_KEY`.
- Exposes these functions (you may refine parameters and return types as needed):

1. `async textSearch(query: string, pagetoken?: string): Promise<TextSearchResponse>`  
   - Wraps Places Text Search (`/place/textsearch/json`).  
   - Returns parsed JSON including `results` and `next_page_token`.

2. (Optional) `async nearbySearch(params: NearbySearchParams): Promise<NearbySearchResponse>`  
   - If you decide to support Nearby Search (not strictly required).

3. `async getPlaceDetails(placeId: string): Promise<PlaceDetailsResult>`  
   - Wraps Places Details API (`/place/details/json`).  
   - Returns the subset of fields we care about: `name`, `website`, `formatted_phone_number`, `formatted_address`, `types`, etc.

### Types

Define minimal but useful TypeScript types/interfaces for:

- `TextSearchResponse`
- `TextSearchResult`
- `PlaceDetailsResult`
- Any params type you use for Nearby Search

You don’t need exhaustive typings, only for fields we actually use.

### Error Handling

- If Places returns a non-OK HTTP status or an error `status` in the JSON (e.g., `OVER_QUERY_LIMIT`, `REQUEST_DENIED`), throw a clear error.
- Keep detailed error messages to help debug quota/config issues.
- Consider small helper to delay when using `next_page_token` (e.g., `await sleep(2500)` before requesting next page).

### Rate Limiting

- Implement a simple utility `sleep(ms: number)` to pause between calls when required (especially when using `next_page_token`).

## Deliverables

1. TypeScript source for `services/googlePlacesClient.ts` with the functions above.
2. Types/interfaces for the responses and any helper functions.
3. Inline comments explaining where to adjust the fields if we need more data later.
