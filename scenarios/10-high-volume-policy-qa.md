# Scenario 10: High-Volume Handbook & Policy Q&A

**Architecture Pattern:** Prompt Caching + Tiered Model Routing  
**Difficulty:** Foundations Exam  
**Core Concepts:** Prompt Caching (Prefix Stability), Model Tiering, Cost & Latency Budgeting, Citation & Escalation Policy

---

## 1. The Real-World Problem

An internal HR, IT, and Operations handbook bot serves 500+ employees every day. Most questions are straightforward lookups (*"How many parental leave days do full-time staff get?"* or *"How do I reset my VPN token?"*), while a smaller slice involve tricky edge cases (*"Can I carry over unused PTO across an international transfer?"*). Sending the entire 40-page policy index to a frontier reasoning model on every single turn creates painful latency and an unsustainable monthly token bill—while stripping out policies risks wrong answers.

## 2. Plain-English Architectural Goal

Structure the prompt with an **unchanging static prefix at the very top** so prompt caching reuses the heavy policy context across hundreds of daily requests at a fraction of the cost and latency. Then place a **fast, lightweight classifier** at the front door to send routine single-policy questions to a fast/low-cost model and reserve the stronger reasoning model strictly for complex multi-policy or exception cases.

## 3. Step-by-Step Workflow Breakdown

```text
[Employee Question] ("Can I carry over PTO if I transfer to the London office?")
          │
          ▼
[1. Static Prefix + Cache Key (Context)]  ──► Locks system rules + policy index at prompt top
          │
          ▼
[2. Complexity & Scope Classifier (Gate)] ──► Routes: simple lookup vs. multi-policy vs. HR escalate
          │
          ├── Simple Single-Policy ──► [3a. Fast / Low-Cost Model]   (Cached prefix + 1 policy doc)
          │
          └── Multi-Policy / Edge  ──► [3b. Strong Reasoning Model]  (Cached prefix + 2-3 policy docs)
          │
          ▼
[4. Citation & Escalation Check (Code)]   ──► Verifies [Policy §X.Y] citation exists; else escalate
          │
          ▼
[5. Grounded Answer or HR Ticket (Output)]
```

## 4. Why "Prompt Caching + Tiered Routing" Is an Essential Foundations Pattern

At high daily volume, architecture is **economics plus reliability**:

| Architectural Lever | What It Solves | What Breaks Without It |
| :--- | :--- | :--- |
| **Static Prefix Ordering** | Keeps system rules + policy index byte-identical at the top of every prompt for cache hits | Putting timestamps, user names, or dynamic chunks *above* the policies busts the cache on every call |
| **Tiered Model Routing** | Sends ~80% of simple lookups to a fast, cheap model and ~20% complex cases to a reasoning model | Paying flagship reasoning prices for *"What is the Wi-Fi password?"* wastes budget and slows replies |
| **Forced Section Citations** | Every answer must reference an exact `[Handbook §ID]` present in the loaded context | Model blends outdated assumptions with company policy |
| **Deterministic Escalation Policy** | Code routes salary, disciplinary, legal, or zero-citation answers straight to HR | Bot improvises binding exceptions to company policy |

## 5. Prompt Prefix Layout & Routing Contract

Notice how **all dynamic per-request fields go at the bottom** so the cached prefix stays stable across all 500+ employees:

```text
┌──────────────────────────────────────────────────────────┐
│ CACHED STATIC PREFIX (Identical across every request)    │
│ 1. System Rules: Cite [Policy §ID]; never invent perks   │
│ 2. Escalation Triggers: Legal, medical, pay exceptions   │
│ 3. Core HR / IT / Ops Policy Index & Canonical Rules     │
├──────────────────────────────────────────────────────────┤
│ DYNAMIC SUFFIX (Changes per employee request)            │
│ 4. Retrieved Policy Excerpt(s) + Employee Region/Role    │
│ 5. Current Employee Question                             │
└──────────────────────────────────────────────────────────┘
```

Example output from the lightweight complexity classifier:

```json
{
  "complexity": "multi_policy",
  "policies_needed": ["PTO-04", "INTL-TRANSFER-02"],
  "sensitive_escalation": false,
  "recommended_tier": "reasoning"
}
```

## 6. Guardrails & Failure Handling

- **Protect Cache Prefix Stability:** Never inject `current_timestamp`, `user_id`, or random request IDs into the top system prompt. Append user context and retrieved excerpts *after* the static policy block.
- **Citation Verification Gate:** Deterministic code checks that every returned response includes at least one valid `[Policy §ID]` from the active handbook index (or triggers the explicit escalation template).
- **Hard Escalation Categories:** Questions mentioning termination, medical accommodations, compensation disputes, or legal threats bypass automated policy interpretation and open a pre-filled HR handoff ticket.
- **Tier Fallback:** If the fast/low-cost model outputs `"insufficient_context"` or low confidence, automatically escalate that single request once to the stronger reasoning tier (or HR queue) rather than guessing.

## 7. Key Architect Takeaway

> Great high-volume AI systems are designed around **cache-friendly prompt order** and **right-sized models**: keep static knowledge pinned at the top, route easy questions to fast tiers, and require verifiable citations before answering.
