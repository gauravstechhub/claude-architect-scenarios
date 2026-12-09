# Scenario 29: On-Call Incident Runbook Copilot

**Architecture Pattern:** Read-Only Telemetry + Human-Gated Remediation  
**Difficulty:** Foundations Exam  
**Core Concepts:** Least Privilege (Read-Only Tools), Human-in-the-Loop Confirmation, Runbook Grounding, Blast-Radius Control

---

## 1. The Real-World Problem

When an alert fires at 2:00 a.m., an on-call engineer has to jump between error dashboards, recent deployment logs, and a dozen wiki runbooks while half-asleep. Giving an AI assistant full admin access to automatically restart servers or roll back production databases is far too dangerous—one misdiagnosis could turn a minor latency spike into a full outage.

## 2. Plain-English Architectural Goal

Give the AI **strictly read-only observability tools** to gather recent metrics, logs, and deploy history, match the symptoms to an approved team runbook, and draft a remediation plan. Before any restart, rollback, or config change can execute, enforce a **hard human confirmation gate**.

## 3. Step-by-Step Workflow Breakdown

```text
[Pager Alert: "Checkout 5xx Rate > 5%"]
              │
              ▼
[1. Read-Only Telemetry Fetcher (Tools)] ──► Queries metrics, error logs, last deploy SHA
              │
              ▼
[2. Runbook Matcher & Diagnosis (AI)]    ──► Matches symptoms to Runbook #RB-14
              │
              ▼
[3. Human Confirmation Gate (Gate)]      ──► Displays exact command + blast radius; waits for ACK
              │
              ├── Engineer Declines / Edits ──► Logs note & escalates to service owner
              │
              ▼ Engineer Confirms ("APPROVE")
[4. Scoped Action / Incident Summary]    ──► Executes approved step & records audit trail
```

## 4. Least Privilege & Human-Gated Safety Matrix

| Action Category | Tool Permission | Human Approval Required? |
| :--- | :--- | :--- |
| Reading error logs, CPU metrics, deploy history | `read:telemetry` (Read-Only) | No — safe to run automatically |
| Searching internal incident runbooks | `read:runbooks` (Read-Only) | No — safe to run automatically |
| Restarting a service pod or rolling back release | `write:remediation` (Scoped) | **Yes — mandatory explicit confirmation** |
| Database schema changes or deleting resources | Not exposed to agent | Blocked at tool registry level |

## 5. Structured Output Contract

```json
{
  "alert_id": "inc-9482",
  "suspected_root_cause": "Deploy #412 introduced a missing REDIS_URL env var in checkout-api",
  "matched_runbook": "RB-14: Checkout 5xx Spike After Release",
  "evidence": [
    "5xx rate jumped from 0.1% to 6.8% 3 minutes after deploy sha 9c12b4",
    "Top log error: ECONNREFUSED 127.0.0.1:6379"
  ],
  "proposed_action": {
    "command": "kubectl rollout undo deployment/checkout-api",
    "blast_radius": "Reverts checkout-api to release #411 (approx. 45s rolling restart)",
    "requires_human_approval": true
  }
}
```

*Tip:* Always display the **exact command** and **expected blast radius** in the confirmation prompt so an on-call engineer never approves a vague summary.

## 6. Guardrails & Failure Handling

- **Read-Only Default:** The copilot's diagnostic loop runs with read-only API tokens; write tools cannot even be invoked unless a signed human approval token is attached.
- **No Unbounded Telemetry Loops:** Cap diagnostic queries at 4 read-only tool calls and a 15-second timeout so alert triage stays fast under load.
- **Runbook Citation Requirement:** Every recommended remediation step must cite a specific runbook ID or be explicitly labeled `Ad-Hoc Suggestion (Not in Runbook)`.
- **Stale or Unavailable Metrics Fallback:** If the metrics API times out, report which telemetry sources failed instead of guessing service health.

## 7. Key Architect Takeaway

> In production operations, separate **investigation** from **mutation**. Automate fast read-only evidence gathering, and keep a **mandatory human confirmation gate** in front of every state-changing action.
