# Template: Context Budget & Memory Worksheet

An AI model's context window is a **working desk, not a warehouse**. Filling it with unedited chat history or raw database dumps slows responses, breaks prompt caching, and causes the model to miss rules buried in the middle. Use this worksheet before building to give every token a clear job and a hard cap.

---

## Context Stack Overview

```text
+---------------------------------------------------------------+
| 1. Static Cached Prefix     (System prompt + tool index)      |  <- Stays identical across turns
+---------------------------------------------------------------+
| 2. Dynamic Retrieval Slots  (Top-K relevant docs / snippets)  |  <- Refreshed per user request
+---------------------------------------------------------------+
| 3. Compact Structured State (Key decisions, IDs, user goals)  |  <- Updated at compaction triggers
+---------------------------------------------------------------+
| 4. Sliding Window           (Last 4-6 raw conversation turns) |  <- Oldest turns drop off
+---------------------------------------------------------------+
| 5. Output Reserve           (Headroom for model reply/tools)  |  <- Never fill 100% of window
+---------------------------------------------------------------+
```

---

## 1. Copy-and-Fill Token Allocation Budget

Set a **Total Working Budget** well below the model's technical limit (for example, `16,000` tokens for a focused workflow step) so signal stays high and costs stay predictable.

- **Scenario / Workflow Step:** _[e.g., Customer Support Triage & Draft]_
- **Total Working Budget (Input + Output):** _[e.g., 16,000 tokens]_
- **Reserved Output Headroom:** _[e.g., 2,000 tokens]_

| Zone | Cacheable? | Max Token Cap | What Belongs Here (Copy & Customize) | Refresh Rule |
| :--- | :--- | :--- | :--- | :--- |
| **1. Static Cached Prefix** | **Yes** | _[e.g., 2,500]_ | System prompt, safety rules, output schema, compact list of tool definitions | Never change mid-session; only edit on deploy |
| **2. Dynamic Retrieval Slots** | No | _[e.g., 4,500]_ | Top `3–5` policy chunks or matching records wrapped in `<context>` tags | Replace on every new user query |
| **3. Compact Structured State** | No | _[e.g., 1,000]_ | Verified facts so far (user ID, active goal, completed steps, open questions) | Update only when state changes or compaction fires |
| **4. Sliding Conversation Window** | No | _[e.g., 6,000]_ | Last `4–6` turns of user/assistant messages and trimmed tool results | Drop oldest turn once count or token cap is hit |

---

## 2. Compaction Trigger Rules

Do not wait until the context window overflows to clean up memory. Define exact deterministic triggers in code:

- **Turn-Count Trigger:** Compact older messages once the sliding window exceeds **_[e.g., 6 turns]_**.
- **Token-Threshold Trigger:** Compact immediately if Zones 2–4 exceed **_[e.g., 75% of input budget]_**.
- **Tool-Output Cap:** Truncate or summarize any single tool result larger than **_[e.g., 800 tokens]_** before adding it to history.
- **What Survives Compaction:**
  - Confirmed user preferences and active goal
  - Verified IDs, dates, and tool outcomes (`status: ok` / `error_code`)
  - Unresolved questions or pending human approvals
- **What Gets Dropped After Compaction:**
  - Greetings, filler apologies, and superseded drafts
  - Raw search results from earlier turns once the answer was extracted
  - Intermediate retry errors that already succeeded

```markdown
<session_state>
- Goal: [e.g., Reschedule Thursday project sync]
- Verified facts: [e.g., User timezone is America/Chicago; conflict at 2:00 PM]
- Completed actions: [e.g., Checked calendar availability (no writes yet)]
- Pending: [e.g., Waiting for user to pick 3:30 PM or 4:00 PM slot]
</session_state>
```

---

## 3. What Never Goes Into Context

Keep these items in **application code or external storage**, never pasted into the prompt:

- [ ] **Secrets & credentials:** API keys, auth tokens, database connection strings
- [ ] **Raw database/API payloads:** Internal UUIDs, pagination cursors, CSS/HTML markup, audit metadata
- [ ] **Full unchunked files:** Entire 100-page PDFs or full codebases when only 2 sections are relevant
- [ ] **Unbounded error stack traces:** Pass a clean `error_code` + plain-English `guidance` string instead
- [ ] **Cross-user data:** Records belonging to other tenants or unrelated sessions

---

## 4. Quick Self-Check Before Shipping
- [ ] Does the **Static Prefix** stay 100% identical across turns (no timestamps or dynamic user data at the top) so prompt caching works?
- [ ] Is every dynamic snippet wrapped in clear tags like `<context>` or `<tool_result>`?
- [ ] Have I tested what happens on **turn 15**—does old noise stay out while key state survives?
