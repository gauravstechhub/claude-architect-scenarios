# Template: Plain-English Tool Definition Spec

Models rely heavily on your **tool name, description, and parameter labels** to decide when and how to call a tool. A vague tool description causes more agent failures than almost anything else.

---

## Tool Spec Sheet

### 1. Identity & Purpose
- **Tool Name:** `verb_noun` _(use clear snake_case, e.g., `search_course_notes`, not `helper_v2`)_
- **Safety Tier:** `Read-Only` | `Write (Reversible)` | `Write (Irreversible — Requires Approval)`
- **One-Sentence Summary:** _What does this tool do in plain English?_

### 2. Selection Guidance (Crucial!)
- **Use this tool when:** _[Explicit trigger condition, e.g., "The learner asks a question about a specific lecture topic."]_
- **Do NOT use this tool when:** _[Common false trigger, e.g., "The learner is only asking to rephrase text already in the conversation."]_

### 3. Input Parameters
| Parameter | Type | Required? | Plain-English Description & Example |
| :--- | :--- | :--- | :--- |
| `query` | `string` | Yes | Short search phrase (3–8 words), e.g., `"TCP handshake steps"` |
| `max_results` | `integer` | No (default: 4) | Number of matching paragraphs to return (1–6) |

### 4. Return Payload (Trimmed for Context Efficiency)
Return **only** the fields the model needs to reason—never raw database dumps:

```json
{
  "status": "ok",
  "results": [
    {
      "source": "Lecture 4, Slide 12",
      "excerpt": "TCP uses a three-way handshake (SYN, SYN-ACK, ACK)..."
    }
  ]
}
```

### 5. Actionable Error Format
When a tool fails, return a message that tells the model **what happened** and **what to do next**:

```json
{
  "status": "error",
  "error_code": "NO_MATCHING_NOTES",
  "retryable": false,
  "guidance": "No uploaded notes matched this query. Inform the learner and ask them to upload the missing lecture."
}
```

---

## Tool Design Checklist
- [ ] Could a new teammate understand when to use this tool from its description alone?
- [ ] Are parameter names self-explanatory (e.g., `start_date_iso` instead of `d1`)?
- [ ] Does the output omit noisy internal IDs and huge unneeded fields?
- [ ] Do errors clearly distinguish between *retryable* timeouts and *non-retryable* user issues?
