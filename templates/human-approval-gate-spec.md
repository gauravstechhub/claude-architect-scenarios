# Template: Human-in-the-Loop Approval Gate Spec

Prompt instructions alone ("please ask before sending") are **not** a safety boundary. Whenever an AI workflow can change external data—sending emails, booking meetings, issuing refunds, or updating a database—deterministic application code must pause execution and require an explicit human confirmation.

---

## 1. Action Tiering Matrix

Classify every tool or workflow action into one of three tiers **before** connecting it to a model:

| Safety Tier | Rule | Examples (Copy & Customize) | Code Enforcement |
| :--- | :--- | :--- | :--- |
| **Tier 1: Auto-Read** | Runs automatically; changes nothing | `search_help_docs`, `get_order_status`, `list_calendar_slots` | Model may invoke directly within rate/loop limits |
| **Tier 2: Confirm-Write** | Pauses for human approval before running | `send_customer_email`, `create_calendar_event`, `issue_refund_under_50`, `update_crm_note` | Tool call returns a **pending approval ID**; code executes only after user clicks Approve |
| **Tier 3: Blocked** | Never callable by AI; human-only UI | `delete_customer_account`, `issue_refund_over_500`, `bulk_update_permissions`, `export_all_users` | Tool is omitted from the model's tool list entirely |

> **Rule of Thumb:** If an action is **irreversible**, **costs money**, or **is visible to someone outside the session**, it belongs in **Confirm-Write** or **Blocked**.

---

## 2. Plain-English Preview Card Spec

Never ask a user to approve raw JSON or technical parameter names. Render a clean preview card from the tool's validated arguments:

```markdown
## Approval Required: [Action Label, e.g., Send Follow-Up Email]

- **What Will Happen:** _[1 plain-English sentence, e.g., "Send an email to 1 recipient from support@company.com."]_
- **Target / Recipient:** _[e.g., Alex Rivera (alex@example.com) — Order #4821]_
- **Exact Changes / Payload Preview:**
  - **Subject:** _[e.g., Update on your Thursday delivery]_
  - **Body / Diff:** _[Show exact text or "Status: Pending -> Refunded ($24.00)"]_
- **Reversibility & Impact:** _[e.g., "Irreversible once sent — recipient will be notified immediately."]_
- **Expires At:** _[e.g., "2026-04-10 15:30 UTC (auto-cancels in 15 minutes)"]_

[ Approve & Run ]   [ Edit Draft ]   [ Cancel ]
```

---

## 3. Timeout, Cancel & Edit Default Behavior

Deterministic code—not the AI model—must enforce what happens when a user does not click Approve:

| User Response | Default System Behavior | What the AI Model Sees Next |
| :--- | :--- | :--- |
| **Approve** | Code verifies token/expiration, runs the exact previewed payload (no silent edits), logs result | `{"status": "executed", "action_id": "act_104"}` |
| **Edit Draft** | User edits fields in UI; code re-validates and executes the **user-edited** payload | `{"status": "executed_with_edits", "updated_fields": ["body"]}` |
| **Cancel / Reject** | Action is marked `cancelled`; **zero external side effects** occur | `{"status": "cancelled_by_user", "guidance": "Do not retry this action unless the user asks again."}` |
| **Timeout (No Response)** | Action expires safely to `expired`; **never auto-approve on timeout** | `{"status": "expired", "guidance": "Inform the user the pending action timed out without running."}` |

---

## 4. Audit Log Fields

Record an immutable audit entry in your database for **every** Tier 2 gate—whether approved, cancelled, or expired:

```json
{
  "audit_id": "aud_20260410_0091",
  "workflow_run_id": "run_7712",
  "actor_user_id": "usr_304",
  "tool_name": "issue_refund_under_50",
  "safety_tier": "confirm_write",
  "preview_summary": "Refund $24.00 to Order #4821 (damaged item)",
  "payload_sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  "human_decision": "approved",
  "decided_at_iso": "2026-04-10T15:18:42Z",
  "execution_status": "succeeded",
  "error_code": null
}
```

| Field | Why It Matters |
| :--- | :--- |
| `payload_sha256` | Proves the exact data the human approved is the exact data code executed |
| `human_decision` | Distinguishes `approved`, `edited`, `cancelled`, and `expired` |
| `decided_at_iso` | UTC timestamp for compliance and support investigations |
| `execution_status` | Tracks whether the downstream API succeeded after approval |

---

## 5. Gate Design Checklist
- [ ] Are **Blocked** actions completely removed from the AI's tool list (least privilege)?
- [ ] Does the preview card show **who/what changes** in plain English before any write runs?
- [ ] Does ignoring or closing the modal **fail safe** (cancel/expire without executing)?
- [ ] Is the model prevented from re-proposing a **cancelled** action in an infinite loop?
