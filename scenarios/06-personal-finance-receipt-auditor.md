# Scenario 06: Personal Finance Receipt Auditor

**Architecture Pattern:** Multimodal Extraction + Deterministic Code Verification  
**Difficulty:** Foundations Exam  
**Core Concepts:** AI vs. Deterministic Code, Structured JSON Schemas, Feedback Retry Loops, Auditability

---

## 1. The Real-World Problem

Receipt photos are wrinkled, crooked, and formatted differently at every store—making rigid OCR rules brittle. On the flip side, pure AI extraction can occasionally misread `$1.99` as `$19.90` or skip a folded line item.

## 2. Plain-English Architectural Goal

Play to each technology's strength: let a **vision-capable AI model** handle messy visual understanding, and let **plain deterministic code** verify exact arithmetic before trusting any expense entry.

## 3. Step-by-Step Workflow Breakdown

```text
[Receipt Photo]
      │
      ▼
[1. Vision Extraction (AI)]      ──► Extracts line items, subtotal, tax, total as JSON
      │
      ▼
[2. Arithmetic Check (Code)]     ──► Verifies sum(items) + tax == printed_total
      │
      ├── Match ───────────────────► [Save as Verified Expense]
      │
      └── Mismatch (e.g. -$4.50) ──► [1 Targeted Re-Inspection] ──► Still off? [Flag for Human Review]
```

## 4. Why "AI + Code Verification" Is an Essential Foundations Pattern

One of the biggest mindset shifts for aspiring AI architects is knowing **what NOT to ask an LLM to do**:

| Task | Best Handled By | Why |
| :--- | :--- | :--- |
| Reading messy store layouts & categorizing items | AI Model | Handles endless visual variation cleanly |
| Adding line items & verifying tax totals | Deterministic Code | 100% exact, instant, zero token cost |
| Explaining a discrepancy to the user | AI Model or Clean UI Template | Clear human communication |

## 5. Structured Output Contract

```json
{
  "merchant": "Corner Market",
  "date": "2026-04-12",
  "currency": "USD",
  "items": [
    { "name": "Oat Milk", "amount_cents": 499, "category": "Groceries" },
    { "name": "Sourdough Loaf", "amount_cents": 650, "category": "Groceries" }
  ],
  "tax_cents": 92,
  "printed_total_cents": 1241
}
```

*Tip:* Storing currency in **integer cents** (`499` instead of `4.99`) prevents classic floating-point rounding bugs in code checks.

## 6. Guardrails & Failure Handling

- **Single Targeted Retry:** Feed the exact code check result back to the model (*"Extracted sum is $4.50 lower than printed total; re-check for a missed item"*). Stop after 1 retry.
- **Explicit Verification State:** Never silently overwrite the printed total to force a match. Always preserve a `Needs Review` flag when a receipt cannot be reconciled.

## 7. Key Architect Takeaway

> Reliable AI apps are **hybrid systems**. Pair probabilistic AI judgment with deterministic code validation whenever exact rules or math matter.
