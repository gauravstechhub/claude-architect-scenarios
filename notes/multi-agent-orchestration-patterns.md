# Note: Multi-Agent Orchestration Patterns

When one prompt isn't enough, it is tempting to wire up five "agents" that chat back and forth until a job is done. In practice, multi-agent systems only shine when they follow **clean, predictable coordination patterns**—and when you know when a single well-structured call is better.

---

## 1. The Four Core Multi-Agent Patterns

| Pattern | How It Works | Best Used For | Watch Out For |
| :--- | :--- | :--- | :--- |
| **Routing + Specialists** | A lightweight classifier inspects the request and hands it to one dedicated specialist prompt/toolset | Customer support queues, coding vs. billing help, multi-domain assistants | Misrouted edge cases that span two specialties at once |
| **Parallelization** | Multiple independent workers run at the same time (e.g., splitting a document by section or running 3 safety checks together) | Summarizing long reports, multi-perspective code reviews, batch checks | Duplicated work if subtasks aren't cleanly separated |
| **Orchestrator-Workers** | A lead planner breaks an unpredictable task into subtasks, delegates to focused workers, and merges their results | Multi-file codebase edits, deep research across unfamiliar sources | Runaway loops if the orchestrator keeps spawning extra subtasks |
| **Evaluator-Optimizer** | A **Generator** produces a draft; a separate **Evaluator** checks it against a rubric and sends targeted fix notes back | Policy compliance drafts, SQL/JSON repair, strict formatting tasks | Endless nitpicking unless you cap revision rounds |

---

## 2. Clean Handoff Contracts & Isolated Contexts

The secret to reliable multi-agent systems is **not** letting every agent read the entire messy conversation history. Instead, give each worker an **isolated context window** and a **strict handoff contract**.

```text
[Orchestrator]
   |-- sends structured task (goal, constraints, snippet only) --> [Worker A]
   |<-- returns crisp JSON / summary (not 20 pages of scratchpad) --|
   |
   |-- sends structured task (goal, Worker A result) -------------> [Worker B]
   |<-- returns verified output -----------------------------------|
```

### What Makes a Good Handoff Contract?

- **Explicit inputs:** Tell the worker exactly *what* to analyze and pass only the needed text/files—not the orchestrator's internal planning notes.
- **Strict output shape:** Require a small structured object (e.g., `status`, `findings[]`, `confidence`, `missing_info`) so the next step or plain code can validate it without guessing.
- **Isolated context:** A research subagent reading 10 raw web pages should throw away the messy HTML inside its own context and hand back only a clean 5-bullet summary with URLs.

---

## 3. When NOT to Use Multi-Agent Architecture

Every extra agent hop adds real architectural overhead. **Do not** split a task across multiple agents when:

1. **Latency matters most:** Three sequential agent handoffs can easily triple wait time compared to one well-crafted prompt.
2. **Cost budgets are tight:** Each new subagent starts with its own system prompt, tool schemas, and handoff tokens—multiplying token usage.
3. **Context loss breaks the task:** If Worker B constantly needs to know the subtle back-and-forth from Worker A's reasoning, splitting them creates a "telephone game" where key details drop at every boundary.
4. **A single prompt + retrieval works:** Most beginner apps are simpler, cheaper, and easier to debug as a single **Augmented LLM** or a 2-step **Prompt Chain** in plain code.

---

## 4. Bounded Depth & Turn Limits (Non-Negotiable Safety)

Autonomous multi-agent setups can fail silently by looping forever or spawning subagents recursively. Always enforce hard limits in your **orchestration code**, not just in prompt text:

- **Max delegation depth:** Usually `depth <= 1` or `2` (an Orchestrator calls Workers; Workers cannot spawn their own sub-teams).
- **Max turns per worker:** Cap tool calls and Evaluator-Optimizer loops (e.g., `max_turns = 4`, `max_revisions = 2`).
- **Global token / time budget:** Stop gracefully and surface partial verified progress or escalate to a human when the budget runs out.

---

## 5. Certification Check-In
> **Key Principle:** Choose the simplest coordination pattern that fits the task, isolate each subagent's context behind a crisp handoff contract, enforce hard depth and turn limits in code, and avoid multi-agent complexity whenever a single prompt or deterministic workflow can do the job.
