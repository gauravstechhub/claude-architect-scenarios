# Note: Deterministic Preprocessing & Filtering

When people start building with AI, it is tempting to dump raw logs, messy user forms, and entire product catalogs straight into a prompt and let the model figure it out. That usually makes your app **slower, more expensive, and less reliable**. Any rule that is exact, repeatable, and objective belongs in **plain deterministic code** before the AI ever runs.

---

## 1. Why Plain Code Comes Before the Prompt

Plain code runs in milliseconds, costs almost nothing, and gives the exact same answer 100% of the time. Saving the AI for the messy language work—while letting code handle filtering, cleanup, and math—gives you cleaner inputs and dramatically fewer hallucinations.

```text
RAW MESS (15,000 tokens)
  - Timestamp prefixes, ANSI colors, repeated health-check logs
  - Unformatted dates ("next Tue" / "12/09/26"), extra whitespace
  - Out-of-stock products, expired promos, allergy-unsafe items
        |
        v  [Plain Deterministic Code: < 5 ms, $0, 100% Repeatable]
        |  1. Strip noise & duplicate lines
        |  2. Normalize dates, IDs, & currency
        |  3. Enforce hard eligibility & allergy filters
        v
CLEAN SIGNAL (500 tokens) ---> [AI Reasoning / Explanation] ---> [Safe, Fast Answer]
```

---

## 2. Stripping Log & Document Noise

Imagine an AI coding assistant debugging a failed build. A raw CI log might be 2,000 lines long—95% of it progress bars, dependency download lines, and repeated timestamps.

If you paste all 2,000 lines into the prompt:
- You pay to process thousands of useless tokens on every run.
- The model can get distracted by an earlier warning and miss the real failure on line 1,890.

Instead, run a small preprocessing script first:
- **Strip formatting clutter:** Remove ANSI color codes, repeated progress spinners, and boilerplate timestamps.
- **Deduplicate repeats:** Collapse `"Retrying connection..."` repeated 200 times into `"Retrying connection... (x200)"`.
- **Slice around failure anchors:** Keep the lines around `ERROR`, `FAIL`, or non-zero exit codes plus 30 lines of surrounding context.

The result is a crisp 400-token snippet where the root cause stands out immediately.

---

## 3. Normalizing Inputs & Running Text Diffs

Messy variations force the model to guess before it even starts reasoning. Normalize predictable formats in code first:

- **Dates & numbers:** Convert user strings into strict formats (`YYYY-MM-DD`, integer cents, trimmed uppercase order IDs like `ORD-4821`) before lookup or inserting into a prompt.
- **Deduplication:** Collapse duplicate support messages or identical webhook payloads before triggering an AI workflow.
- **Code-computed diffs:** Never ask an LLM to *"read Version A (800 lines) and Version B (800 lines) and find what changed."* Models easily miss a single changed flag in a wall of text. Compute a line-by-line `diff` in code first, then pass **only the diff** to the model to summarize its impact in plain English.

---

## 4. Hard Eligibility & Allergy Filters

Never rely on prompt wording for non-negotiable business rules or safety exclusions. If a rule is a hard yes/no check, filter the candidates in your database or code **before** the model sees them:

| Use Case | Fragile Prompt-Only Approach | Safe Code-First Filter |
| :--- | :--- | :--- |
| **Meal / grocery planner** | *"Remember the user is allergic to peanuts and dairy."* | Query `WHERE contains_peanuts = false AND contains_dairy = false` before passing recipes to the AI |
| **Refund / promo eligibility** | *"Only offer refunds if the order is under 30 days old."* | Compute `days_since_purchase <= 30` in code and pass `eligible: true/false` to the model |
| **E-commerce recommendations** | *"Don't suggest out-of-stock items."* | Filter `inventory_count > 0` in SQL before the AI ranks or describes the top options |

When unsafe or ineligible options never enter the prompt, the AI **cannot** accidentally recommend them.

> **Quick Check:** Look at the rules in your system prompt. Every time you see *"never show expired..."*, *"only include items in stock..."*, or *"skip lines starting with DEBUG..."*, ask yourself: can 10 lines of code enforce this before the model is even called?

---

## 5. Certification Check-In
> **Key Principle:** Strip log noise, normalize inputs, compute diffs, and enforce hard eligibility or safety filters in deterministic code before calling the model—sending fewer tokens, cutting latency and cost, and making it impossible for the AI to pick disallowed options.
