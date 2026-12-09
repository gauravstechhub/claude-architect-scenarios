# Template: Structured Output & Validation Contract

When an AI step passes data to application code, **free-form prose is a bug waiting to happen**. A reliable architecture uses a strict JSON contract paired with deterministic post-parse code checks so invalid, ambiguous, or low-confidence outputs never silently corrupt downstream steps.

---

## 1. Copy-and-Fill JSON Contract Blueprint

Customize this schema for any extraction, classification, or routing step:

```json
{
  "schema_version": "1.0",
  "category": "billing_refund",
  "priority": "high",
  "amount_cents": 2400,
  "currency": "USD",
  "event_date_iso": "2026-04-10T14:30:00Z",
  "customer_summary": "Customer reported a broken mug on arrival and requested a refund.",
  "confidence": "medium",
  "needs_review": true,
  "review_reason": "Order photo is missing; refund eligibility requires agent check.",
  "evidence_quotes": [
    "My mug arrived cracked in half yesterday."
  ]
}
```

### Field-by-Field Contract Specification

| Field | Type / Constraint | Allowed Values or Format | Purpose |
| :--- | :--- | :--- | :--- |
| `schema_version` | `string` (const) | `"1.0"` | Prevents silent drift when prompts evolve |
| `category` | `enum` (not free text) | `"billing_refund" \| "shipping_delay" \| "account_help" \| "other"` | Lets code `switch`/route deterministically |
| `priority` | `enum` | `"low" \| "medium" \| "high"` | Drives queue sorting without parsing adjectives |
| `amount_cents` | `integer \| null` | Non-negative integer (`2400` = `$24.00`), or `null` if unknown | Avoids floating-point rounding and `"$24ish"` strings |
| `currency` | `enum \| null` | `"USD" \| "EUR" \| "GBP" \| null` | Explicit unit; never assume currency |
| `event_date_iso` | `string \| null` | ISO-8601 UTC (`YYYY-MM-DDTHH:MM:SSZ`), or `null` | Unambiguous parsing across timezones |
| `customer_summary` | `string` | Max `240` characters, plain English | Safe UI display without unbounded walls of text |
| `confidence` | `enum` | `"high" \| "medium" \| "low"` | Forces the model to surface uncertainty explicitly |
| `needs_review` | `boolean` | `true` or `false` | Single clean flag for human escalation routing |
| `review_reason` | `string \| null` | Required non-empty string whenever `needs_review` is `true` | Tells the human reviewer *why* it paused |
| `evidence_quotes` | `array<string>` | `1–3` exact snippets from `<context>` (empty `[]` if missing) | Grounds claims and speeds up human verification |

---

## 2. Schema Design Rules (What Breaks vs. What Holds)

| Decision Area | Fragile Pattern (Avoid) | Reliable Contract Pattern (Use) |
| :--- | :--- | :--- |
| **Routing Labels** | Free text (`"Probably a refund?"`) | Strict `enum` list including an explicit `"other"` fallback |
| **Money & Units** | Strings or floats (`"$19.99"`, `19.98999`) | Integer minor units (`amount_cents: 1999`) + explicit `currency` |
| **Dates & Times** | Relative text (`"next Tuesday at 2"`) | Full **ISO-8601** timestamp with timezone (`2026-04-14T19:00:00Z`) |
| **Missing Values** | Invented defaults (`"N/A"`, `0`, today's date) | Nullable fields (`null`) paired with `needs_review: true` |
| **Uncertainty** | Hidden in prose (`"I think maybe..."`) | Explicit `confidence` enum + `needs_review` boolean |

---

## 3. Post-Parse Deterministic Code Validation Checks

Never trust an AI output just because `JSON.parse()` succeeded. Run these deterministic checks in code **before** calling any downstream tool or saving to a database:

1. **Syntax & Schema Check:** Verify valid JSON, required keys present, no unexpected types, and string lengths within bounds.
2. **Enum & Format Verification:** Confirm `category`, `priority`, and `confidence` match allowed enums and `event_date_iso` parses cleanly.
3. **Business Sanity Checks:** Verify `amount_cents >= 0`, `amount_cents <= MAX_ORDER_AMOUNT`, and referenced IDs actually exist in your database.
4. **Consistency Rule:** Enforce in code that if `confidence === "low"` OR `amount_cents === null` (when required), force `needs_review = true`.
5. **Bounded Repair Loop (Max 1–2 Retries):**
   - If validation fails, send **only** the exact validation error back to the model (e.g., `"Invalid category 'refund'; must be one of [billing_refund, shipping_delay, account_help, other]"`).
   - If it still fails after **2 retries**, stop retrying and route to human review (`needs_review: true`).

---

## 4. Contract Review Checklist (Exam & Production Check)
- [ ] Are all branching/routing fields strict **enums** instead of open-ended strings?
- [ ] Are money values stored as **integer cents** and timestamps in **ISO-8601**?
- [ ] Can the model honestly report `null` + `needs_review: true` instead of guessing?
- [ ] Does deterministic code validate **schema + business rules** with a bounded retry cap before any write action runs?
