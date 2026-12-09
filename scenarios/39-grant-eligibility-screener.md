# Scenario 39: Nonprofit Grant Eligibility Screener

**Architecture Pattern:** Hard-Rule Pre-Filter + Narrative Fit Scorer  
**Difficulty:** Intermediate  
**Core Concepts:** Deterministic Pre-Filtering, Token Cost Optimization, Criteria-Based Scoring, Auditable Rejections

---

## 1. The Real-World Problem

Small nonprofits spend dozens of hours reading dense grant announcements only to discover on page 14 that they don't qualify—perhaps their annual budget is $50,000 too high, they are outside the funder's county, or the deadline passed last week. On the foundation side, program officers drown in ineligible applications and waste review capacity scoring organizations that fail basic rules.

## 2. Plain-English Architectural Goal

Evaluate every **binary, objective eligibility rule in deterministic code first** (geography, 501(c)(3) status, budget cap, deadline). Only if an applicant passes all hard gates do you spend AI tokens evaluating **narrative mission alignment**.

## 3. Step-by-Step Workflow Breakdown

```text
[Nonprofit Profile JSON] + [Grant Program Rules & Narrative]
                     │
                     ▼
[1. Hard-Rule Pre-Filter (Code)] ──► Checks tax status, state/county, budget range, deadline
                     │
                     ├── Fails Any Hard Rule
                     │      └──► [Immediate Disqualification Notice] (0 AI tokens spent!)
                     │
                     └── Passes All Hard Rules
                            │
                            ▼
[2. Mission & Program Context Loader] ──► Loads funder priorities + applicant summary
                            │
                            ▼
[3. Narrative Fit Scorer (AI)]        ──► Scores alignment (1–5) per priority with evidence quotes
                            │
                            ▼
[4. Screener Summary Card]            ──► Outputs Qualified + Fit Score + Next Action
```

## 4. Hard Rules vs. AI Judgment Division

| Screening Check | Best Handled By | Why |
| :--- | :--- | :--- |
| Is the organization a registered `501(c)(3)`? | Deterministic Code | Binary fact; zero ambiguity |
| Is `annual_budget <= $750,000` and `state == "OR"`? | Deterministic Code | Exact comparison; saves 100% of LLM cost on disqualifications |
| Is `submission_date < deadline_utc`? | Deterministic Code | Prevents off-by-one timezone errors in prose |
| Does the youth literacy program match the funder's STEM & community equity goals? | AI Narrative Scorer | Nuanced semantic alignment requiring explanation |

## 5. Structured Output Contract

```json
{
  "grant_id": "GRANT-PACIFIC-2026",
  "applicant_name": "Willamette Youth Arts",
  "hard_rule_gate": {
    "passed": true,
    "checks": [
      { "rule": "tax_status_501c3", "passed": true },
      { "rule": "service_county_multnomah", "passed": true },
      { "rule": "annual_budget_under_750k", "passed": true, "observed": 410000 },
      { "rule": "deadline_not_passed", "passed": true }
    ]
  },
  "narrative_fit": {
    "overall_score": 4,
    "max_score": 5,
    "matched_priorities": [
      {
        "priority": "After-school arts access for underserved neighborhoods",
        "applicant_evidence": "Runs free twice-weekly studio workshops at 3 Title I middle schools."
      }
    ],
    "weak_spots": ["Funder emphasizes measurable reading gains; applicant should add literacy metrics."]
  }
}
```

## 6. Guardrails & Failure Handling

- **Zero-Token Short-Circuit:** If a hard rule fails (e.g., `annual_budget: $920,000` vs. `$750,000` cap), the workflow stops at Step 1 and returns the exact rule that failed without calling the model.
- **Missing Profile Data Gate:** If `annual_budget` or `tax_status` is blank, the screener returns `Incomplete Profile — Missing Required Eligibility Field` instead of guessing `"Pass"`.
- **Advisory Score Only:** Narrative alignment scores never auto-reject an eligible applicant; they help teams prioritize which grants to pursue or review first.

## 7. Key Architect Takeaway

> **Don't burn model tokens judging nuance when a simple `if` statement already knows the answer.** Put cheap, exact deterministic gates in front of expensive AI scoring.
