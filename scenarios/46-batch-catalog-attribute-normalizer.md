# Scenario 46: E-Commerce Catalog Attribute Normalizer

**Architecture Pattern:** Async Batch Pipeline + Confidence Routing  
**Difficulty:** Intermediate  
**Core Concepts:** Batch Processing, Model Tiering, Confidence Routing, Deterministic Schema Mapping

---

## 1. The Real-World Problem

Online marketplaces receive spreadsheets of 10,000+ supplier products every week with chaotic labels: `"100% Cotton / Navy Blu / XL-Men's"`, `"Blk Leather Tote (Med)"`, or `"USB-C Fast Chgr 65W"`.

Running every row one-by-one through an expensive flagship model in real time blows through latency and API budgets. Yet blindly auto-publishing AI guesses leads to broken storefront filters (like listing a `"Blueberry"` candle under `"Color: Blue"`).

## 2. Plain-English Architectural Goal

Process large supplier feeds through an **asynchronous batch pipeline** using a fast, low-cost model tier, validate outputs against the store's strict taxonomy in code, and split results by confidence: **auto-commit clean high-confidence rows** while routing ambiguous rows to a compact merchant review queue.

## 3. Step-by-Step Workflow Breakdown

```text
[10,000 Supplier CSV Rows]
      │
      ▼
[1. Dedup & Regex Pre-Parse (Code)] ──► Extracts obvious SKUs, weights, & exact matches free
      │
      ▼
[2. Async Batch Classifier (AI)]     ──► Low-cost model normalizes chunks of 25 rows to JSON
      │
      ▼
[3. Taxonomy & Confidence Gate]      ──► Checks allowed enum values + confidence >= 0.85
      │
      ├── High Confidence + Valid Enum ──► [Auto-Commit to Catalog DB]
      │
      └── Low Confidence / Ambiguous ────► [Queue for Merchant Review Dashboard]
```

## 4. Why "Async Batch + Confidence Routing" Scales Cleanly

Not every row needs synchronous, top-tier reasoning:

| Workload Slice | Handled By | Cost & Speed Impact |
| :--- | :--- | :--- |
| Exact SKU codes & standard units (`65W`, `12oz`) | Deterministic Regex (Code) | Instant, $0 cost |
| Clear messy titles (`"Navy Blu Tee XL"`) | Fast Batch Model (25 rows/call) | ~50–80% cheaper than real-time flagship calls |
| Ambiguous edge cases (`"Berry Blend"` color) | Human Merchant Queue | Prevents broken filter facets on live storefront |

## 5. Structured Output Contract

Each normalized row conforms to the store's strict attribute schema and includes an explicit confidence score and reasoning flag:

```json
{
  "supplier_sku": "SUP-9042",
  "raw_title": "Mens Classic Crewneck Tee - Navy Blu - XL",
  "normalized": {
    "category": "Apparel > Tops > T-Shirts",
    "color": "Navy",
    "size": "XL",
    "material": "Cotton"
  },
  "confidence": 0.94,
  "route": "auto_commit",
  "review_reason": null
}
```

## 6. Guardrails & Failure Handling

- **Strict Enum Enforcement in Code:** Even if the model returns `"color": "Midnightish"`, deterministic validation rejects any value outside the storefront's allowed color list and routes the row to review.
- **Chunk Isolation & Idempotency:** Process batches in small groups (e.g., 25 rows per request) keyed by `supplier_sku` so a single malformed row never fails a 10,000-row job.
- **No Silent Fallback Values:** Never default unknown sizes or colors to `"One Size"` or `"Black"` just to force a clean import; mark them `needs_review`.

## 7. Key Architect Takeaway

> For high-volume back-office data cleanup, **batch asynchronously on a cost-efficient model** and let confidence gates decide what auto-publishes versus what waits for a human.
