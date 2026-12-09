# Scenario 41: Claim Verification & Source Cross-Checker

**Architecture Pattern:** Claim Splitting + Independent Evidence Synthesis  
**Difficulty:** Foundations Exam  
**Core Concepts:** Atomic Decomposition, Source Independence, Citation Grounding, Epistemic Calibration

---

## 1. The Real-World Problem

A research brief or news draft often packs three or four separate facts into a single smooth sentence—for example: *"Founded in 2018, SolarGrid doubled its battery capacity in 2025 after winning a $40M DOE grant."* When you ask an AI to "fact-check this paragraph," it frequently stamps the whole sentence `"True"` even if the company was actually founded in 2019 or the grant was $14M, or worse, cites a blog post that just repeated the same draft claim.

## 2. Plain-English Architectural Goal

Break every draft into **atomic, single-fact claims**, retrieve **independent primary sources** separately for each claim, and force a strict verdict (`Supported`, `Contradicted`, or `Unverified`)—never blending unverified guesses with confirmed facts.

## 3. Step-by-Step Workflow Breakdown

```text
[Article Draft / Briefing Paragraph]
               │
               ▼
[1. Atomic Claim Splitter (AI)]    ──► Breaks compound sentences into single testable facts
               │
               ▼
[2. Primary Source Retriever (Tool)] ──► Searches official filings, registries & primary docs per claim
               │
               ▼
[3. Source Independence Filter (Code)] ──► Deduplicates mirrors & drops circular/self-referential URLs
               │
               ▼
[4. Claim-vs-Source Verifier (AI)] ──► Tags each claim: Supported | Contradicted | Unverified
               │
               ▼
[5. Fact-Check Ledger]             ──► Links every verdict to verbatim source quotes + URLs
```

## 4. Why "Atomic Splitting + Source Independence" Is Critical

| Verification Mistake | Architectural Fix |
| :--- | :--- |
| Compound sentence passes check because 2 of 3 facts are right | **Claim Splitting** isolates founding year, capacity growth, and grant amount as separate checks |
| Three news sites quote the same press release, faking "3 sources" | **Source Independence Filter** clusters syndicated copies and prioritizes primary records (SEC/DOE/press archive) |
| Model uses training memory when search returns nothing | **Strict Unverified Rule** mandates `Unverified` whenever retrieved text lacks direct confirmation |
| Reviewer cannot tell *why* a claim was marked `Contradicted` | **Verbatim Evidence Quote** pairs the claim directly with the conflicting source excerpt |

## 5. Structured Output Contract

```json
{
  "draft_id": "BRIEF-2026-19",
  "claims": [
    {
      "claim_id": "C-01",
      "atomic_claim": "SolarGrid was founded in 2018.",
      "verdict": "Contradicted",
      "source_quote": "SolarGrid Inc. was incorporated in Delaware in March 2019.",
      "source_url": "https://registry.example.gov/filings/solargrid-2019",
      "source_type": "Primary Corporate Registry"
    },
    {
      "claim_id": "C-02",
      "atomic_claim": "SolarGrid received a $40M DOE grant.",
      "verdict": "Supported",
      "source_quote": "Department of Energy Award #DE-00912: $40,000,000 to SolarGrid Inc.",
      "source_url": "https://energy.gov/awards/de-00912",
      "source_type": "Primary Government Record"
    },
    {
      "claim_id": "C-03",
      "atomic_claim": "SolarGrid doubled its battery capacity in 2025.",
      "verdict": "Unverified",
      "source_quote": null,
      "source_url": null,
      "source_type": "No independent primary source retrieved"
    }
  ]
}
```

## 6. Guardrails & Failure Handling

- **Three-State Verdict Only:** Claims can only be `Supported`, `Contradicted`, or `Unverified`. Vague labels like `"Likely True"` are disallowed by the JSON schema.
- **Context Isolation per Claim:** Each claim is verified with only its own retrieved snippets in context, preventing facts from Claim A from accidentally bleeding into Claim B.
- **Publish Blocker Gate:** Any draft containing a `Contradicted` claim is blocked from publication until an editor resolves or removes the line.

## 7. Key Architect Takeaway

> Truth is **granular**. Split compound prose into atomic facts, verify each against independent primary records, and treat `Unverified` as a first-class, honest outcome.
