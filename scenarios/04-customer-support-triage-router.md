# Scenario 04: Customer Support Triage Router

**Architecture Pattern:** Routing + Scoped Specialists  
**Difficulty:** Intermediate  
**Core Concepts:** Intent Classification, Confidence Thresholds, Scoped Context, Human Escalation

---

## 1. The Real-World Problem

A single "do-everything" support prompt quickly grows to 10+ pages of policies covering billing, technical bugs, account security, and shipping. When prompts become bloated kitchen sinks, models follow rules inconsistently—and may accidentally promise unauthorized refunds.

## 2. Plain-English Architectural Goal

Put a **fast, focused traffic controller (Router)** at the front door. Route routine questions to small, specialized prompts with exact documentation, and route sensitive or ambiguous tickets directly to human teammates.

## 3. Step-by-Step Workflow Breakdown

```text
[Incoming Customer Message]
            │
            ▼
[1. PII Scrubber (Code)]         ──► Masks card numbers & secrets
            │
            ▼
[2. Lightweight Intent Router]   ──► Classifies into 1 of 4 routes + confidence
            │
            ▼
[3. Escalation Gate (Code)]      ──► Escalates if billing, angry, or confidence < 0.75
       ┌────┴──────────────────────┐
       ▼                           ▼
[Safe Specialist Prompt]    [Human Agent Handoff Brief]
(Only relevant KB loaded)   (Summary + customer context)
```

## 4. Why Routing Improves Both Quality and Cost

- **Smaller prompts:** The *How-To Specialist* never reads refund policies; the *Bug Triage Specialist* focuses strictly on reproduction steps.
- **Cheaper triage:** The router only needs to output a small JSON classification, keeping latency low.
- **Predictable safety:** Escalation rules live in straightforward `if` statements inside your application code.

## 5. Router Output Schema Example

```json
{
  "route": "billing_dispute",
  "confidence": 0.94,
  "customer_sentiment": "frustrated",
  "requires_human": true,
  "brief_reason": "Customer reports duplicate charge after plan downgrade."
}
```

## 6. Guardrails & Failure Handling

- **Low-Confidence Fallback:** Anytime confidence falls below `0.75`, treat it as "needs human eyes" rather than forcing a guess.
- **Hard Escalation Categories:** Legal mentions, security breaches, and billing disputes bypass automated customer replies completely.
- **Warm Handoffs:** Even when AI does not reply to the customer, it still saves time by drafting a concise internal brief for the human agent.

## 7. Key Architect Takeaway

> Use the **Routing pattern** whenever incoming requests fall into distinct categories with different rules, tools, or risk levels.
