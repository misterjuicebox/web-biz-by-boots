# Prompt 6 — Next.js Dashboard: Leads List Page

Act as a senior frontend engineer. I have a Next.js app that will talk to the Fastify backend we defined (Prompt 5).

I want you to implement a **Leads List** dashboard page at `/leads` to help me quickly see and filter my best targets for outreach.

## Requirements

### Data Fetching

- Fetch data from `GET /api/leads` on the server or client (use the idiomatic approach for the Next.js version in this project — e.g., React Server Components or `getServerSideProps`).
- Support passing filters as query parameters to the API:
  - `industry`
  - `minScore`
  - `status`
  - `q`
  - `limit`, `offset`

### UI / UX

Build a page at `/leads` that shows:

- A **filter bar** with:
  - Multi-select for `industry` (values: `auto_repair`, `hvac`, `plumber`, `electrician`, `law_small`, `chiro`).
  - Input or slider for minimum `shitty_score` (default to 70).
  - Multi-select for `status` (e.g., `new`, `ready_to_contact`, `emailed_step1`, `replied`, `interested`, `won`).
  - Search box for `q` (filters by business name and city).

- A **table or card list** of leads with columns/fields:
  - `business_name`
  - `industry`
  - `city`, `state`
  - `shitty_score`
  - `status`
  - `primary_email`
  - `primary_phone`
  - `last_outreach_at` (formatted nicely)

- Clicking on a row should navigate to `/leads/[id]` (the lead detail page).

### State & Interactions

- When filters change, update the URL query parameters and re-fetch the data accordingly.
- Provide basic loading and empty states (e.g., “No leads match your filters”).

### Styling

- Use whatever styling system is already in the project (Tailwind, CSS modules, etc.). If none is set, use simple, readable CSS/HTML.
- Focus on clarity and usability rather than advanced design.

## Deliverables

1. The React/Next.js implementation of the `/leads` page.
2. Logic to map filter UI state → query string params → `GET /api/leads` call.
3. Basic UX for loading, empty states, and error handling (if the API fails).
