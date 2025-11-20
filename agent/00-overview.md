# Outbound Lead Machine – Project Overview

This project is a small, focused outbound system to find local service businesses with bad ("shitty") websites, rank them, and run structured cold email outreach offering high-ticket redesigns.

Core goals:

- Target **Tier 2 local industries** that can afford $4k–$12k sites:
  - Auto repair, HVAC, plumbers, electricians, small law firms, chiropractors.
- Use **Google Places** to discover businesses across US cities.
- Use a **ShittyScore** algorithm to rank how outdated / low-quality each website is.
- Store everything in a **SQLite** DB behind a **Fastify** backend.
- Use a **Next.js** dashboard to:
  - See and filter leads by score, industry, and status.
  - Track email outreach and replies.
- Use **Postmark** for sending and receiving email:
  - Outbound multi-step sequences using templates.
  - Inbound webhook to detect replies and stop followups.

High-level pipeline:

1. **Import leads** from Google Places → `leads` table.
2. **Analyze websites** → compute ShittyScore, extract emails/phones.
3. **Rank & review** leads in the dashboard.
4. **Run outreach worker** → send cold email sequence using Postmark.
5. **Handle replies** via Postmark webhook → update lead status, log events.
6. Use dashboard to track, follow up manually, and mark deals as won/lost.

The `/agent` directory contains architecture and prompts for an AI coding agent to implement this system step by step.
