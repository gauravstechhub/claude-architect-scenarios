# Note: Prompt Caching & Model Tiering

As soon as an AI app grows past a few dozen requests a day, two practical questions show up fast: *"Why is this taking 8 seconds?"* and *"Why did my API bill jump?"* You rarely fix that by writing shorter answers—you fix it with **prompt caching** and **model tiering**.

---

## 1. Prompt Caching: Keep the Top of Your Prompt Frozen

Most modern AI providers cache the **prefix** (the beginning) of your prompt. If two requests start with the exact same bytes—same system instructions, same tool definitions, same reference guide—the model skips re-reading that static prefix and jumps straight to the new question at the bottom.

Think of it like keeping a textbook open on your desk instead of re-reading Chapters 1–5 every time someone asks a question about Chapter 6.

```text
+-------------------------------------------------------+
|  STATIC PREFIX (Cached & Reused Across Requests)      |
|  1. System instructions & safety rules                |
|  2. Tool definitions (in a fixed, unchanging order)   |
|  3. Reference docs / FAQ / coding style guide         |
+-------------------------------------------------------+
|  DYNAMIC SUFFIX (Changes Every Turn / User)           |
|  4. Current date, user ID, & session state            |
|  5. Retrieved snippets for THIS question              |
|  6. The user's latest message                         |
+-------------------------------------------------------+
```

### Why Timestamps and Random IDs Break Caching

Caching only works on an **exact prefix match**. The moment a single character changes near the top, everything *after* that character misses the cache and has to be processed from scratch:

- **Broken cache:** Putting `Today is 2026-12-09 05:31:12 UTC | Request ID: 984a2f` on line 1 of your system prompt. Every single request looks brand new from token #1.
- **Working cache:** Keeping static rules and reference docs at the top, and placing `current_time` or `request_id` in the user message or dynamic state block at the bottom.

> **Quick Check:** If you inject per-user memory, timestamps, or feature flags, always append them *after* your shared system prompt and reference docs—never before.

---

## 2. Model Tiering: Match the Model to the Step

Using your largest, smartest flagship model for every step in a workflow is like hiring a senior neurosurgeon to check whether a form has a signature. **Model tiering** pairs fast, inexpensive models with simple mechanical steps and reserves flagship models for hard reasoning.

| Workflow Step | Best Model Tier | Why? |
| :--- | :--- | :--- |
| **Intent classification / routing** | Fast & lightweight | Simple category choice from 3–6 labels; needs low latency |
| **Field extraction & formatting** | Fast & lightweight | Turning an invoice or email into JSON follows clear rules |
| **Guardrail / safety pre-check** | Fast & lightweight | Quick pass/fail screen before expensive work begins |
| **Complex synthesis & judgment** | Flagship reasoning | Weighing conflicting policy clauses or subtle trade-offs |
| **Final high-stakes drafting** | Flagship reasoning | Nuanced tone, multi-source citations, fewer subtle errors |

### Example: A Two-Tier Support Pipeline

1. **Step 1 (Fast Model):** Reads the incoming email, classifies it as `billing`, `bug`, or `account_access`, and extracts the order ID in under 400 ms.
2. **Step 2 (Plain Code):** Looks up the matching policy snippet and order record from your database.
3. **Step 3 (Flagship Model):** Reads only that clean policy snippet + order record and drafts an accurate, empathetic reply.

You get flagship quality where the user feels it, while saving latency and cost on every routing or extraction call.

---

## 3. Common Cost & Latency Traps

- **Reshuffling Tool Lists:** Dynamically reordering tools between turns breaks prefix caching even when the tool text didn't change. Keep tool order deterministic.
- **Stuffing Instead of Retrieving:** Sending a 40-page manual when a 1-page retrieved chunk would answer the question—caching helps repeat reads, but sending fewer irrelevant tokens is still faster and more accurate.
- **One Giant Monolithic Prompt:** Forcing a flagship model to classify, extract, translate, and summarize in one mega-call when two smaller targeted steps would be cheaper and easier to test.

---

## 4. Certification Check-In
> **Key Principle:** Freeze your static instructions and reference material at the **top** of the prompt so caching stays intact, put dynamic timestamps and user inputs at the **bottom**, and route simple classification/extraction work to fast models while saving flagship models for deep reasoning.
