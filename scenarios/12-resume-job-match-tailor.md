# Scenario 12: Resume & Job Match Tailor

**Architecture Pattern:** Fact-Locked Grounding + Diff Check  
**Difficulty:** Beginner  
**Core Concepts:** Fact Grounding, Hallucination Prevention, Deterministic Diffing, Structured Ledgers

---

## 1. The Real-World Problem

Job seekers often paste their resume and a dream job description into an AI chat and say, *"Rewrite my resume so I match 100%."* Without strict boundaries, helpful models quietly invent metrics (*"Increased revenue by 40%"*), upgrade *"assisted with SQL"* into *"architected enterprise data warehouses"*, or slip in required tools the candidate has never used.

## 2. Plain-English Architectural Goal

Build a tailoring assistant that **only selects and rephrases verified accomplishments** from a structured experience ledger, then runs a **diff check** to prove no new skills, employers, or numbers were invented.

## 3. Step-by-Step Workflow Breakdown

```text
[Job Description + Verified Experience Ledger]
         │
         ▼
[1. Requirement Extractor (AI)]  ──► Lists top 6 must-have skills & outcomes from JD
         │
         ▼
[2. Evidence Matcher (Code/AI)]  ──► Maps JD requirements to verified ledger bullet IDs
         │
         ▼
[3. Fact-Locked Writer (AI)]     ──► Rewrites selected bullets using JD phrasing only
         │
         ▼
[4. Skill & Metric Diff Gate]    ──► Flags any number, tool, or title absent from ledger
```

### Why Each Step Matters
- **Verified Experience Ledger:** Keeps a single source of truth (every role, date, tool, and real metric) separate from the formatting template.
- **Evidence Matcher:** Identifies genuine gaps early so the model highlights transferable experience honestly instead of fabricating missing qualifications.
- **Skill & Metric Diff Gate:** Uses deterministic code to extract numbers, percentages, and proper nouns from the generated resume and verify every single one appears in the original ledger.

## 4. Structured Contract: Verified Ledger Entry vs. Tailored Output

| Field | Verified Ledger (Source of Truth) | Tailored Output Rule |
| :--- | :--- | :--- |
| Role & Dates | `Support Lead, Acme (2023–2025)` | Must match character-for-character |
| Verified Tools | `["Zendesk", "SQL", "Notion"]` | Cannot add unverified tools (e.g., `"Snowflake"`) |
| Verified Metrics | `["Reduced ticket backlog by 22%"]` | Exact numbers only; never round up or invent new `%` |
| Gap Handling | Missing `"Python"` requirement | Moved to a `"Gaps to Address in Cover Letter"` note |

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You are a career coach tailoring resume bullets strictly from <verified_ledger> to match <job_description>.

Rules:
1. Every bullet you write MUST cite its source bullet ID from <verified_ledger> (e.g., [exp-04]).
2. You may adjust wording to mirror terminology in <job_description>, but you MUST NOT add new tools, job titles, certifications, or numbers.
3. If a job requirement has no supporting evidence in <verified_ledger>, list it under "missing_requirements" instead of inventing experience.
4. Keep each bullet to one crisp action-plus-outcome sentence.
```

## 6. Guardrails & Failure Handling

- **Deterministic Number & Keyword Check:** After the model writes the tailored draft, a script checks every digit, percentage, and capitalized tool name against the ledger. Any ungrounded token triggers a block and highlights the exact mismatch.
- **Honest Gap Report:** Rather than hiding missing skills, the output includes a brief prep checklist (*"JD asks for Python; your ledger shows SQL only—consider mentioning your SQL automation work"*).
- **Source Traceability:** Each tailored bullet stores its `source_id` so the applicant can inspect how the wording evolved.

## 7. Key Architect Takeaway

> Never trust a rewrite model on the honor system when truth matters. Pair **fact-locked source IDs** with a **deterministic diff check** so fluency never turns into fabrication.
