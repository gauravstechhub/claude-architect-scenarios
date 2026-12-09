# Scenario 20: Customer Review Theme & Spike Detector

**Architecture Pattern:** Batch Classification + Deterministic Aggregation  
**Difficulty:** Intermediate  
**Core Concepts:** Fixed Taxonomy Tagging, Batch Processing, Exact Code Math, Week-over-Week Anomaly Detection

---

## 1. The Real-World Problem

When a product team receives 500+ customer reviews every week across mobile app stores and checkout surveys, reading them manually takes hours. Asking an LLM to "read all 500 reviews and tell us the exact percentages and what spiked this week" fails too: long prompts cause context rot, and LLMs routinely hallucinate counts and percentages.

## 2. Plain-English Architectural Goal

Split the job cleanly: run small, focused **AI classification batches** that tag each individual review with strict labels from a fixed list, then let **plain application code** count every tag, compute exact week-over-week deltas, and flag genuine spikes before generating a brief executive digest.

## 3. Step-by-Step Workflow Breakdown

```text
[500+ Weekly Customer Reviews]
      │
      ▼
[1. Batch Slicer (Code)]              ──► Groups reviews into clean batches of 25
      │
      ▼
[2. Theme & Sentiment Tagger (AI)]    ──► Assigns fixed taxonomy tags + severity per review ID
      │
      ▼
[3. Deterministic Aggregator (Code)]  ──► Counts tags, computes exact % & WoW deltas
      │
      ├── Spike Detected (e.g. +140%) ────► [Pulls 3 Verbatim Quote IDs + Marks Alert]
      │
      └── Normal Variance ────────────────► [Includes in Standard Weekly Summary]
      │
      ▼
[4. Executive Digest Writer (AI)]     ──► Narrates verified numbers without altering math
```

## 4. Why "Tag in Batches, Count in Code" Scales Reliably

| Stage | Handled By | Why |
| :--- | :--- | :--- |
| Splitting 500 reviews into 25-item chunks | Deterministic Code | Keeps each model prompt tiny, fast, and cheap |
| Mapping "zipper broke on day two" to `build_quality` | AI Model | Understands natural phrasing, slang, and sarcasm |
| Computing `packaging_complaint_pct = 18.4%` | Deterministic Code | 100% exact math with zero hallucinated totals |
| Detecting `checkout_crash` jumped 3.2x vs. last week | Deterministic Code | Reproducible threshold rules (`delta >= 50%` and `count >= 10`) |
| Writing the Monday morning product digest | AI Model | Turns verified statistics and quotes into readable bullets |

## 5. Structured Output Contract

Per-review classification record emitted during batch tagging:

```json
{
  "review_id": "REV-90421",
  "week": "2026-W15",
  "rating": 2,
  "sentiment": "negative",
  "primary_theme": "packaging_damage",
  "secondary_themes": ["shipping_delay"],
  "urgency": "high",
  "evidence_phrase": "box arrived crushed and bottle leaked"
}
```

Aggregated spike record computed by code:

```json
{
  "theme": "packaging_damage",
  "current_week_count": 46,
  "prior_week_count": 14,
  "wow_change_pct": 228.6,
  "spike_alert": true,
  "sample_review_ids": ["REV-90421", "REV-90455", "REV-90502"]
}
```

*Tip:* Require an `evidence_phrase` copied from the review so product managers can verify why a tag was assigned.

## 6. Guardrails & Failure Handling

- **Locked Category Enum:** The tagger can only choose from 12 approved themes (plus `other_unclassified`), preventing tag sprawl like `"delivery"`, `"shipping"`, and `"courier"` splitting one real trend.
- **Minimum Volume Gate:** Code suppresses spike alerts when a category rises from 1 review to 3 reviews (`count < 10`), avoiding noisy false alarms.
- **Immutable Numbers Rule:** The final digest writer receives pre-formatted percentages and is instructed never to round differently or invent extra totals.

## 7. Key Architect Takeaway

> Never ask an AI model to count 500 items inside a single prompt. Let AI **label one item at a time**, and let **code** handle every sum, percentage, and trend calculation.
