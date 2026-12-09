# Note: Context Management Basics

Think of an AI model's **context window** like a physical workbench—not an infinite storage warehouse. Even when a model supports a very large context window, cluttering the desk with irrelevant files makes reasoning slower, pricier, and less accurate.

---

## 1. The Four Rules of Clean Context

### Rule 1: Only Place What Is Needed for *This* Step
If a user asks a question about Chapter 4, retrieve Chapter 4—do not paste Chapters 1 through 12. High signal-to-noise ratio consistently beats raw volume.

### Rule 2: Separate Instructions from Data
Always wrap user-supplied documents or tool results in clear structural delimiters (such as `<document>` or `<tool_result>`). This helps the model distinguish your trusted rules from raw content.

### Rule 3: Compact Long History into State Summaries
After 6–10 chat turns, raw transcripts fill up with outdated tangents and corrected mistakes. Periodically distill older turns into a small structured state block:

```markdown
<session_state>
- Learner goal: Prepare for Foundations exam
- Mastered topics: Prompt chaining, Routing
- Needs practice: Read vs. write tool safety
</session_state>
```

### Rule 4: Trim Tool Outputs Before Returning Them
Raw API responses often contain 80% metadata the model never needs (internal UUIDs, CSS classes, raw HTML). Filter tool results in plain code first so every token earns its spot.

---

## 2. Common Beginner Mistakes

- **Context Stuffing:** Dumping an entire knowledge base into every turn instead of retrieving targeted snippets.
- **Unbounded History:** Letting a single chat thread grow forever until earlier instructions get diluted.
- **Lost in the Middle:** Burying critical rules in the middle of a 20-page prompt. Place your most important rules at the **top** and remind key format constraints near the **end**.

## 3. Certification Check-In
> **Key Principle:** Context engineering is about curating the *smallest set of high-signal tokens* that maximizes the odds of the right output on the very next step.
