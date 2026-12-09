# Scenario 50: Self-Service AI Agent Cost & Loop Supervisor

**Architecture Pattern:** Budget Circuit Breaker + Loop-Detection Gate  
**Difficulty:** Foundations Exam  
**Core Concepts:** Cost Control, Loop Detection, Circuit Breakers, Graceful Degradation

---

## 1. The Real-World Problem

When an open-ended tool-using agent tries to diagnose a broken deployment or answer a vague user request, it can easily get stuck in a **"retry spiral"**: calling `search_logs(query="error")` with the exact same arguments six times in a row, expanding context to 80,000 tokens, and racking up unexpected API bills while the user stares at a spinning loader.

Relying on the model to notice *"I am repeating myself and spending too much"* fails precisely when the model is confused.

## 2. Plain-English Architectural Goal

Wrap every autonomous agent inside a **deterministic supervisor**: a lightweight code wrapper that tracks cumulative token cost, wall-clock time, and tool-call signatures on every turn—tripping a **circuit breaker** on repeated identical calls or budget exhaustion and handing the user a clear partial-result summary.

## 3. Step-by-Step Workflow Breakdown

```text
[User Goal + Hard Policy Envelope]
      │
      ▼
[1. Agent Reasoning Step (AI)]       ──► Proposes next tool call or final answer
      │
      ▼
[2. Loop & Budget Supervisor (Code)] ──► Checks: (a) duplicate call? (b) cost <= $0.25? (c) time <= 45s?
      │
      ├── Within Caps & Novel Call ────► [3. Execute Tool] ──► Return compact output to Step 1
      │
      └── Repeat Loop OR Cap Tripped ──► [4. Circuit Breaker] ──► [5. Graceful Partial Handoff]
```

## 4. Why "External Supervisor Gates" Beat Model Self-Control

Models optimize for completing the task, not respecting your monthly cloud invoice:

| Control | Inside System Prompt | External Supervisor Code |
| :--- | :--- | :--- |
| Max spend / token ceiling | Model cannot reliably calculate live dollars | Exact token & dollar accounting per turn |
| Repeated identical tool calls | Model may keep retrying hoping for change | Hash of `(tool_name, args)` blocks after 2 repeats |
| Timeout / runaway latency | No wall-clock awareness | Hard `elapsed_ms` cutoff forces clean handoff |

## 5. Structured Policy & Telemetry Contract

Every agent run operates under an explicit, machine-enforced execution envelope:

```json
{
  "run_id": "agent-run-9012",
  "limits": {
    "max_steps": 10,
    "max_total_tokens": 12000,
    "max_cost_usd": 0.25,
    "max_wall_clock_ms": 45000,
    "max_identical_tool_calls": 2
  },
  "current_state": {
    "steps_used": 6,
    "tokens_used": 7450,
    "cost_usd": 0.09,
    "elapsed_ms": 18400,
    "duplicate_signature_hits": 2
  },
  "circuit_breaker_status": "TRIPPED_LOOP_DETECTED",
  "handoff_action": "summarize_verified_findings_and_ask_user"
}
```

## 6. Guardrails & Failure Handling

- **Canonical Call Fingerprinting:** Hash `(tool_name, sorted_json_args)` on every tool request. On the second identical call within a run, block execution and tell the model: *"Already ran with identical arguments; pivot strategy or conclude."* On a third attempt, trip the circuit breaker immediately.
- **No Raw Error Crash:** When a budget or time cap trips, never show a generic `504 Timeout` error. Force one low-cost synthesis step (using already-collected facts) that reports what succeeded, what remained unchecked, and one specific question for the user.
- **Per-Tenant Rate & Daily Quotas:** Pair per-run circuit breakers with user-level daily spend caps so one misbehaving automation cannot drain shared workspace credits.

## 7. Key Architect Takeaway

> Autonomy requires **hard external guardrails**. Put loop detection, token caps, and time limits in deterministic supervisor code—and always turn tripped breakers into helpful partial handoffs.
