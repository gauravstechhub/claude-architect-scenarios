# Note: Error Handling & Guardrails

AI models are probabilistic—even a great prompt will occasionally encounter messy inputs, flaky external APIs, or ambiguous edge cases. Great AI architecture assumes failures *will* happen and designs calm, predictable landing pads.

---

## 1. Layer Your Defenses (Never Rely on Prompts Alone)

Prompt instructions ("Please never delete anything") are helpful **soft guidance**, not security boundaries. Pair them with **hard code guardrails**:

| Layer | Example | Enforced By |
| :--- | :--- | :--- |
| **Input Guardrail** | Reject empty files; scrub credit card numbers | Deterministic code |
| **Prompt Guardrail** | Uncertainty policy ("Say if info is missing") | System instructions |
| **Schema Validation** | Verify JSON matches exact expected fields & enums | Deterministic parser |
| **Action Gate** | Require user confirmation click before external writes | Application UI / backend |
| **Loop Limit** | Cap agent turns or revision retries (e.g., max 3 steps) | Orchestration code |

## 2. Four Essential Recovery Patterns

1. **Bounded Retries with Backoff:** Retry transient network timeouts (HTTP 429 / 503) at most 1–2 times. Never retry permanent errors like "Permission Denied" or "File Not Found".
2. **Feedback-Guided Self-Correction:** When deterministic code catches an invalid JSON field or math mismatch, pass that exact error message back to the model for **one** targeted fix.
3. **Graceful Degradation:** If a secondary tool (like weather or live stock lookup) is down, inform the user clearly and complete the rest of the workflow rather than crashing the whole app.
4. **Confidence-Based Escalation:** When a router or classifier reports low confidence, hand the task to a human with a crisp summary instead of guessing.

## 3. Always Set Circuit Breakers

Every autonomous loop or Evaluator-Optimizer cycle needs explicit stop conditions:
- Maximum tool calls per request (e.g., `max_steps = 5`)
- Maximum token / cost budget per run
- Stop immediately if the exact same tool call fails twice with the same arguments

> **Key Principle:** Predictability builds user trust. Users forgive an assistant that honestly says *"I couldn't verify this—please check"* far more easily than one that silently guesses wrong.
