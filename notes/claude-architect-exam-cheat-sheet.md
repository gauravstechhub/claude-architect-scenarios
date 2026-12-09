# Note: Foundations Study Cheat Sheet

Use this quick-reference cheat sheet to connect core Claude Architect Foundations concepts directly to the 50 real-world scenarios in `/scenarios`.

---

## Concept-to-Scenario Map

| Core Architecture Concept | Plain-English Meaning | See It In Action |
| :--- | :--- | :--- |
| **Grounding & Citations** | Tie every factual claim to verified source material | `01`, `12`, `35`, `41` |
| **Context Window Hygiene & Compaction** | Load only high-signal snippets; compact old turns into state | `01`, `14`, `17`, `28` |
| **Prompt Chaining (Map-Reduce)** | Split long docs or transcripts into sequential focused steps | `02`, `13`, `16` |
| **Structured Output & Validation** | Enforce strict JSON schemas checked by code after parsing | `02`, `06`, `25`, `46` |
| **Read vs. Write Tool Safety (HITL)** | Auto-run reads; stage drafts or gate writes behind approval | `03`, `11`, `19`, `24`, `26`, `29` |
| **Intent Routing & Scoped Specialists** | Classify first, then hand off to narrow specialist prompts | `04`, `21` |
| **Parallelization & Evaluator-Optimizer** | Run independent extractors/evaluators and cap revision loops | `05`, `23`, `27`, `31` |
| **Orchestrator-Workers** | Decompose dynamic tasks across scoped worker calls + merge | `08`, `30`, `41` |
| **AI + Deterministic Code Verification** | Let AI parse messy inputs; let code verify math, diffs, or filters | `06`, `07`, `15`, `20`, `22`, `25`, `32`, `36`, `39` |
| **Multimodal & Audio Pipelines** | Pair vision/transcript extraction with structured checks & fallbacks | `06`, `18`, `38`, `42`, `47` |
| **Least-Privilege Read-Only Sandboxing** | Validate generated SQL/commands via AST allowlists before running | `09`, `29`, `31` |
| **Prompt Caching & Tiered Model Routing** | Freeze static prefixes at the top; route easy vs. hard tasks | `10`, `46` |
| **Prompt Injection Defense & ACLs** | Isolate untrusted content; filter permissions *before* retrieval | `11`, `43`, `45`, `49` |
| **Bounded Autonomy & Checkpoints** | Cap turns, tokens, and repeat tool calls; save resumable state | `44`, `50` |
| **Shadow Evals & Regression Gates** | Replay production inputs on candidate changes before rollout | `48` |

---

## Rapid Review Questions to Test Yourself

1. **Why shouldn't you rely only on a system prompt to stop an agent from deleting records?**  
   *Answer:* Prompt rules are soft guidance. Enforce write boundaries in application code—either remove destructive tools entirely, use read-only database roles, or require an explicit human confirmation gate (`03`, `09`, `29`).
2. **When should you choose Prompt Chaining over an Autonomous Agent?**  
   *Answer:* Whenever the steps can be reliably predetermined. Chaining gives lower latency, predictable cost, and simpler debugging (`02`, `13`).
3. **What makes a good tool error message for an AI agent?**  
   *Answer:* Plain-English explanation of what went wrong, whether it is retryable, and what concrete action or schema fix to try next (`09`, `31`).
4. **Why pass verbatim quotes or timestamps alongside extracted claims?**  
   *Answer:* It enables fast verification (by both humans and an audit gate) and sharply reduces hallucinated numbers or quotes (`02`, `15`, `23`, `41`).
5. **How do you prevent Evaluator-Optimizer or autonomous loops from running forever?**  
   *Answer:* Set hard caps on iterations, tool calls, token spend, and repeated identical tool inputs—and surface honest partial results if criteria still aren't met (`05`, `31`, `44`, `50`).
6. **Why does putting a timestamp or request ID at the top of a system prompt hurt performance?**  
   *Answer:* Prompt caching relies on byte-identical prefixes. Any changing token at the top invalidates the cache for everything below it—put dynamic data at the bottom (`10`).
7. **When should you keep hard constraints (allergies, tenant ACLs, eligibility rules) in code instead of prompt text?**  
   *Answer:* Always when safety, privacy, or compliance is non-negotiable. Prompts can be overridden or forget older turns, whereas pre-retrieval ACL filters and deterministic code filters enforce rules 100% of the time (`07`, `39`, `45`, `49`).
8. **How do you protect an email or web-browsing assistant from prompt injection?**  
   *Answer:* Isolate untrusted external content inside a tool-free reader/extractor step, escape delimiter tags, and enforce strict tool allowlists and human confirmation in application code (`43`).
9. **Why run a deterministic diff or log trimmer before calling the model on contracts or CI failures?**  
   *Answer:* Code finds exact word changes and strips thousands of boilerplate lines with zero token cost, preventing the model from missing tiny silent edits or drowning in log noise (`28`, `36`).
10. **How do you verify a prompt or model upgrade won't quietly break production quality?**  
    *Answer:* Run an offline or asynchronous shadow evaluation comparing baseline vs. candidate across golden and real inputs, checking deterministic metrics (JSON validity, citations, latency) before shifting traffic (`48`).
