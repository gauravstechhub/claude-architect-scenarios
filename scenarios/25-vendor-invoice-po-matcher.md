# Scenario 25: Vendor Invoice & Purchase Order Matcher

**Architecture Pattern:** Three-Way Matching + Discrepancy Tolerance Gate  
**Difficulty:** Foundations Exam  
**Core Concepts:** Three-Way Match, AI Extraction vs. Code Joins, Integer-Cent Tolerance Rules, Audit Trail

---

## 1. The Real-World Problem

Accounts payable teams receive PDF invoices from hundreds of vendors, each with different table layouts, shipping fees, and part descriptions. Manually checking every invoice against the company's Purchase Order (PO) and warehouse Receiving Log is tedious—yet letting an AI model blindly approve payments risks paying for unreceived goods, duplicate invoices, or sneaky unit-price markups.

## 2. Plain-English Architectural Goal

Use a multimodal AI extractor solely to turn messy vendor PDFs into structured JSON line items, then perform **three-way matching in deterministic code** (Invoice vs. PO vs. Receiving Log) using exact integer-cent math and a strict **$2.00 rounding tolerance** before auto-approving or routing discrepancies to finance.

## 3. Step-by-Step Workflow Breakdown

```text
[Vendor PDF Invoice]
      │
      ▼
[1. Invoice Line Extractor (AI)]      ──► Extracts PO#, vendor, line qty & unit cents
      │
      ▼
[2. PO & Receiving Lookup (Tool)]     ──► Fetches approved PO lines + warehouse receipts
      │
      ▼
[3. Three-Way Match & Tolerance (Code)]
      │
      ├── Exact or <= $2.00 Rounding Diff ──► [Auto-Approve for Scheduled Payment]
      │
      └── Qty Overbilled / Price Drift > $2 ──► [Hold Payment + Finance Discrepancy Brief]
```

## 4. Why "AI Extraction + Code Three-Way Match" Is Exam-Ready Architecture

| Task | Handled By | Why |
| :--- | :--- | :--- |
| Reading varied vendor PDF headers, SKUs & line tables | AI Model | Adapts to new invoice layouts without brittle templates |
| Checking if `invoice_number` was already paid | Deterministic Code | Exact database uniqueness check stops duplicate payouts |
| Verifying `invoiced_qty <= received_qty` & price delta | Deterministic Code | 100% deterministic financial control |
| Applying `abs(invoice_total - po_total) <= 200` cents | Deterministic Code | Consistent, auditable tolerance enforcement |
| Writing a clear 2-line discrepancy summary for finance | AI Model or Template | Speeds up human resolution when a hold occurs |

## 5. Structured Output Contract

```json
{
  "invoice_id": "INV-2026-8831",
  "po_number": "PO-10492",
  "three_way_match": {
    "duplicate_invoice_check": "passed",
    "quantity_match": false,
    "invoice_total_cents": 150000,
    "expected_received_total_cents": 135000,
    "variance_cents": 15000,
    "within_200_cent_tolerance": false
  },
  "decision": "hold_for_finance_review",
  "mismatched_lines": [
    { "sku": "BOX-LG-50", "po_qty": 100, "received_qty": 90, "invoiced_qty": 100 }
  ]
}
```

*Tip:* Always enforce tolerance checks at **both** the line-item level (quantity received vs. billed) and the invoice total level—otherwise an under-delivery on one item could hide an overcharge on another.

## 6. Guardrails & Failure Handling

- **Zero Silent Approvals:** If `po_number` is missing from the PDF or not found in the ERP database, code routes the invoice straight to `finance_exception_queue` without guessing a matching PO.
- **Duplicate Invoice Lock:** Code rejects any `(vendor_id, invoice_id)` pair already marked `paid` or `scheduled`.
- **Single Re-Read on OCR Ambiguity:** If extracted line sums don't match the printed invoice total, run one targeted extraction retry before escalating the PDF to finance.

## 7. Key Architect Takeaway

> Financial workflows require **zero math guesswork**. Let AI parse messy PDFs into clean JSON, and let **deterministic code** execute the three-way match, duplicate check, and $2.00 tolerance gate.
