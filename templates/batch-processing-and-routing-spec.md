# Template: Batch Processing & Routing Spec

Running 50,000 support tickets, invoices, or catalog items synchronously through your most expensive flagship model is slow, costly, and unnecessary. A well-architected batch pipeline combines **deterministic pre-filters**, **fast Tier-1 model classification**, **selective flagship escalation**, and **confidence-threshold human review queues**.

---

## 1. Pipeline Architecture & Model Tiering Matrix

```text
  [ Batch Queue (N items) ]
             |
             v
  +-----------------------------------------+
  | Stage 0: Deterministic Pre-Filter       |  (Free, <1 ms)
  | Dedupe, regex/ID rules, known spam/bots |
  +-----------------------------------------+
        | (remaining ambiguous items)
        v
  +-----------------------------------------+
  | Stage 1: Fast Model Classifier (Tier 1) |  (Low cost, cached prefix)
  | Strict JSON enum + calibrated score     |
  +-----------------------------------------+
        |
        +--- High confidence (>= 0.88) -----------> [ Auto-Accept & Write ]
        |
        +--- Borderline (0.60 - 0.87) ------------> [ Stage 2: Flagship Model ]
        |                                                |
        |                                    High conf? -+-> [ Auto-Accept ]
        |                                                |
        +--- Low confidence (< 0.60) or High Risk -------+-> [ Human Review Queue ]
```

### Model Tiering Allocation Table

| Pipeline Stage | Engine / Model Tier | Typical Volume Share | Goal | Cost & Speed Profile |
| :--- | :--- | :--- | :--- | :--- |
| **Stage 0: Pre-Filter** | Deterministic code / rules | `10% – 25%` | Handle exact IDs, duplicates, and obvious rules without LLM calls | `$0`, instant |
| **Stage 1: Bulk Classifier** | Fast/small model (`Haiku`-class) | `75% – 90%` | Classify routine items using a frozen, prompt-cached system prefix | Lowest token cost; async batch API if SLA allows |
| **Stage 2: Escalation** | Flagship model (`Sonnet/Opus`-class) | `10% – 20%` | Resolve nuanced edge cases flagged as borderline by Stage 1 | Higher cost, spent **only** on hard items |
| **Stage 3: Human Queue** | Human domain reviewer | `3% – 10%` | Decide low-confidence, high-stakes, or schema-failed items | Zero automation risk on uncertain cases |

---

## 2. Copy-and-Fill Batch & Routing Config

Customize these parameters for your batch classification or enrichment pipeline:

```json
{
  "schema_version": "1.0",
  "pipeline_name": "support_ticket_backfill_v2",
  "execution_mode": "async_batch_api",
  "chunk_size": 250,
  "max_concurrent_workers": 10,
  "idempotency_key_field": "ticket_id",
  "prompt_caching": {
    "enabled": true,
    "static_prefix_version": "taxonomy_v4",
    "note": "Keep system instructions and taxonomy examples identical at the top of every item."
  },
  "models": {
    "tier1_fast": "fast-classifier-model",
    "tier2_flagship": "flagship-reasoning-model"
  },
  "routing_thresholds": {
    "auto_accept_min_score": 0.88,
    "tier2_escalate_min_score": 0.60,
    "always_human_review_categories": [
      "legal_threat",
      "fraud_dispute",
      "refund_over_500"
    ]
  },
  "retry_policy": {
    "max_retries_per_item": 2,
    "backoff_strategy": "exponential_jitter",
    "dead_letter_queue": "dlq_support_ticket_backfill_v2"
  }
}
```

---

## 3. Confidence-Threshold Queue Rules

Never trust raw model self-reported confidence blindly—**calibrate thresholds** against a labeled golden evaluation set (for example, verify that items scoring `>= 0.88` actually achieve `>= 97%` accuracy on your test set).

| Routing Band / Condition | Destination Queue | Automated Action Allowed? | Required Audit Metadata |
| :--- | :--- | :--- | :--- |
| **`score >= 0.88`** AND low-risk category | `auto_processed` | Yes (update tag / route ticket) | `model_id`, `score`, `taxonomy_version` |
| **`0.60 <= score < 0.88`** | `tier2_escalation` | Re-run once with flagship model + richer context | `tier1_score`, `escalation_reason` |
| **`score < 0.60`** OR `needs_review: true` | `human_review_queue` | **No** — hold for human sign-off | `evidence_quotes`, `top_2_candidate_labels` |
| **High-risk category override** | `human_review_queue` | **No** — even if model reports high confidence | `override_rule_id` (e.g., `legal_threat`) |
| **Schema failure after 2 retries** | `dead_letter_queue` | **No** — alert pipeline owner / manual inspect | `raw_error_code`, `attempt_count` |

---

## 4. Reliability, Caching & Idempotency Controls

1. **Freeze Static Prefixes for Prompt Caching:** Place your instructions, category definitions, and few-shot examples in a static prefix **above** the per-item payload—with no timestamps or request IDs inside the prefix—so thousands of batch items share cached input tokens.
2. **Enforce Idempotency Keys:** Check `idempotency_key_field` (e.g., `ticket_id + taxonomy_version`) before calling the model or writing results so a restarted job never bills twice or duplicates records.
3. **Checkpoint Per Chunk:** Persist progress after every chunk (e.g., `250` items). If a worker crashes at item `14,200`, resume from chunk `57` rather than item `1`.
4. **Separate Batch vs. Interactive Quotas:** Route non-urgent backfills through async batch endpoints or lower-concurrency queues so they never starve live customer-facing rate limits.

---

## 5. Batch Pipeline Checklist
- [ ] Does Stage 0 handle deterministic duplicates, exact IDs, and simple rules **without** calling an LLM?
- [ ] Is the static system prompt + taxonomy placed cleanly at the top for **prompt caching**?
- [ ] Are Tier-1 and Tier-2 thresholds calibrated on a **golden evaluation set** instead of guessed?
- [ ] Do high-risk categories bypass auto-acceptance and go straight to **human review** regardless of confidence score?
- [ ] Does every item use an **idempotency key**, chunk checkpointing, and a **dead-letter queue** after bounded retries?
