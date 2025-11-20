# Agent Usage Guide — Outbound Lead Machine

This README explains exactly how to use the `/agent` specification package with an AI coding agent (Cursor, Windsurf, Copilot Workspace, etc.) to implement the entire system cleanly, consistently, and predictably.

---

# ⭐️ Purpose of the `/agent` Directory

The `/agent` directory is your **spec library**. It contains:

- The architecture  
- Data models  
- Database schema  
- API design  
- Frontend structure  
- Worker pipeline  
- Google Places importer  
- Website analyzer  
- Email system (Postmark outbound + inbound)  
- Outreach worker  
- All 15 implementation prompts  

Your coding agent should treat this directory like **non-negotiable engineering documentation**.

This prevents hallucinations and ensures consistent, clean code across the whole system.

---

# ⭐️ How to Use `/agent` in Your IDE

### **1. Start every session with a system instruction**

Copy/paste this into your agent at the start:

```
You are my implementation agent for a project called Outbound Lead Machine.
All architecture and technical specs live in the /agent directory.
Before writing any code, you MUST read the relevant files in /agent.
Follow the specs exactly and do not invent new tables, fields, models, or behavior.
Ask if anything is unclear. Do not guess.
```

This anchors the agent to the spec and keeps implementations aligned.

---

# ⭐️ 2. Use a Two-Step Pattern for Every Task

The workflow for each prompt is always:

## **Step 1 — Tell the agent which spec files to read**

Example:

```
Open agent/10-prompts/03-analyzer-module.md
and agent/02-database-and-models.md.

Summarize the requirements in 6–10 bullet points.
Do NOT write any code yet.
```

This ensures the agent loads the correct context.

## **Step 2 — Tell it what to implement and where**

Example:

```
Great. Now implement services/websiteAnalyzer.ts
exactly according to the spec you summarized.
```

This produces:
- correct filenames  
- correct DB field names  
- correct logic  
- consistent architecture  

No hallucinating. No guesswork.

---

# ⭐️ 3. Recommended Implementation Order

To build the system from scratch, follow this sequence:

---

## **Phase 1 — Database Foundation**
1. `/agent/10-prompts/01-schema-and-models.md`  
   Implement the SQLite schema + TS models.

---

## **Phase 2 — Website Analysis**
2. `/agent/10-prompts/02-shittyscore-spec.md`  
   Define the scoring system.

3. `/agent/10-prompts/03-analyzer-module.md`  
   Build the analyzer.

4. `/agent/10-prompts/04-analyzer-worker-cli.md`  
   Build the worker that analyzes all leads.

---

## **Phase 3 — Email Templates**
5. `/agent/10-prompts/08-email-templates.md`  
   Create the 5-step sequences per industry.

---

## **Phase 4 — Backend API**
6. `/agent/10-prompts/05-api-leads-and-events.md`  
   Create `/api/leads` + `/api/email-events`.

---

## **Phase 5 — Frontend Dashboard**
7. `/agent/10-prompts/06-next-leads-list.md`  
   Leads list page.

8. `/agent/10-prompts/07-next-lead-detail.md`  
   Lead detail page.

---

## **Phase 6 — Lead Importing (Google Places)**
9. `/agent/10-prompts/09-places-spec.md`  
   Understand the importer behavior.

10. `/agent/10-prompts/10-places-client.md`  
    Build the Google Places client.

11. `/agent/10-prompts/11-places-import-cli.md`  
    Build the CLI importer.

12. `/agent/10-prompts/12-places-admin-endpoint.md`  
    Add an optional admin API to trigger imports.

---

## **Phase 7 — Email Sending System**
13. `/agent/10-prompts/13-postmark-send-email.md`  
    Build Postmark-based sendEmail + sendLeadEmailAndLog.

---

## **Phase 8 — Outreach Automation**
14. `/agent/10-prompts/14-outreach-worker.md`  
    Build the outreach worker that sends step 1–5 emails.

---

## **Phase 9 — Email Replies**
15. `/agent/10-prompts/15-postmark-inbound-webhook.md`  
    Build inbound reply handling + status updates.

---

# ⭐️ 4. How to Instruct Your Agent

## **Backend module example**

```
Read agent/10-prompts/13-postmark-send-email.md
and agent/02-database-and-models.md.

Then implement services/emailSender.ts
using Postmark exactly as described.
```

---

## **Next.js page example**

```
Read agent/10-prompts/06-next-leads-list.md
and agent/03-api-and-frontend.md.

Implement apps/web/app/leads/page.tsx
following the spec exactly.
```

---

## **Cron worker example**

```
Read agent/10-prompts/14-outreach-worker.md.

Implement scripts/runOutreach.ts
using sendLeadEmailAndLog from emailSender.ts.
```

---

# ⭐️ 5. Keeping Everything in Sync

Whenever you update the design:

1. Modify the appropriate `.md` file in `/agent`.
2. Then tell your IDE agent:

```
Re-read agent/01-architecture.md and agent/02-database-and-models.md.
Follow the updated architecture from now on.
```

This ensures future code stays consistent.

---

# ⭐️ 6. Folder Structure Overview

Your repo will look something like:

```
/agent
  00-overview.md
  01-architecture.md
  02-database-and-models.md
  03-api-and-frontend.md
  /10-prompts
    01-schema-and-models.md
    02-shittyscore-spec.md
    ...
    15-postmark-inbound-webhook.md

/backend
  services/
  routes/
  scripts/

/apps/web
  app/leads/
  app/leads/[id]/
```

This mirrors a real production-grade documented system.

---

# ⭐️ 7. Why This Works So Well

This workflow transforms the AI into:

- a senior engineer who **reads docs**,  
- a junior engineer who **implements tasks**,  
- and a consistent contributor who **never breaks architecture**.

You get **coherent**, **aligned**, **production-quality** output across dozens of files — something impossible without this structure.

---

# ⭐️ 8. Next Improvements (Optional)

You can add prompts for:

- SMS follow-ups  
- LLM-based lead enrichment  
- AI-generated personalized snippets  
- Lead scoring based on city demographics  
- Multi-inbox rotation (Instantly-style)  
- Admin dashboards  
- User accounts / auth  

Just drop new prompts into `/agent/10-prompts`.

---

# ✔️ Done

You now have a complete guide for using `/agent` with any AI IDE agent.

This is the system I use to build large multi-file projects with perfect consistency.
