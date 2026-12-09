# Scenario 30: API Version Migration & Breaking-Change Mapper

**Architecture Pattern:** Schema Diff + Per-Endpoint Worker  
**Difficulty:** Intermediate  
**Core Concepts:** Deterministic Schema Diffing, Fan-Out Workers, Compiler Verification, Context Isolation

---

## 1. The Real-World Problem

Upgrading client code from API `v1` to `v2` across 30 endpoints is repetitive, brittle work. Asking an AI model to read two massive OpenAPI specs and rewrite the whole application in one shot leads to context overload, silently skipped endpoints, and hallucinated field names that break at runtime.

## 2. Plain-English Architectural Goal

Compute the exact list of breaking changes between `v1` and `v2` using **deterministic OpenAPI diff code** first. Then fan out one lightweight **worker per affected endpoint** to generate targeted migration snippets, and run a **compiler/type-checker** on every generated example before presenting the playbook.

## 3. Step-by-Step Workflow Breakdown

```text
[OpenAPI v1 Spec] + [OpenAPI v2 Spec]
              │
              ▼
[1. Deterministic Schema Differ (Code)] ──► Outputs exact JSON list of breaking changes
              │
     ┌────────┴────────┬────────────────┐
     ▼                 ▼                ▼
[Worker: /orders] [Worker: /users] [Worker: /invoices] ──► Isolated per-endpoint patches
     │                 │                │
     └────────┬────────┴────────────────┘
              ▼
[2. Type-Check & Compiler Gate (Tool)]  ──► Compiles every snippet against v2 types
              │
              ▼
[3. Verified Migration Playbook]        ──► Per-endpoint before/after + manual flags
```

## 4. Why "Schema Diff + Per-Endpoint Worker" Works

| Step | Handled By | Why |
| :--- | :--- | :--- |
| Detecting renamed, removed, or re-typed fields | Deterministic Spec Differ | Never misses an endpoint or invents a diff |
| Generating idiomatic before/after client code | Per-Endpoint AI Worker | Tiny focused context = high accuracy |
| Proving generated code actually compiles | Type-Checker (`tsc` / `mypy`) | Catches subtle parameter & enum mismatches |
| Flagging deprecated endpoints with no v2 match | Deterministic Rule / Gate | Prevents silent data-loss workarounds |

## 5. Structured Output Contract

```json
{
  "endpoint": "POST /v2/orders",
  "change_type": "breaking_request_shape",
  "schema_diff": {
    "renamed": { "customerId": "account_id" },
    "type_changed": { "amount": "number -> integer (cents)" }
  },
  "before_snippet": "api.createOrder({ customerId: 'u_1', amount: 12.50 })",
  "after_snippet": "api.createOrder({ account_id: 'u_1', amount: 1250 })",
  "compiler_verified": true
}
```

*Tip:* Keep each worker's context strictly limited to **one endpoint's v1/v2 schema** and **the local caller file**—never the entire OpenAPI document.

## 6. Guardrails & Failure Handling

- **Bounded Compiler Retry:** If a generated snippet fails type-checking, pass the exact compiler error back to that single endpoint worker for at most **1 retry** before marking it `Needs Manual Review`.
- **No Silent Semantic Guesses:** When an endpoint is removed in `v2` with no clear replacement, flag it as `Removed — Product Decision Required` rather than inventing a workaround.
- **Deterministic Coverage Check:** Verify in code that every breaking change in the diff manifest has a corresponding entry in the final migration report.

## 7. Key Architect Takeaway

> Never ask an AI to diff two huge specifications in its head. **Compute the exact diff in code**, fan out isolated per-item workers, and **verify every code snippet with a real compiler**.
