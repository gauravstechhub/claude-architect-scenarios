# Template: One-Page Agentic Workflow Canvas

Fill out this one-page canvas **before** writing code or picking a framework. If you cannot explain your AI app clearly on one page, the architecture is probably more complicated than it needs to be.

---

## 1. App Overview
- **Scenario Name:** _[e.g., Weekly Study Guide Builder]_
- **Who Uses It:** _[e.g., Students preparing for an architecture exam]_
- **Everyday Problem Solved:** _[1–2 sentences describing the pain point]_
- **Success Looks Like:** _[How will the user know the output was genuinely helpful?]_

## 2. Pattern Selection (Pick the Simplest One That Works)
- [ ] **Augmented LLM** (1 prompt + retrieval/context)
- [ ] **Prompt Chaining** (Fixed step-by-step pipeline)
- [ ] **Routing** (Classify input → send to specialized handler)
- [ ] **Parallelization** (Run independent checks/extractors at the same time)
- [ ] **Evaluator-Optimizer** (Draft → inspect against rubric → bounded 1–2 revisions)
- [ ] **Autonomous Agent Loop** (Dynamic multi-step tool loop — only when steps cannot be predicted in advance)

**Why this pattern?** _[1 sentence explaining why a simpler pattern wasn't enough]_

## 3. Step-by-Step Flow
| Step # | Actor (Code / AI / Human) | Input | Output | Guardrail |
| :--- | :--- | :--- | :--- | :--- |
| 1 | _e.g., Code_ | _Raw PDF_ | _Section chunks_ | _Reject empty files_ |
| 2 | _e.g., AI_ | _Chunk + schema_ | _JSON claims + quotes_ | _Must cite exact quote_ |
| 3 | _e.g., Human_ | _Draft preview_ | _Approve / Edit_ | _Required before write_ |

## 4. Context Window Budget
- **Must always include:** _[System instructions, user goal]_
- **Load selectively:** _[Top 3–5 matching docs, recent 4 turns]_
- **Keep out of context:** _[Raw API logs, unrelated history, giant unchunked files]_

## 5. Tools & Safety Tiers
| Tool Name | Read or Write? | Needs Human Approval? | What Happens If It Fails? |
| :--- | :--- | :--- | :--- |
| _e.g., search_notes_ | _Read-only_ | _No_ | _Ask user to upload notes_ |
| _e.g., create_event_ | _Write_ | _Yes (Preview modal)_ | _Show error; do not retry blindly_ |

## 6. Top 3 Failure Modes & Fallbacks
1. **Missing or ambiguous input:** _[How does the app ask a clarifying question instead of guessing?]_
2. **External tool unavailable / timeout:** _[How does the workflow pause gracefully?]_
3. **Low-confidence or invalid output:** _[How does code validation or escalation catch it?]_
