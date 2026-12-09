# Note: Claude Architect Foundations Study Map

Use this quick-reference cheat sheet to connect abstract architecture concepts directly to the real-world scenarios in `/scenarios`.

---

## Concept-to-Scenario Map

| Core Architecture Concept | Plain-English Meaning | See It In Action |
| :--- | :--- | :--- |
| **Grounding & Citations** | Tie every factual claim to verified source material | `01-personal-study-assistant.md` |
| **Context Window Hygiene** | Load only high-signal snippets; summarize old history | `01-personal-study-assistant.md` |
| **Prompt Chaining** | Split a big task into sequential, focused steps | `02-research-paper-summarizer.md` |
| **Structured Extraction** | Enforce strict JSON schemas between workflow stages | `02-research-paper-summarizer.md` |
| **Read vs. Write Tool Safety** | Auto-run reads; gate external writes behind approval | `03-smart-task-and-day-planner.md` |
| **Human-in-the-Loop (HITL)** | Pause for explicit human confirmation on side effects | `03-smart-task-and-day-planner.md` |
| **Intent Routing** | Classify first, then hand off to narrow specialists | `04-customer-support-triage-router.md` |
| **Confidence Escalation** | Route ambiguous or high-risk cases to humans in code | `04-customer-support-triage-router.md` |
| **Parallelization** | Run independent extractors at once for speed & recall | `05-meeting-notes-to-action-items.md` |
| **Evaluator-Optimizer** | Audit drafts against a clear rubric (bounded retries) | `05-meeting-notes-to-action-items.md` |
| **AI + Deterministic Code** | Let AI read messy inputs; let code verify exact math | `06-personal-finance-receipt-auditor.md` |
| **Pinned User Profile & Filtering** | Keep life-safety constraints in structured state + code filters | `07-pantry-meal-planner.md` |
| **Orchestrator-Workers** | Break complex tasks into scoped sub-tasks + check overlaps | `08-weekend-trip-itinerary-builder.md` |
| **Read-Only Sandboxing** | Validate generated queries with AST/allowlists before execution | `09-readonly-data-qa-analyst.md` |
| **Prompt Caching & Model Tiering** | Pin static prefixes for cache hits; route easy vs. hard queries | `10-high-volume-policy-qa.md` |

---

## Rapid Review Questions to Test Yourself

1. **Why shouldn't you rely only on a system prompt to stop an agent from deleting records?**  
   *Answer:* Prompt rules are soft guidance. Enforce write boundaries in application code—either remove destructive tools entirely or require an explicit human confirmation gate.
2. **When should you choose Prompt Chaining over an Autonomous Agent?**  
   *Answer:* Whenever the steps can be reliably predetermined. Chaining gives lower latency, predictable cost, and simpler debugging.
3. **What makes a good tool error message for an AI agent?**  
   *Answer:* Plain-English explanation of what went wrong, whether it is retryable, and what concrete action or formatting change to try next.
4. **Why pass verbatim quotes alongside extracted statistics?**  
   *Answer:* It enables fast verification (by both humans and an audit gate) and sharply reduces hallucinated numbers.
5. **How do you prevent Evaluator-Optimizer loops from running forever?**  
   *Answer:* Set a hard maximum iteration limit (e.g., 1–2 revisions) and surface honest gaps if criteria still aren't met.
6. **Why does putting a timestamp or request ID at the top of a system prompt hurt performance?**  
   *Answer:* Prompt caching relies on byte-identical prefixes. Any changing token at the top invalidates the cache for everything below it—put dynamic data at the bottom.
7. **When should you keep hard user constraints (like food allergies or read-only rules) in code instead of just chat history?**  
   *Answer:* Always when safety or integrity is non-negotiable. Chat turns scroll out of sliding windows, whereas deterministic code filters and DB permissions enforce rules 100% of the time.
