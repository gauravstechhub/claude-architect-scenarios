# Scenario 48: Prompt & Model Upgrade Shadow Evaluator

**Architecture Pattern:** Parallel Shadow Replay + Regression Gate  
**Difficulty:** Foundations Exam  
**Core Concepts:** Offline Evaluation, Regression Testing, Golden Input Replay, Release Gates

---

## 1. The Real-World Problem

You want to upgrade your production support assistant to a newer model version—or tweak its system prompt to be more concise. On two manual test chats, the new version looks great.

Ship that change directly to 100% of users, however, and hidden regressions appear fast: maybe JSON formatting breaks on 4% of edge-case inputs, citation accuracy drops on multi-document questions, or tail latency doubles.

## 2. Plain-English Architectural Goal

Before promoting any prompt or model change to production, run a **parallel shadow replay**: send 100 real, anonymized production inputs through both the **Baseline** (current production setup) and the **Candidate** (proposed upgrade), score both with deterministic and rubric checks, and **block rollout automatically** if any key metric regresses.

## 3. Step-by-Step Workflow Breakdown

```text
[100 Anonymized Production Inputs]
      │
      ├──► [1A. Baseline Runner]  ──► Current prod prompt + model (outputs & latency)
      │
      └──► [1B. Candidate Runner] ──► Proposed prompt + model (outputs & latency)
                │
                ▼
[2. Deterministic Scorer (Code)]   ──► Checks JSON schema validity, tool args, & p95 latency
                │
                ▼
[3. Grounding / Quality Judge]     ──► Compares citation accuracy & refusal correctness
                │
                ▼
[4. Regression Gate (Code)]        ──► Pass only if Candidate >= Baseline thresholds
      │
      ├── Pass ──────────────────────► [Approve Canary Rollout (5% Traffic)]
      │
      └── Regression Detected ───────► [Block Deploy & Emit Side-by-Side Diff Report]
```

## 4. Why "Shadow Replay + Regression Gate" Beats Gut-Feel Testing

Prompt changes often fix one bug while quietly breaking three others:

| Evaluation Method | Coverage | Catches Silent Regressions? |
| :--- | :--- | :--- |
| "Tried 3 prompts in playground" | Tiny, happy-path bias | No |
| Wait for user complaints in prod | Live users absorb failures | Too late |
| **100-input shadow replay + gate** | **Real edge cases & formatting rules** | **Yes, before 1% of users see it** |

## 5. Structured Evaluation Scorecard Contract

The regression gate compares baseline and candidate runs across hard pass/fail thresholds:

```json
{
  "eval_run_id": "eval-2026-12-09-v4",
  "sample_size": 100,
  "baseline_id": "prompt-v12-stable",
  "candidate_id": "prompt-v13-concise",
  "metrics": {
    "json_validity_rate": { "baseline": 1.0, "candidate": 0.96, "min_delta": 0.0 },
    "citation_accuracy": { "baseline": 0.94, "candidate": 0.95, "min_delta": -0.01 },
    "p95_latency_ms": { "baseline": 1820, "candidate": 1640, "max_regression_pct": 15 }
  },
  "gate_decision": "BLOCK",
  "blocking_reason": "json_validity_rate dropped from 100% to 96% (4 schema failures)"
}
```

## 6. Guardrails & Failure Handling

- **Deterministic Checks First:** Always check JSON validity, required keys, enum constraints, and latency in plain code before running any LLM-as-judge comparison.
- **Anonymize Production Inputs:** Strip customer PII before saving inputs into your evaluation dataset.
- **Zero Side-Effect Tool Stubs:** During shadow replay, mock or sandbox write-capable tools (like `create_refund` or `send_email`) so test runs never mutate live customer accounts.

## 7. Key Architect Takeaway

> Never ship prompt or model upgrades on vibes. **Replay real production inputs in parallel** and let an automated regression gate block broken changes before users ever see them.
