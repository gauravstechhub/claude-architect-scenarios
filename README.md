# Claude Architect Foundations: Practical Scenarios

A collection of real-world scenarios, agentic workflow breakdowns, and plain-English architectural guides for beginners and aspiring AI app builders.

---

## Why This Project Exists

Learning AI architecture concepts—like tool use, context management, and agentic workflows—can feel abstract when you're just reading documentation. Most GitHub repositories jump straight into complex code, leaving beginners behind.

This repository bridges that gap by breaking down how to design practical AI applications using everyday, easy-to-follow scenarios.

## Who This Is For

- **Beginners & Non-Coders** who want to understand how AI apps and agents are structured before writing code.
- **Aspiring AI Builders** looking for clear, practical design patterns.
- **Certification Learners** studying foundational AI architecture concepts who want real-world examples.

---

## Repository Index

### `/scenarios` — Real-World App Breakdowns
| # | Scenario | Architecture Pattern | Level |
| :--- | :--- | :--- | :--- |
| 01 | [Personal Study Assistant](./scenarios/01-personal-study-assistant.md) | Augmented LLM + Selective Retrieval | Beginner |
| 02 | [Research Paper Summarizer](./scenarios/02-research-paper-summarizer.md) | Prompt Chaining (Map-Reduce) | Beginner |
| 03 | [Smart Task & Day Planner](./scenarios/03-smart-task-and-day-planner.md) | Tool-Using Agent + Approval Gate | Intermediate |
| 04 | [Customer Support Triage Router](./scenarios/04-customer-support-triage-router.md) | Routing + Scoped Specialists | Intermediate |
| 05 | [Meeting Notes to Action Items](./scenarios/05-meeting-notes-to-action-items.md) | Parallelization + Evaluator-Optimizer | Intermediate |
| 06 | [Personal Finance Receipt Auditor](./scenarios/06-personal-finance-receipt-auditor.md) | Multimodal Extraction + Code Verification | Foundations Exam |
| 07 | [Pantry & Dietary Meal Planner](./scenarios/07-pantry-meal-planner.md) | Stateful Memory + Deterministic Allergy Filter | Beginner |
| 08 | [Weekend Trip & Itinerary Builder](./scenarios/08-weekend-trip-itinerary-builder.md) | Orchestrator-Workers + Schedule Conflict Checker | Intermediate |
| 09 | [Read-Only Spreadsheet & Sales Q&A](./scenarios/09-readonly-data-qa-analyst.md) | Text-to-Query + Allowlisted Sandbox Execution | Foundations Exam |
| 10 | [High-Volume Handbook & Policy Q&A](./scenarios/10-high-volume-policy-qa.md) | Prompt Caching + Tiered Model Routing | Foundations Exam |

### `/templates` — Reusable Blueprints
- [System Prompt Blueprint](./templates/system-prompt-blueprint.md) — 6-part modular starter prompt with uncertainty handling.
- [Agentic Workflow Canvas](./templates/agentic-workflow-canvas.md) — One-page sheet to design any AI app before coding.
- [Tool Definition Spec](./templates/tool-definition-spec.md) — Clear template for safe, unambiguous AI tool design.
- [AI Quality & Eval Rubric](./templates/evaluation-rubric-template.md) — Practical 10-case testing table for edge cases and safety.
- [Context Budget & Memory Worksheet](./templates/context-budget-worksheet.md) — Token-slot planner for cached prefixes, retrieval, state, and compaction.
- [Human Approval Gate Spec](./templates/human-approval-gate-spec.md) — Safety spec for write-action previews, fail-safe timeouts, and audit logs.
- [Structured Output Contract](./templates/structured-output-schema-guide.md) — Reliable JSON schema blueprint with enums, integer cents, and code validation.

### `/notes` — Plain-English Architectural Takeaways
- [Context Management Basics](./notes/context-management-basics.md) — Context budgeting, signal-to-noise, and history compaction.
- [Tool Design Principles](./notes/tool-design-principles.md) — Least privilege, task-level tools, and actionable errors.
- [Error Handling & Guardrails](./notes/error-handling-and-guardrails.md) — Layered defenses, retries, and graceful escalation.
- [Workflows vs. Autonomous Agents](./notes/workflows-vs-autonomous-agents.md) — Decision matrix for choosing the simplest reliable pattern.
- [Prompt Caching & Model Tiering](./notes/prompt-caching-and-cost-optimization.md) — Prefix stability, cache hygiene, and pairing fast vs. flagship models.
- [Multi-Agent Orchestration Patterns](./notes/multi-agent-orchestration-patterns.md) — Routing, parallelization, orchestrator-workers, and handoff contracts.
- [Evaluating & Testing AI Apps](./notes/evaluating-and-testing-ai-apps.md) — Golden test sets, code checks vs. LLM-as-judge, and regression testing.
- [Foundations Study Cheat Sheet](./notes/claude-architect-exam-cheat-sheet.md) — Quick concept-to-scenario study map and review questions.

---

## Recommended Learning Path

1. **Start with the fundamentals:** Read [Workflows vs. Autonomous Agents](./notes/workflows-vs-autonomous-agents.md) and [Context Management Basics](./notes/context-management-basics.md).
2. **Walk through beginner scenarios:** Explore [Personal Study Assistant](./scenarios/01-personal-study-assistant.md), [Research Paper Summarizer](./scenarios/02-research-paper-summarizer.md), and [Pantry & Dietary Meal Planner](./scenarios/07-pantry-meal-planner.md).
3. **Learn safe tool use & orchestration:** Study [Smart Task & Day Planner](./scenarios/03-smart-task-and-day-planner.md), [Weekend Trip & Itinerary Builder](./scenarios/08-weekend-trip-itinerary-builder.md), and [Error Handling & Guardrails](./notes/error-handling-and-guardrails.md).
4. **Master production & exam patterns:** Review [Read-Only Spreadsheet & Sales Q&A](./scenarios/09-readonly-data-qa-analyst.md), [High-Volume Handbook & Policy Q&A](./scenarios/10-high-volume-policy-qa.md), and [Evaluating & Testing AI Apps](./notes/evaluating-and-testing-ai-apps.md).
5. **Design your own idea:** Copy the [Agentic Workflow Canvas](./templates/agentic-workflow-canvas.md) and [Context Budget & Memory Worksheet](./templates/context-budget-worksheet.md) to map out an AI app before coding.

---

## About the Author

Maintained by **Gaurav ([@gauravstechhub](https://github.com/gauravstechhub))**, Claude Certified Architect – Foundations certified, exploring AI agents, educational resources, and practical app design.

Contributions, scenario suggestions, and beginner questions are always welcome via Issues or Pull Requests!
