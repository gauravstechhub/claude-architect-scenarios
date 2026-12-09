# Scenario 09: Read-Only Spreadsheet & Sales Q&A

**Architecture Pattern:** Text-to-Query + Allowlisted Sandbox Execution  
**Difficulty:** Foundations Exam  
**Core Concepts:** Least Privilege (Read-Only), Schema Grounding, Deterministic Query Validator, Code-Computed Aggregations

---

## 1. The Real-World Problem

Small-business owners and operations teammates live inside spreadsheets and sales ledgers, yet getting answers to questions like *"Which 3 products dropped in repeat orders last month?"* usually means waiting on an analyst or wrestling with pivot tables. Asking a raw LLM to answer directly from pasted CSV rows fails just as quickly: large tables overflow the context window, and LLMs silently miscount sums, averages, and rankings. Meanwhile, giving an AI unrestricted database access risks accidental `DELETE` or `UPDATE` commands—or prompt injection exposing private customer rows.

## 2. Plain-English Architectural Goal

Let the **AI translate human questions into a structured `SELECT` query** using only a compact schema summary, then hand execution to **deterministic code inside a strict read-only sandbox**. The database does the exact math, deterministic guardrails block unsafe queries before they ever run, and the AI only explains verified result rows.

## 3. Step-by-Step Workflow Breakdown

```text
[Plain-English Question] ("Which 3 products dropped in repeat orders last month?")
          │
          ▼
[1. Schema Grounder (Context)]       ──► Injects ONLY allowlisted tables & columns (no raw rows)
          │
          ▼
[2. Text-to-Query Translator (AI)]   ──► Outputs structured JSON: { sql, params, reasoning }
          │
          ▼
[3. AST & Keyword Validator (Code)]  ──► Enforces SELECT-only, allowlisted tables, forced LIMIT
          │
          ├── Blocked (DROP / unknown col) ──► Rejects or triggers 1 safe schema retry
          │
          ▼ Validated
[4. Read-Only Sandbox Run (Tool)]    ──► Runs with read-only DB role + 3s timeout
          │
          ▼
[5. Plain-English Explanation (AI)]  ──► Summarizes exact rows + prints query used for audit
```

## 4. Why "Text-to-Query + Sandbox" Is an Essential Foundations Pattern

This pattern separates **language translation** from **mathematical execution and security enforcement**:

| Task | Best Handled By | Why |
| :--- | :--- | :--- |
| Translating *"repeat orders last month"* into SQL logic | AI Model | Understands messy business phrasing and date intent |
| Checking query safety (`SELECT` only, allowed columns) | Deterministic Code | Zero chance of being talked into running `DROP TABLE` |
| Summing revenue, counting repeat buyers, sorting top 3 | SQL Engine (Read-Only DB) | 100% exact aggregations across 100,000+ rows |
| Explaining trends & caveats to a non-technical owner | AI Model | Turns cold result tables into clear decisions |

## 5. Structured Output Contract

Instead of letting the model emit arbitrary free-text SQL, require a structured JSON contract so deterministic code can inspect the intent and validate the query cleanly:

```json
{
  "question_understood": "Top 3 products with the largest month-over-month drop in repeat orders",
  "sql": "SELECT product_name, prev_repeat_orders, curr_repeat_orders, (curr_repeat_orders - prev_repeat_orders) AS delta FROM monthly_product_repeat_orders ORDER BY delta ASC LIMIT 3;",
  "tables_referenced": ["monthly_product_repeat_orders"],
  "requires_clarification": false
}
```

*Tip:* Inject only the **table names, column types, and 2–3 anonymized sample values** into the prompt—never full customer tables or sensitive PII columns like `customer_email`.

## 6. Guardrails & Failure Handling

- **Least-Privilege Database Role:** Connect using a database user that physically lacks `INSERT`, `UPDATE`, `DELETE`, `DROP`, and `ALTER` permissions. Even if application validation had a bug, the database engine itself refuses writes.
- **Deterministic Query Validator (AST + Allowlist):** Parse the generated SQL in code before execution. Reject multiple statements (`;`), subqueries on unapproved tables, `SELECT *` on wide tables, and queries missing a capped `LIMIT` (for example, auto-clamp `LIMIT <= 100`).
- **Execution Timeout & Row Cap:** Run every query with a strict timeout (such as `3000 ms`) so an accidental heavy join cannot freeze the database.
- **Single Schema-Feedback Retry:** If the model invents a non-existent column name (e.g., `order_total` instead of `net_amount_cents`), return the exact validator error and valid column list for **1 retry**, then ask the user to clarify if it still fails.

## 7. Key Architect Takeaway

> Never ask an LLM to do spreadsheet math in its head—and never grant write access when you only need answers. Let the model write the **read-only question**, let **deterministic code** police and run it, and let the model explain the exact numbers.
