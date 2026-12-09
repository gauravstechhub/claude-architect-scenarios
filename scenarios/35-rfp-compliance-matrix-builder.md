# Scenario 35: RFP Requirement & Compliance Matrix Builder

**Architecture Pattern:** Clause Decomposition + Grounded Evidence Bank  
**Difficulty:** Foundations Exam  
**Core Concepts:** Document Decomposition, Retrieval Grounding, Uncertainty Policy, Anti-Hallucination Gates

---

## 1. The Real-World Problem

Enterprise software RFPs (Requests for Proposal) often arrive as 80-page spreadsheets or PDFs packed with hundreds of dense security, privacy, and product questions. When teams paste a whole RFP into an AI chat and ask it to "draft responses," two dangerous failures happen: the model skims over subtle sub-requirements, and worse, it invents compliance claims (*"Yes, we support FedRAMP High"*) just to sound helpful.

## 2. Plain-English Architectural Goal

Split the massive RFP into **one atomic requirement at a time**, match each requirement against an **approved internal Evidence Bank** (SOC 2 reports, product docs, past vetted answers), and enforce a strict rule: if no approved proof exists, output `Gap — SME Needed` instead of guessing.

## 3. Step-by-Step Workflow Breakdown

```text
[80-Page RFP PDF / Spreadsheet]
          │
          ▼
[1. Clause Parser (Code + AI)]     ──► Splits compound rows into atomic requirements
          │
          ▼
[2. Evidence Bank Search (Tool)]   ──► Pulls top approved security & product snippets
          │
          ▼
[3. Grounded Mapper (AI)]          ──► Drafts status + answer using ONLY retrieved snippets
          │
          ├── Proof Found ─────────► [4. Citation Check Gate] ──► Verified row + doc ID
          │
          └── No Proof / Ambiguous ──► [Flag: "Gap — SME Needed"] ──► Route to Security/Product SME
```

## 4. Why "Clause Decomposition + Evidence Bank" Prevents Compliance Risk

| Failure Mode in Naive RFP Bots | How This Architecture Solves It |
| :--- | :--- |
| Compound questions (*"Do you encrypt at rest AND support SAML 2.0?"*) get half-answered | **Clause Decomposition** splits multi-part items into separate trackable rows |
| Model hallucinates certifications from general training memory | **Grounded Evidence Bank** restricts answers strictly to retrieved internal doc IDs |
| Outdated marketing blog posts override legal security policies | **Source Hierarchy** retrieves only from approved, versioned compliance artifacts |
| Overwhelmed reviewers don't know which answers to trust | **Explicit Gap Tagging** isolates unverified rows for Subject-Matter Experts (SMEs) |

## 5. Structured Output Contract

```json
{
  "rfp_id": "RFP-2026-ACME-04",
  "requirement_id": "SEC-14.2",
  "original_clause": "Vendor must support SAML 2.0 SSO and SCIM user provisioning.",
  "decomposed_requirements": [
    {
      "sub_id": "SEC-14.2a",
      "text": "Support SAML 2.0 Single Sign-On",
      "compliance_status": "Compliant",
      "draft_response": "Yes. SAML 2.0 SSO is supported on Enterprise plans.",
      "evidence_refs": ["DOC-SEC-019#section-3.1"],
      "sme_owner": null
    },
    {
      "sub_id": "SEC-14.2b",
      "text": "Support SCIM user provisioning",
      "compliance_status": "Gap — SME Needed",
      "draft_response": null,
      "evidence_refs": [],
      "sme_owner": "Identity Engineering"
    }
  ]
}
```

## 6. Guardrails & Failure Handling

- **Zero Uncited Claims Gate:** Deterministic code checks every `Compliant` or `Partial` row. If `evidence_refs` is empty, the row is automatically downgraded to `Gap — SME Needed`.
- **Freshness Filter:** Retrieval ignores internal policy documents older than 12 months or marked `Deprecated` so expired certifications are never quoted.
- **No Extrapolation:** Supporting SOC 2 Type II does not imply ISO 27001; the model is instructed never to infer one certification from another.

## 7. Key Architect Takeaway

> In high-stakes compliance workflows, **an honest "Gap — SME Needed" is a feature, not a failure**. Ground every claim to a versioned source ID and let code block uncited assertions.
