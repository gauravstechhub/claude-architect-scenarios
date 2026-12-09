# Scenario 19: E-Commerce Order & Return Assistant

**Architecture Pattern:** Policy Gate + Reversible Action Staging  
**Difficulty:** Intermediate  
**Core Concepts:** Deterministic Policy Enforcement, Read-Before-Write Tools, Reversible Staging, Escalation Routing

---

## 1. The Real-World Problem

Online shoppers want quick answers on returns, missing packages, and damaged items—without waiting three days for an email reply. Yet letting an AI assistant freely issue refunds or return labels is risky: a model might miscalculate a 30-day return window, approve a non-returnable final-sale item, or issue duplicate refunds on a single order.

## 2. Plain-English Architectural Goal

Let the AI assistant handle natural customer conversation and extract claim details, while **deterministic code** checks exact delivery dates and item eligibility against store policy before anything reversible is staged—and escalates damaged-item exceptions cleanly to a human agent.

## 3. Step-by-Step Workflow Breakdown

```text
[Customer Return Request + Order ID]
      │
      ▼
[1. Order & Policy Lookup (Tool)]     ──► Fetches delivery date, item flags, return history
      │
      ▼
[2. Return Window & Rule Gate (Code)] ──► Checks (today - delivered_at <= 30 days) & !final_sale
      │
      ├── Expired / Final Sale ───────────► [Polite Policy Explanation + Store Credit Option]
      │
      ├── Damaged / Missing Item Claim ───► [Stage Photo Evidence + Escalate to Claims Queue]
      │
      └── Eligible Return ────────────────► [Stage Reversible Return Label] ──► [Customer Confirms]
```

## 4. Dividing Responsibilities Between AI and Store Logic

| Step | Handled By | Why |
| :--- | :--- | :--- |
| Understanding "it arrived cracked and too small" | AI Model | Turns messy customer phrasing into a structured reason code |
| Checking `delivered_at + 30 days >= today` | Deterministic Code | Exact calendar math never bends policy by accident |
| Verifying item is not `final_sale` or already returned | Deterministic Code | Prevents duplicate refunds and policy leakage |
| Staging a pending return label (not yet charging/refunding) | Reversible Tool | Customer must review and confirm before the label activates |
| Drafting an empathetic update with exact dates | AI Model | Keeps tone warm while quoting verified order facts |

## 5. Structured Output Contract

```json
{
  "order_id": "ORD-88412",
  "customer_intent": "return_damaged_item",
  "eligibility": {
    "delivered_at": "2026-03-22",
    "days_since_delivery": 18,
    "within_30_day_window": true,
    "is_final_sale": false,
    "eligible_for_self_serve_label": false,
    "route": "escalate_damaged_claim"
  },
  "staged_action": {
    "action_type": "draft_damage_claim",
    "requires_photo_attachment": true,
    "refund_issued": false
  }
}
```

*Tip:* Always stage an action in a **draft or pending state** (`refund_issued: false`) until either the customer confirms or a warehouse scan verifies the return.

## 6. Guardrails & Failure Handling

- **Read-Only First:** The assistant can look up orders and inspect return rules, but it never holds direct permission to trigger an instant cash refund without a warehouse scan or human sign-off.
- **No Date Guessing:** If `delivered_at` is missing (carrier scan still in transit), code blocks return-label generation and routes to shipment tracking instead of assuming delivery happened.
- **One Claim Per Line Item:** Code checks existing open RMAs (`return_merchandise_authorization`) so a retry never stages two return labels for the same item.

## 7. Key Architect Takeaway

> Never ask an AI model to "enforce" a 30-day return policy from memory. Enforce eligibility in **code**, stage **reversible drafts**, and let the model focus on clear, empathetic customer communication.
