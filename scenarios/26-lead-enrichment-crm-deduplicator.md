# Scenario 26: Inbound Lead Enrichment & CRM Deduplicator

**Architecture Pattern:** Entity Resolution + Human Merge Preview  
**Difficulty:** Intermediate  
**Core Concepts:** Deterministic Domain Matching, Fuzzy Candidate Scoring, Safe Field Merge Rules, Human-in-the-Loop Preview

---

## 1. The Real-World Problem

Inbound demo forms are messy: someone signs up as `"Jon Smyth"` at `"acme-corp.com"` while the CRM already holds `"Jonathan Smith"` under `"Acme Corporation"` (`acme.com`). Blindly inserting every web lead creates duplicate accounts and split email histories; blindly auto-merging records risks overwriting a verified VP phone number or linking two unrelated companies that happen to share a word like `"Summit"`.

## 2. Plain-English Architectural Goal

Run **deterministic domain and fuzzy name matching in code** to surface the top 1–3 candidate CRM records, use the AI model only to compare messy job titles and enrichment notes, and present a **side-by-side merge preview** so a sales ops owner approves updates before any existing CRM record is overwritten.

## 3. Step-by-Step Workflow Breakdown

```text
[New Web Form Lead + Public Company Enrichment]
      │
      ▼
[1. Deterministic Candidate Finder (Code)] ──► Matches exact email, domain & fuzzy name
      │
      ├── No Match Found ──────────────────────► [Stage Clean New Lead + Account]
      │
      └── 1–3 Candidate Matches Found ─────────► [2. AI Entity Equivalence Check]
                                                      │
                                                      ▼
                                                [3. Non-Destructive Merge Preview]
                                                      │
                                                      ▼
                                                [Sales Ops Approves Update]
```

## 4. Dividing Entity Resolution Between Code and AI

| Step | Handled By | Why |
| :--- | :--- | :--- |
| Filtering out free webmail domains (`gmail.com`, `yahoo.com`) | Deterministic Code | Prevents merging two unrelated Gmail users into one company |
| Finding top 3 CRM candidates via email/domain/fuzzy index | Deterministic Code | Keeps context tiny—never dumps 50,000 CRM rows into a prompt |
| Judging whether `"VP Revenue Ops"` matches `"Head of RevOps"` | AI Model | Understands role synonyms and company naming variations |
| Preserving existing verified fields (`owner_id`, `phone`) | Merge Policy Code | Prevents inbound form typos from erasing verified sales data |

## 5. Structured Output Contract

```json
{
  "incoming_lead_id": "WEB-9914",
  "match_status": "probable_duplicate",
  "matched_crm_contact_id": "CON-2048",
  "match_confidence": 0.91,
  "match_signals": ["same_corporate_domain:acme.com", "name_variant:Jon/Jonathan"],
  "proposed_field_diff": {
    "job_title": { "current": "Director of Ops", "proposed": "VP Revenue Ops", "action": "update" },
    "account_owner": { "current": "Priya Patel", "proposed": "Priya Patel", "action": "preserve" },
    "notes": { "action": "append_enrichment_summary" }
  },
  "requires_human_approval": true
}
```

*Tip:* Use **append-only rules** for notes and **blank-fill-only rules** for phone numbers unless a human explicitly checks `"Overwrite existing value"`.

## 6. Guardrails & Failure Handling

- **No Bulk CRM Dumps:** Code retrieves at most 3 candidate records per lead, protecting context hygiene and token budget.
- **Free-Domain Guard:** Leads from `gmail.com`, `outlook.com`, or `icloud.com` require an exact email match to link—never domain-level matching.
- **Staged Merge Preview:** Low-confidence matches (`0.55–0.80`) surface as `"Possible Match — Confirm Before Merging"` instead of silently creating duplicates or merging wrong accounts.

## 7. Key Architect Takeaway

> Safe CRM automation relies on **narrow candidate retrieval in code**, **semantic comparison by AI**, and **non-destructive merge previews** so human-verified customer records never get silently corrupted.
