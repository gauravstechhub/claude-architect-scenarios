# Scenario 15: Apartment Lease Red-Flag Reviewer

**Architecture Pattern:** Clause Extraction + Checklist Verification  
**Difficulty:** Intermediate  
**Core Concepts:** Verbatim Grounding, Checklist Gates, Scope Disclaimers, Deterministic Coverage

---

## 1. The Real-World Problem

Standard apartment leases run 15–30 pages of dense boilerplate where unusual fees, automatic renewal traps, or unfair repair clauses hide on page 19. Asking an AI *"Is this lease okay?"* often produces a vague summary that skips silent omissions (like missing security deposit return timelines) or misquotes a clause from memory.

## 2. Plain-English Architectural Goal

Scan the lease against a **structured tenant checklist**, require the model to **quote every relevant clause verbatim with its section/page**, classify risks clearly, and wrap everything with a **clear non-legal-advice disclaimer**.

## 3. Step-by-Step Workflow Breakdown

```text
[Uploaded Lease PDF + Tenant Checklist]
         │
         ▼
[1. Section Chunker (Code)]        ──► Splits lease into numbered sections & pages
         │
         ▼
[2. Clause Extractor (AI)]         ──► Quotes verbatim text for each checklist item
         │
         ▼
[3. Verbatim Quote Check (Code)]   ──► Verifies quoted text exists in source document
         │
         ▼
[4. Risk & Gap Scorer (AI)]        ──► Labels Normal / Unusual / Missing + plain summary
         │
         ▼
[5. Disclaimer & Review Report]    ──► Outputs structured table + "Not Legal Advice" banner
```

### Why Each Step Matters
- **Tenant Checklist:** Guarantees the reviewer checks all 10 high-stakes areas (deposit return, early termination, subletting, entry notice, auto-renewal, repair responsibility) instead of only summarizing what sounds interesting.
- **Verbatim Quote Check:** Deterministic substring matching confirms the AI didn't paraphrase or hallucinate a clause before labeling it a red flag.
- **Missing-Clause Detection:** Highlights when a protection is *absent* from the contract, not just when bad wording is present.

## 4. Checklist Verification Contract

| Checklist Category | Expected Protection | Possible Statuses |
| :--- | :--- | :--- |
| Security Deposit | Itemized deductions & return deadline stated | `Standard` / `Unusual` / `Not Mentioned` |
| Landlord Entry | Written advance notice (commonly 24–48h) | `Standard` / `Unusual` / `Not Mentioned` |
| Auto-Renewal | Clear opt-out window before lock-in | `Standard` / `Unusual` / `Not Mentioned` |
| Early Termination | Defined buyout or notice rules | `Standard` / `Unusual` / `Not Mentioned` |

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You are reviewing a residential lease against <tenant_checklist> to help a renter prepare questions before signing.

Rules:
1. For each checklist item, first copy the EXACT verbatim quote and section/page number from <lease_sections>.
2. If the lease says nothing about a checklist item, set verbatim_quote to null and status to "Not Mentioned".
3. Classify each item as "Standard", "Unusual", or "Not Mentioned", and explain why in plain English.
4. Suggest 1 polite question the renter can ask the landlord.
5. Never give formal legal advice or claim a clause is legally void in a specific jurisdiction.
```

## 6. Guardrails & Failure Handling

- **Mandatory Non-Legal-Advice Banner:** Application code prepends a fixed disclaimer to every report (*"Educational summary only—not legal advice. Consult a local tenant union or attorney for binding guidance."*).
- **Quote Verification Gate:** If a returned `verbatim_quote` fails fuzzy/exact substring verification against the extracted PDF text, that item is re-queried once or marked `"Quote Unverified — Inspect Page Manually"`.
- **OCR Quality Check:** If scanned lease pages yield garbled or empty text, the pipeline halts immediately at Step 1 and requests a clearer scan instead of guessing.

## 7. Key Architect Takeaway

> For high-stakes document review, never let an AI jump straight to a verdict. Enforce **checklist coverage**, require **verbatim quotes verified in code**, and state clear scope boundaries.
