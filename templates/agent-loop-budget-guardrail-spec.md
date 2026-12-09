# Template: Agent Loop Budget & Guardrail Spec

Autonomous agent loops are powerful when the number of steps isn't known upfront—but without hard limits in orchestrator code, a single confused tool call can spiral into infinite retries, blown token budgets, and stalled user sessions. **Every agent loop must be bounded by deterministic ceilings and a graceful partial-output fallback.**

---

## 1. Copy-and-Fill Loop Budget Config

Define these hard limits in your orchestrator configuration **before** launching any agent loop:

```json
{
  "schema_version": "1.0",
  "agent_name": "incident_triage_agent",
  "loop_limits": {
    "max_turns": 8,
    "max_tool_calls": 12,
    "max_wall_clock_seconds": 45,
    "max_cumulative_input_tokens": 35000,
    "max_cumulative_output_tokens": 4000,
    "max_estimated_cost_usd": 0.25
  },
  "loop_detection": {
    "repeat_call_threshold": 2,
    "normalize_args_for_dedupe": true,
    "max_consecutive_tool_errors": 3
  },
  "graceful_wrapup": {
    "soft_warning_at_turns_remaining": 1,
    "on_limit_reached": "return_checkpoint_partial"
  }
}
```

### Budget Limit Field Guide

| Limit | What It Prevents | Recommended Starter Range |
| :--- | :--- | :--- |
| `max_turns` | Endless back-and-forth reasoning loops | `5 – 10` for interactive tasks; `15 – 25` for deep research |
| `max_tool_calls` | Spraying dozens of redundant searches in one turn | `6 – 15` per run |
| `max_wall_clock_seconds` | Hung external APIs blocking the user | `30 – 90` seconds (interactive) |
| `max_cumulative_input_tokens` | Context snowballing driving runaway bills | Set to `2x–4x` your normal single-run average |
| `max_cumulative_output_tokens` | Runaway verbose drafts exhausting output limits | `2,000 – 6,000` tokens per run |
| `max_estimated_cost_usd` | Hard spend cap per user workflow | `$0.10 – $0.50` for self-service tasks |
| `max_consecutive_tool_errors` | Repeatedly hitting a down upstream API | `2 – 3` consecutive failures |
| `repeat_call_threshold` | Agent calling the exact same failing tool repeatedly | `2` identical calls max |

---

## 2. Deterministic Stop Conditions & Guardrail Actions

Application code must check these conditions on **every** loop iteration—never rely on the model deciding when to stop:

| Guardrail Trigger | Deterministic Check in Code | Immediate System Action |
| :--- | :--- | :--- |
| **Max Turns Reached** | `turns_used >= max_turns` | Stop calling tools; execute checkpoint/partial-output fallback |
| **Max Tool Calls Reached** | `tool_calls_used >= max_tool_calls` | Reject further tool calls; ask model once for summary from existing context (or return checkpoint) |
| **Repeat-Call Loop** | Same `tool_name` + normalized arguments called `>= 2` times | Block the duplicate call; return actionable hint: `"Already called with same args; use prior result or try a different step."` |
| **Consecutive Tool Errors** | `consecutive_errors >= 3` across tool calls | Trip circuit breaker; halt loop and surface degraded/blocked status |
| **Token / Cost Ceiling** | `total_input_tokens >= max_input` OR `total_output_tokens >= max_output` OR `cost >= max_usd` | Hard-stop model calls immediately; return saved checkpoint without making another LLM call |
| **Wall-Clock Timeout** | `elapsed_seconds >= max_wall_clock_seconds` | Cancel in-flight async tool; return last valid checkpoint state |

---

## 3. Soft Warning vs. Hard Stop Pattern

Do not surprise the model (or user) with a sudden empty error at turn `8`. Pair a **soft wrap-up nudge** with a **hard code cutoff**:

1. **At `turns_remaining == 1` (Soft Warning):** Code strips write/search tools and injects a system status note:
   `"[SYSTEM BUDGET NOTICE]: Final turn reached. Do not request more tools. Summarize verified findings and list any remaining gaps."`
2. **At `turns_remaining == 0` or Token Ceiling (Hard Stop):** Code stops calling the model altogether and returns the **Checkpoint & Partial-Output Contract** below.

---

## 4. Checkpoint & Partial-Output Fallback Contract

Update a lightweight checkpoint state in code after every verified step so stopping early still yields useful, honest output:

```json
{
  "schema_version": "1.0",
  "run_id": "run_9024",
  "status": "partial_budget_reached",
  "termination_reason": "max_tool_calls_reached",
  "completed_steps": [
    "Fetched incident metadata for INC-774",
    "Retrieved last 10 error logs from billing-service"
  ],
  "partial_findings": "Error spike began at 14:05 UTC after deployment v2.14.2.",
  "unverified_gaps": [
    "Did not inspect database connection pool metrics due to tool budget limit."
  ],
  "next_recommended_action": "Review billing-service v2.14.2 diff or authorize a follow-up DB check.",
  "usage_summary": {
    "turns_used": 6,
    "tool_calls_used": 12,
    "cumulative_input_tokens": 18420
  }
}
```

> **Rule of Thumb:** A partial answer that clearly separates **verified findings** from **unverified gaps** is always safer than forcing an agent to guess under budget pressure.

---

## 5. Loop Guardrail Checklist (Exam & Production Check)
- [ ] Are `max_turns`, `max_tool_calls`, `max_wall_clock_seconds`, and `max_cumulative_input_tokens` all enforced in **code**?
- [ ] Does the orchestrator detect **repeat identical tool calls** (same tool + normalized args) and break the cycle?
- [ ] Does a **consecutive tool error** circuit breaker halt the loop instead of hammering a broken API?
- [ ] Does the model receive a **1-turn soft wrap-up warning** with tools removed before the hard cutoff?
- [ ] When any limit trips, does the workflow return a structured **checkpoint / partial-output** payload showing verified facts vs. remaining gaps?
