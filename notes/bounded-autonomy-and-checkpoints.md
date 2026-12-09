# Note: Bounded Autonomy & Checkpoints

Autonomous agent loops are powerful because they decide the next step dynamically—searching docs, calling tools, and inspecting results until a job is finished. Without hard boundaries in your application code, however, a confused agent can spin in circles, burn through your API budget, or send the same email five times. Reliable agents pair flexible reasoning with **hard seatbelts and resumable checkpoints**.

---

## 1. Why Prompt Limits Aren't Enough

Writing *"Take at most 5 steps and stop if you get stuck"* in a system prompt is only a polite suggestion. When a tool returns a vague error or partial result, the model often assumes *one more try* will fix it.

True boundaries live in your **orchestration loop**—the plain code wrapping the model—so the runtime can stop, redirect, or save progress even when the model wants to keep going.

```text
[Start / Resume from Checkpoint]
        |
        v
  +--> [1. Check Budgets (steps, tokens, wall-clock time)] -- exceeded --> [Graceful Stop + Partial Report]
  |     | ok
  |     v
  |    [2. Model Picks Next Action]
  |     |
  |     v
  |    [3. Loop Detector: Identical Call?] -- yes --> [Inject Warning or Break Loop]
  |     | no
  |     v
  |    [4. Execute Tool (with Idempotency Key)]
  |     |
  |     v
  |    [5. Save Resumable State Checkpoint] ---> (Done? Return Verified Result; Else Loop)
  +-------------------------------------------------------------------+
```

---

## 2. Step, Token, and Time Budgets

Every autonomous loop needs three independent caps enforced outside the model:

- **Max step / turn cap (`max_steps`):** Stops runaway exploration (for example, capping a research or triage loop at 6–8 tool turns).
- **Token / cost cap (`max_total_tokens`):** Protects against a few giant tool outputs blowing up your bill in just 3 turns.
- **Wall-clock timeout (`max_seconds`):** Prevents hung external APIs or slow retries from locking up a user request indefinitely.

When a budget runs out, **do not crash with a blank error**. Return the verified work completed so far along with a clear `stop_reason` (such as `step_budget_reached`) so a user or downstream workflow can pick up cleanly.

---

## 3. Identical-Call Loop Detection & Circuit Breakers

Agents frequently get trapped in "groundhog day" loops—calling `search_orders(query="123")` three times in a row because the result came back empty, or ping-ponging between two tools that keep failing validation.

Your orchestrator can catch this mechanically:

- **Exact-duplicate detector:** Hash `(tool_name, normalized_arguments)`. If the agent requests the exact same call twice, block execution and return a crisp hint: *"You already ran this exact call and received empty results. Try a different query or report missing information."*
- **Consecutive-error circuit breaker:** If tools fail 3 times in a row (for example, a downstream billing API is returning `503`), trip the breaker immediately instead of letting the agent retry forever, and escalate to a human or fallback path.

---

## 4. Idempotency Keys & Resumable Checkpoints

What happens if an agent is halfway through a 5-step workflow—say, it already created an invoice and now crashes on step 4? If you restart from step 1, you risk charging the customer twice. Two engineering patterns solve this cleanly:

| Pattern | What It Prevents | How It Works in Practice |
| :--- | :--- | :--- |
| **Idempotency keys** | Duplicate side effects (double charges, duplicate emails, repeated tickets) | Attach a deterministic key like `task_982:step_3:send_receipt` to every write call; the target service ignores repeats with the same key |
| **Resumable checkpoints** | Wasting tokens and re-running completed work after a crash or approval pause | Persist `current_step`, `completed_actions[]`, and verified intermediate outputs to a database after each successful step |

Checkpoints are especially valuable for **human-in-the-loop approvals**. Instead of keeping a model session open for two hours while waiting for a manager to click "Approve," save the checkpoint, pause cleanly, and resume from that exact state once approval arrives.

> **Quick Check:** If your server restarted mid-task, could your agent resume from the last completed step without repeating any write actions?

---

## 5. Certification Check-In
> **Key Principle:** Never rely on prompt wording to restrain an autonomous agent—enforce hard step, token, and time budgets in orchestration code, catch identical-call loops automatically, protect write tools with idempotency keys, and save checkpoints so workflows can pause and resume safely.
