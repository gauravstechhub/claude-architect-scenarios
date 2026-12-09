# Template: Multi-Agent Handoff Contract

Passing a parent agent's entire messy conversation history to a worker subagent wastes tokens, creates role confusion, and triggers hidden drift. Reliable multi-agent systems communicate through **explicit, scoped handoff contracts**: the Orchestrator sends only the task brief and minimal context slice, and the Worker returns structured results plus explicit uncertainty or blocker status.

---

## 1. Orchestrator -> Worker Task Brief (Input Contract)

Use this copy-and-fill JSON envelope whenever an Orchestrator delegates a subtask to a specialized Worker or Subagent:

```json
{
  "schema_version": "1.0",
  "handoff_id": "hof_20260410_019",
  "parent_run_id": "run_8841",
  "worker_role": "billing_policy_verifier",
  "objective": "Verify whether Order #4821 is eligible for a damaged-item refund under current return policy.",
  "constraints": [
    "Use only the provided context_slice and allowed_tools.",
    "Do not contact the customer or issue a refund.",
    "Report status='blocked' if order delivery date or policy rule is missing."
  ],
  "allowed_tools": [
    "get_order_details",
    "search_return_policy"
  ],
  "context_slice": {
    "order_id": "ORD-4821",
    "customer_tier": "standard",
    "reported_issue": "Ceramic mug arrived cracked",
    "photo_attached": true
  },
  "expected_output_schema": "refund_eligibility_v1",
  "budget": {
    "max_turns": 4,
    "max_tool_calls": 3,
    "timeout_seconds": 30
  }
}
```

### Input Contract Field Guide

| Field | Purpose | Anti-Pattern to Avoid |
| :--- | :--- | :--- |
| `worker_role` & `objective` | Gives the subagent one crisp job | Vague prompts like *"help with this customer"* |
| `allowed_tools` | Least-privilege tool slice enforced in code | Giving every worker access to all system tools |
| `context_slice` | Passes **only** facts/IDs needed for this step | Dumping 40 turns of parent chat history |
| `expected_output_schema` | Locks the return shape for deterministic merging | Free-form essays the Orchestrator must re-parse |
| `budget` | Caps turns, tool calls, and wall-clock time | Unbounded worker loops that stall the parent run |

---

## 2. Worker -> Orchestrator Result Contract (Output Contract)

Every Worker must return a structured envelope—especially when it **cannot** finish cleanly:

```json
{
  "schema_version": "1.0",
  "handoff_id": "hof_20260410_019",
  "worker_role": "billing_policy_verifier",
  "status": "blocked",
  "confidence": "medium",
  "summary": "Order #4821 was delivered 18 days ago, but the damaged-item window for ceramic goods is ambiguous in the 2026 policy.",
  "structured_result": {
    "order_id": "ORD-4821",
    "delivered_at_iso": "2026-03-23T16:10:00Z",
    "eligible": null,
    "policy_section": "section_4_fragile_items"
  },
  "evidence_refs": [
    "tool:get_order_details(ORD-4821)",
    "doc:return_policy_2026#section_4"
  ],
  "blocker": {
    "reason_code": "ambiguous_policy_rule",
    "missing_info": "Clarification on whether fragile items use the 14-day or 30-day damage window.",
    "suggested_next_step": "escalate_to_human_reviewer"
  },
  "usage": {
    "turns_used": 2,
    "tool_calls_used": 2
  }
}
```

### Valid `status` Values & Deterministic Routing

| Worker `status` | Meaning | Orchestrator Code Action |
| :--- | :--- | :--- |
| `"completed"` | All required output fields populated with verified evidence | Validate against schema; merge into workflow state |
| `"partial"` | Some subtasks succeeded; budget hit or minor non-critical gap | Keep verified fields; decide whether to run fallback or flag gap |
| `"blocked"` | Missing input, ambiguous policy, or permission denied | **Stop retrying** same worker; ask user or escalate to human |
| `"failed"` | Tool outage, timeout, or invalid output after bounded retries | Retry once with backoff if transient; otherwise route to fallback |

---

## 3. Copy-and-Fill Markdown Worker Brief Template

When pairing a structured envelope with a clean Markdown prompt for a subagent:

```markdown
## Worker Assignment: [Worker Role]
- **Objective:** [Single measurable goal]
- **Inputs Provided:** [List exact IDs / snippets in context_slice]
- **Allowed Tools:** [List 1–3 read-only or scoped tools]
- **Do Not:** [Explicitly forbid out-of-scope edits, guessing, or external writes]
- **If Blocked or Uncertain:** Set `status` to `"blocked"`, keep uncertain fields `null`, and fill `blocker.missing_info` instead of guessing.
```

---

## 4. Handoff Design Checklist (Exam & Production Check)
- [ ] Does the Worker receive a **minimal `context_slice`** instead of the full parent conversation?
- [ ] Is the Worker's `allowed_tools` list restricted strictly to what its subtask needs?
- [ ] Can the Worker explicitly return `status: "blocked"` or `"partial"` with a structured `blocker` reason instead of hallucinating?
- [ ] Does every Worker invocation carry a hard **turn, tool-call, and timeout budget** enforced by code?
- [ ] Does the Orchestrator validate the Worker's JSON output before passing it to the next step?
