# Website Analyzer

The website analyzer inspects a business website and produces:

- `final_url` (after redirects)
- `shitty_score` (0–100)
- `shitty_flags` (string[])
- Extracted `emails` and `phones`

## ShittyScore

ShittyScore is defined in detail in Prompt 2:

- Base score = 50
- Add points for **negative signals** (e.g., `no_https`, `no_viewport`, fixed-width layout, old tech)
- Subtract points for signals that imply “already good” or big chains
- Clamp between 0 and 100
- Supports both common signals and industry-specific variations

Each matched signal adds a short string key to `shitty_flags` so we can explain why a lead scored high.

## Analyzer Behavior

The analyzer module (`services/websiteAnalyzer.ts`):

1. Fetches HTML from `website_url`, following redirects to compute `final_url`.
2. Parses HTML (with Cheerio or similar).
3. Applies ShittyScore rules by inspecting:
   - `<meta name="viewport">`
   - `<meta name="generator">`
   - Inline styles (e.g., fixed-width layouts)
   - Body text for missing or present keywords
4. Extracts:
   - Email addresses via regex
   - Phone numbers via regex
5. Returns a structured result with score, flags, contact info, and any error message.

## Integration

- The **analyzer worker** (Prompt 4) calls `analyzeLeadWebsite()` for batches of leads and persists results.
- The Next.js UI displays `shitty_score` and `shitty_flags` on the lead detail page, using badges and color coding.

This module is pure: it does not touch the database directly, making it easy to test and reuse.
