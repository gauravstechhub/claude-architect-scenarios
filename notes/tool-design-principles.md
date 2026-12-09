# Note: Tool Design Principles

Tools are how an AI model moves from *talking about the world* to *inspecting and acting in the world*. Good tool design is mostly good human communication—just aimed at an AI caller.

---

## 1. Design Tools Around User Tasks, Not Raw Database Tables

Beginners often expose 15 tiny low-level API endpoints (e.g., `get_user_id`, `get_org_id`, `list_raw_rows`, `join_tables`). Forcing a model to stitch 6 micro-calls together wastes turns and multiplies error rates.

Instead, create **purpose-built, task-level tools**:
- Better: `get_customer_order_summary(order_number)`
- Harder for the agent: `query_sql_orders()`, `query_sql_shipments()`, `query_sql_returns()`

## 2. Write Descriptions Like Onboarding Docs

Every tool description should answer three questions clearly:
1. **What** does this tool do?
2. **When** should the agent call it?
3. **When should it NOT** call it (especially if another tool sounds similar)?

## 3. Apply Least Privilege (Read vs. Write)

- **Read-only tools** (search, lookup, calculate) can usually run automatically.
- **Reversible write tools** (create draft, add calendar hold) should show a preview or allow one-click undo.
- **Irreversible actions** (send external email, charge card, delete records) require an explicit **Human-in-the-Loop approval gate** enforced in application code.

## 4. Return Helpful Errors Instead of Cryptic Stack Traces

When a tool fails, compare these two responses:

- **Unhelpful:** `Error 400: Invalid param 'dt'`
- **Helpful:** `Invalid date format for 'start_date'. Expected YYYY-MM-DD (e.g., 2026-04-14), received 'next Tuesday'. Please reformat and retry.`

Helpful errors let an agent self-correct in one clean turn instead of looping blindly.

---

## 5. Quick Rule of Thumb
> If two human engineers look at your tool list and aren't sure which tool to pick for a request, an AI model will be confused too. Fewer, clearer tools almost always outperform dozens of overlapping ones.
