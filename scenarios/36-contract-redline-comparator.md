# Scenario 36: Contract Version Redline & Risk Summarizer

**Architecture Pattern:** Deterministic Text Diff + Playbook Escalation  
**Difficulty:** Foundations Exam  
**Core Concepts:** AI vs. Deterministic Code, Exact Diffing, Legal Playbook Grounding, Escalation Routing

---

## 1. The Real-World Problem

When a vendor sends back a revised MSA (Master Services Agreement) as a clean PDF instead of tracked changes, asking an AI model to "compare Version 1 and Version 2 and tell me what changed" is surprisingly unreliable. LLMs read by semantic gist and can easily miss a single quietly swapped word—such as changing `"reasonable liability"` to `"unlimited liability"` or `"30 days"` to `"3 days"`—buried on page 19.

## 2. Plain-English Architectural Goal

Never ask an LLM to play "spot the difference." Use **deterministic diff code** first to highlight every exact word added, deleted, or moved, then feed **only the changed clauses + your legal playbook** to the model to classify business risk and suggest approved fallback language.

## 3. Step-by-Step Workflow Breakdown

```text
[V1 Baseline Contract] + [V2 Counterparty Draft]
                     │
                     ▼
[1. Deterministic Text Diff (Code)] ──► Exact word-level additions & deletions per clause
                     │
                     ▼
[2. Change Filter (Code)]           ──► Drops whitespace/formatting noise; keeps real edits
                     │
                     ▼
[3. Playbook Retriever (Tool)]      ──► Fetches company fallback rules for affected clause types
                     │
                     ▼
[4. Risk & Fallback Analyzer (AI)]  ──► Rates severity (Low/Med/High) against playbook rules
                     │
                     ▼
[5. Redline Brief & Escalation Gate]──► Routes High-risk diffs to Legal Counsel with exact quotes
```

## 4. Why "Code Diff First, AI Second" Matters on the Exam

| Task | Handled By | Why |
| :--- | :--- | :--- |
| Detecting every added, deleted, or swapped word | Deterministic Diff Engine | 100% recall; zero chance of skimming past `"not"` or `"unlimited"` |
| Ignoring pure page-number or spacing shifts | Deterministic Normalization | Saves thousands of tokens by skipping unchanged boilerplate |
| Explaining why a changed clause increases risk | AI Model + Playbook | Maps legal phrasing to plain-English business impact |
| Deciding final contract sign-off | Human Legal Counsel | High-risk deviations require accountable human approval |

## 5. Structured Output Contract

```json
{
  "contract_id": "MSA-2026-881",
  "clause_ref": "Section 11.2 — Limitation of Liability",
  "diff_summary": {
    "removed": "reasonable direct damages capped at 12 months of fees",
    "added": "unlimited direct and consequential damages"
  },
  "playbook_rule_id": "PB-LIAB-01",
  "risk_level": "High — Legal Escalation Required",
  "plain_english_impact": "Removes our 12-month fee cap and exposes the company to uncapped consequential damages.",
  "approved_fallback_text": "Either party's aggregate liability shall not exceed fees paid in the prior 12 months.",
  "requires_counsel_approval": true
}
```

## 6. Guardrails & Failure Handling

- **Exact Quote Preservation:** The diff engine attaches the verbatim `removed` and `added` text directly to the output object so the model cannot soften or misquote the counterparty's wording.
- **Unchanged Clause Isolation:** Unedited sections are omitted from the model's context window (only clause titles remain for reference), preventing attention dilution across 40 pages.
- **Mandatory Escalation Triggers:** Any edit touching Liability, Indemnification, IP Ownership, or Governing Law triggers `requires_counsel_approval: true` in code regardless of the model's risk rating.

## 7. Key Architect Takeaway

> **LLMs are terrible diff tools and great explainers.** Let deterministic code find every exact character change, then let the model interpret those changes against a documented playbook.
