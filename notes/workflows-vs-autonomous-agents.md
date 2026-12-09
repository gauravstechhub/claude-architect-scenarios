# Note: Workflows vs. Autonomous Agents

One of the most common traps for new AI builders is calling everything an "autonomous agent" and immediately wiring up an open-ended loop. In real production apps, **predictable workflows** are often faster, cheaper, easier to test, and far more reliable.

---

## 1. The Plain-English Difference

- **Workflows** follow **predefined code paths** orchestrated by you. The model handles reasoning inside specific steps (like extracting claims, routing a ticket, or drafting a summary), while your code controls the order of steps.
- **Autonomous Agents** let the **model dynamically decide** which tools to call, in what order, and when the job is finished—operating in a loop based on environment feedback.

## 2. Decision Matrix: Which Should You Pick?

| Question | Pick a Fixed Workflow | Pick an Autonomous Agent |
| :--- | :--- | :--- |
| Are the steps known ahead of time? | **Yes** (e.g., Chunk → Extract → Verify) | **No** (depends heavily on what earlier searches uncover) |
| Is predictable cost & latency critical? | **Yes** (fixed number of model calls) | **Flexible** (variable number of loop turns) |
| Is the task high-stakes or compliance-heavy? | **Yes** (easy to audit and gate) | Only with strict sandboxes & human checkpoints |
| Example scenarios | Study assistant, paper summarizer, support router, receipt auditor | Open-ended coding bug fixer, exploratory multi-source research |

## 3. The Five Core Building Blocks (Start Simple!)

1. **Augmented LLM:** One model call + retrieval/tools. *(Solves ~60% of beginner apps!)*
2. **Prompt Chaining:** Fixed sequential steps where Step B uses Step A's output.
3. **Routing:** Classify the input and send it to a dedicated specialist handler.
4. **Parallelization:** Run independent subtasks simultaneously (faster + higher recall).
5. **Evaluator-Optimizer:** One prompt generates, another critiques against a rubric (bounded loop).

Only move up to a full **Autonomous Agent Loop** when the problem genuinely cannot be mapped into one of these five predictable shapes.

## 4. Certification Check-In
> **Golden Rule of AI Architecture:** Start with the simplest pattern that solves the user's problem. Add agentic autonomy only when the flexibility clearly outweighs the extra latency, cost, and testing complexity.
