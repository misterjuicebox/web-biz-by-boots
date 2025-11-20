# Prompt 3 — Implement the Website Analyzer Module (Node/TS)

Act as a senior Node/TypeScript engineer. Based on the **ShittyScore specification** we defined earlier, I want you to implement a **website analyzer module** in the Fastify backend.

This module will fetch a website, inspect its HTML, compute the ShittyScore and flags, and extract contact info. It will be reused by a worker script and potentially by API routes.

## Requirements

### Module Responsibilities

Create a module, e.g. `services/websiteAnalyzer.ts`, that exposes at least:

- `analyzeLeadWebsite(lead: Lead): Promise<WebsiteAnalysisResult>`  

Where `Lead` has at minimum:

- `id`
- `industry` (one of: `auto_repair`, `hvac`, `plumber`, `electrician`, `law_small`, `chiro`)
- `website_url`

And `WebsiteAnalysisResult` includes:

- `final_url` – string (after following redirects)
- `shitty_score` – number (0–100)
- `shitty_flags` – string[] (keys from the spec, e.g. `no_https`, `no_viewport`, `no_booking`)
- `emails` – string[] (unique email addresses found)
- `phones` – string[] (unique phone numbers found)
- `error` – optional string if something went wrong (timeout, fetch error, etc.)

### Behavior

1. **Fetch HTML**  
   - Use a server-side HTTP client (native `fetch` or a library) to request the site at `website_url`.
   - Follow redirects to determine `final_url`.
   - Apply a reasonable timeout and handle non-200 responses gracefully.

2. **Parse HTML**  
   - Use a library like **Cheerio** to parse the HTML.
   - From the DOM and raw HTML:
     - Inspect `<meta>` tags (viewport, generator, etc.).
     - Inspect inline styles and body text.
     - Apply the ShittyScore rules from the spec (Prompt 2).
     - Collect flags like `no_https`, `no_viewport`, etc.

3. **Compute ShittyScore**  
   - Start at base score 50.  
   - For each matching signal from the spec:
     - Adjust the score by the configured weight.
     - Add the corresponding key to `shitty_flags`.
   - Clamp final score to 0–100.

4. **Extract Contact Info**  
   - Use regex to extract email addresses from the HTML text.
   - Use regex to extract phone numbers (US-style is fine for now).
   - Normalize emails/phones (trim, lowercase emails, etc.).
   - De-duplicate into unique arrays.

5. **Error Handling**  
   - If the fetch fails (timeout, DNS, SSL issues, etc.), return a result with `error` set and no score/flags, or `shitty_score = null`.
   - Do **not** throw unhandled errors from this module; let the caller decide how to persist error state.

### Code Style

- Use TypeScript with clear types/interfaces for `Lead`, `WebsiteAnalysisResult`, and internal helpers.
- Keep the analyzer module pure and reusable — no direct database calls here.
- Make it easy for a CLI worker script to import and call this function.

## Deliverables

1. TypeScript implementation of `services/websiteAnalyzer.ts` (or similarly named module).
2. Types/interfaces for the input `Lead` shape (minimal) and `WebsiteAnalysisResult`.
3. Implementation that follows the ShittyScore spec for flags + scoring.
4. Short explanation (in comments or prose) of how you handle:
   - timeouts
   - network errors
   - invalid HTML
   - unusual content (very small or very large pages)
