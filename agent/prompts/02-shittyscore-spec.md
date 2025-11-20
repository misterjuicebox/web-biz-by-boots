# Prompt 2 — Define the ShittyScore Specification

I want to implement a **"ShittyScore"** for business websites, from **0–100**, for my outbound lead system.

We’ll use this to rank how outdated / low-quality a site looks and whether it’s a good candidate for a redesign offer.

## Rules

- Start every site at **base score 50**.
- **Add points** for “bad” signals (old, non-mobile, unprofessional, etc.).
- **Subtract points** for signals that mean “we probably don’t want this lead” (e.g., big chains, high-end modern sites).
- Clamp the final result between **0 and 100**.
- Also generate a list of **flags** (string keys) that explain why the score is high or low.

## Task

Define a **clear scoring specification** (not code) that we can later implement. The spec should include:

1. **Common signals** (applied to all industries)
2. **Industry-specific signals** for:
   - Auto repair (`auto_repair`)
   - HVAC (`hvac`)
   - Plumbers (`plumber`)
   - Electricians (`electrician`)
   - Small law firms (`law_small`)
   - Chiropractors (`chiro`)

For each signal, specify:

- A short **key**: e.g. `no_https`, `no_viewport`, `old_wordpress`, `no_booking`, `no_license`, `no_attorney_bios`
- **How to detect it conceptually** (no code, just heuristics like “check for `<meta name="viewport">`” or “look for certain keywords in body text”)
- The **weight** (points to add or subtract from the base score)
- Which industries it applies to (all, or a subset)

### Examples of signals to consider

You can add more, but at least address these:

**Common signals:**

- `no_https` – URL starts with `http://` instead of `https://`
- `no_viewport` – missing `<meta name="viewport">`
- `old_generator` – `<meta name="generator">` indicates WordPress 4.x, Joomla, or Drupal 7
- `small_html` – total HTML length below a threshold (e.g., < 5KB or < 10KB)
- `fixed_width_960` – inline styles with `width: 960px`
- `no_contact_words` – body text misses words like `contact`, `call`, `schedule`, `book`

**Industry-specific ideas:**

- Auto repair: no services list, no mention of brakes/engine/repair, no phone in header
- HVAC: no “emergency service”, no “24/7”, no clear “schedule service” button
- Plumbers: no “emergency” / “24 hour” mention, no service area or city list
- Electricians: no mention of license/bonded/insured, no project photos
- Small law: no attorney bios, no “attorney”/“lawyer” keywords, outdated look
- Chiropractors: no “book online”/“schedule now”, no testimonials

**Negative signals (subtract points):**

- `big_chain_domain` – domain matches a known large chain we want to ignore (Safelite, Midas, large law networks, etc.)
- `very_modern_layout` – if we detect very modern traits, we might subtract points to avoid sites that are already good

## Output

Produce a **structured, human-readable scoring spec**, organized by:

1. Common signals
2. Signals for each industry

Each entry should have: `key`, `applies_to`, `detection`, `weight`, and a short `notes` field.

Do **not** write any code here. This is purely a specification another engineer can implement later.
