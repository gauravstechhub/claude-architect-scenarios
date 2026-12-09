# Claude Architect Foundations: Practical Scenarios

A collection of **50 real-world scenarios**, **13 reusable templates**, and **13 plain-English architectural guides** for beginners, aspiring AI app builders, and certification learners.

---

## Why This Project Exists

Learning AI architecture concepts—like tool use, context management, and agentic workflows—can feel abstract when you're just reading documentation. Most GitHub repositories jump straight into complex code, leaving beginners behind.

This repository bridges that gap by breaking down how to design practical AI applications using 50 everyday, easy-to-follow scenarios across personal productivity, customer operations, software engineering, compliance, and production security.

## Who This Is For

- **Beginners & Non-Coders** who want to understand how AI apps and agents are structured before writing code.
- **Aspiring AI Builders** looking for clear, practical design patterns and copy-and-fill blueprints.
- **Certification Learners** studying Claude Architect Foundations concepts who want concrete, real-world examples.

---

## Repository Index

### `/scenarios` — 50 Real-World App Breakdowns

#### Core Foundations & Everyday Productivity (01–18)
| # | Scenario | Architecture Pattern | Level |
| :--- | :--- | :--- | :--- |
| 01 | [Personal Study Assistant](./scenarios/01-personal-study-assistant.md) | Augmented LLM + Selective Retrieval Loop | Beginner |
| 02 | [Research Paper Summarizer](./scenarios/02-research-paper-summarizer.md) | Prompt Chaining (Map-Reduce Pipeline) | Beginner |
| 03 | [Smart Task & Day Planner](./scenarios/03-smart-task-and-day-planner.md) | Tool-Using Agent + Human-in-the-Loop Approval Gate | Intermediate |
| 04 | [Customer Support Triage Router](./scenarios/04-customer-support-triage-router.md) | Routing + Scoped Specialists | Intermediate |
| 05 | [Meeting Notes to Action Items](./scenarios/05-meeting-notes-to-action-items.md) | Parallelization + Bounded Evaluator-Optimizer | Intermediate |
| 06 | [Personal Finance Receipt Auditor](./scenarios/06-personal-finance-receipt-auditor.md) | Multimodal Extraction + Deterministic Code Verification | Foundations Exam |
| 07 | [Pantry & Dietary Meal Planner](./scenarios/07-pantry-meal-planner.md) | Stateful Memory + Deterministic Allergy Filter | Beginner |
| 08 | [Weekend Trip & Itinerary Builder](./scenarios/08-weekend-trip-itinerary-builder.md) | Orchestrator-Workers + Schedule Conflict Checker | Intermediate |
| 09 | [Read-Only Spreadsheet & Sales Q&A](./scenarios/09-readonly-data-qa-analyst.md) | Text-to-Query + Allowlisted Sandbox Execution | Foundations Exam |
| 10 | [High-Volume Handbook & Policy Q&A](./scenarios/10-high-volume-policy-qa.md) | Prompt Caching + Tiered Model Routing | Foundations Exam |
| 11 | [Inbox Priority & Draft Responder](./scenarios/11-inbox-priority-reply-drafter.md) | Classification + Draft-Only Staging | Beginner |
| 12 | [Resume & Job Match Tailor](./scenarios/12-resume-job-match-tailor.md) | Fact-Locked Grounding + Diff Check | Beginner |
| 13 | [Podcast & Video Chapter Indexer](./scenarios/13-podcast-youtube-chapter-indexer.md) | Timestamped Chunking + Map-Reduce | Beginner |
| 14 | [Conversational Language & Pronunciation Coach](./scenarios/14-language-tutor-pronunciation-coach.md) | Adaptive Difficulty + Compact Error Log | Beginner |
| 15 | [Apartment Lease Red-Flag Reviewer](./scenarios/15-apartment-lease-clause-checker.md) | Clause Extraction + Checklist Verification | Intermediate |
| 16 | [Book Highlights to Spaced-Repetition Cards](./scenarios/16-book-highlight-flashcard-builder.md) | Structured Extraction + Duplicate Check | Beginner |
| 17 | [Weekly Habit & Reflection Synthesizer](./scenarios/17-weekly-habit-journal-reflector.md) | Periodic Compaction + Privacy Filter | Beginner |
| 18 | [Home Appliance & Maintenance Guide](./scenarios/18-home-maintenance-troubleshooter.md) | Multimodal Diagnostics + Safety Escalation Gate | Intermediate |

#### Customer Operations, Commerce & Moderation (19–26)
| # | Scenario | Architecture Pattern | Level |
| :--- | :--- | :--- | :--- |
| 19 | [E-Commerce Order & Return Assistant](./scenarios/19-ecommerce-order-return-assistant.md) | Policy Gate + Reversible Action Staging | Intermediate |
| 20 | [Customer Review Theme & Spike Detector](./scenarios/20-product-review-sentiment-digest.md) | Batch Classification + Deterministic Aggregation | Intermediate |
| 21 | [Community Comment Moderation Triage](./scenarios/21-social-comment-moderation-filter.md) | Two-Stage Risk Gate + Appeal Queue | Intermediate |
| 22 | [Glossary-Locked Help Center Translator](./scenarios/22-multilingual-help-center-translator.md) | Glossary Grounding + Placeholder Check | Intermediate |
| 23 | [Sales Call Discovery Rubric Scorer](./scenarios/23-sales-call-coaching-scorer.md) | Parallel Rubric Evaluators + Evidence Quotes | Intermediate |
| 24 | [Clinic & Salon Appointment Rescheduler](./scenarios/24-appointment-rescheduler-bot.md) | Calendar Slot Lock + Idempotent Booking | Intermediate |
| 25 | [Vendor Invoice & Purchase Order Matcher](./scenarios/25-vendor-invoice-po-matcher.md) | Three-Way Matching + Discrepancy Tolerance Gate | Foundations Exam |
| 26 | [Inbound Lead Enrichment & CRM Deduplicator](./scenarios/26-lead-enrichment-crm-deduplicator.md) | Entity Resolution + Human Merge Preview | Intermediate |

#### Software Engineering, DevOps & Technical Workflows (27–34)
| # | Scenario | Architecture Pattern | Level |
| :--- | :--- | :--- | :--- |
| 27 | [Pull Request Risk & Checklist Reviewer](./scenarios/27-pr-review-checklist-assistant.md) | Diff Scoping + Parallel Focused Reviewers | Intermediate |
| 28 | [CI Build Failure Log Triage](./scenarios/28-ci-failure-log-diagnoser.md) | Deterministic Log Trimmer + Root-Cause Ranker | Intermediate |
| 29 | [On-Call Incident Runbook Copilot](./scenarios/29-incident-runbook-responder.md) | Read-Only Telemetry + Human-Gated Remediation | Foundations Exam |
| 30 | [API Version Migration & Breaking-Change Mapper](./scenarios/30-legacy-api-migration-mapper.md) | Schema Diff + Per-Endpoint Worker | Intermediate |
| 31 | [Unit Test & Edge-Case Generator](./scenarios/31-unit-test-edge-case-generator.md) | Evaluator-Optimizer + Sandbox Test Runner | Intermediate |
| 32 | [Security Advisory & CVE Reachability Triage](./scenarios/32-dependency-cve-impact-assessor.md) | SBOM Filter + Call-Site Verification | Foundations Exam |
| 33 | [Code-to-Docs Drift Detector](./scenarios/33-docs-drift-detector.md) | AST/Symbol Index + Targeted Doc Patch | Intermediate |
| 34 | [User Bug Report & Repro Steps Normalizer](./scenarios/34-bug-report-repro-triager.md) | Structured Intake + Missing-Info Gate | Beginner |

#### Knowledge, Compliance, Education & Healthcare Ops (35–42)
| # | Scenario | Architecture Pattern | Level |
| :--- | :--- | :--- | :--- |
| 35 | [RFP Requirement & Compliance Matrix Builder](./scenarios/35-rfp-compliance-matrix-builder.md) | Clause Decomposition + Grounded Evidence Bank | Foundations Exam |
| 36 | [Contract Version Redline & Risk Summarizer](./scenarios/36-contract-redline-comparator.md) | Deterministic Text Diff + Playbook Escalation | Foundations Exam |
| 37 | [Pre-Visit Patient Intake Organizer](./scenarios/37-clinical-intake-symptom-organizer.md) | Structured Intake + Zero-Diagnosis Guardrail | Foundations Exam |
| 38 | [Web Accessibility & Alt-Text Auditor](./scenarios/38-accessibility-alt-text-auditor.md) | DOM Scanner + Multimodal Caption Evaluator | Beginner |
| 39 | [Nonprofit Grant Eligibility Screener](./scenarios/39-grant-eligibility-screener.md) | Hard-Rule Pre-Filter + Narrative Fit Scorer | Intermediate |
| 40 | [Draft Essay Rubric Feedback Coach](./scenarios/40-classroom-assignment-rubric-grader.md) | Criterion-by-Criterion Evaluation + Anti-Rewrite Rule | Intermediate |
| 41 | [Claim Verification & Source Cross-Checker](./scenarios/41-multi-source-fact-verification-desk.md) | Claim Splitting + Independent Evidence Synthesis | Foundations Exam |
| 42 | [Insurance Claim Packet Completeness Checker](./scenarios/42-insurance-claim-completeness-checker.md) | Multimodal Document Checklist + Missing-Doc Gate | Intermediate |

#### Production Security, Cost, Checkpoints & Governance (43–50)
| # | Scenario | Architecture Pattern | Level |
| :--- | :--- | :--- | :--- |
| 43 | [Untrusted Web & Email Content Sanitizer](./scenarios/43-prompt-injection-email-sanitizer.md) | Data/Instruction Isolation + Action Allowlist | Foundations Exam |
| 44 | [Multi-Step Competitive Research with Checkpoints](./scenarios/44-long-running-research-checkpoint-agent.md) | Bounded Agent Loop + Disk State Checkpoints | Foundations Exam |
| 45 | [Multi-Tenant Workspace Search with ACLs](./scenarios/45-multi-tenant-rag-permission-filter.md) | Pre-Retrieval Permission Filter + Scoped Citations | Foundations Exam |
| 46 | [E-Commerce Catalog Attribute Normalizer](./scenarios/46-batch-catalog-attribute-normalizer.md) | Async Batch Pipeline + Confidence Routing | Intermediate |
| 47 | [Technician Voice Note to Work Order](./scenarios/47-voice-field-notes-to-work-order.md) | Transcript Normalization + Equipment ID Lookup | Intermediate |
| 48 | [Prompt & Model Upgrade Shadow Evaluator](./scenarios/48-shadow-deployment-eval-comparator.md) | Parallel Shadow Replay + Regression Gate | Foundations Exam |
| 49 | [Pre-Model PII Redaction & Re-Hydration Gateway](./scenarios/49-gdpr-pii-redaction-gateway.md) | Deterministic Tokenizer + Reversible Placeholder Map | Foundations Exam |
| 50 | [Self-Service AI Agent Cost & Loop Supervisor](./scenarios/50-autonomous-workflow-budget-supervisor.md) | Budget Circuit Breaker + Loop-Detection Gate | Foundations Exam |

---

### `/templates` — Reusable Blueprints
- [System Prompt Blueprint](./templates/system-prompt-blueprint.md) — 6-part modular starter prompt with uncertainty handling.
- [Agentic Workflow Canvas](./templates/agentic-workflow-canvas.md) — One-page sheet to design any AI app before coding.
- [Tool Definition Spec](./templates/tool-definition-spec.md) — Clear template for safe, unambiguous AI tool design.
- [AI Quality & Eval Rubric](./templates/evaluation-rubric-template.md) — Practical 10-case testing table for edge cases and safety.
- [Context Budget & Memory Worksheet](./templates/context-budget-worksheet.md) — Token-slot planner for cached prefixes, retrieval, state, and compaction.
- [Human Approval Gate Spec](./templates/human-approval-gate-spec.md) — Safety spec for write-action previews, fail-safe timeouts, and audit logs.
- [Structured Output Contract](./templates/structured-output-schema-guide.md) — Reliable JSON schema blueprint with enums, integer cents, and code validation.
- [Prompt Injection Defense Checklist](./templates/prompt-injection-defense-checklist.md) — Checklist for isolating untrusted emails, web pages, and PDFs from privileged tools.
- [Multi-Agent Handoff Contract](./templates/multi-agent-handoff-contract.md) — Scoped JSON/Markdown handoff template between Orchestrators and Workers.
- [Batch Processing & Routing Spec](./templates/batch-processing-and-routing-spec.md) — High-volume classification, model tiering, and confidence-gated human queues.
- [PII Redaction & ACL Policy](./templates/pii-redaction-and-acl-policy.md) — Privacy matrix for pre-model PII masking, tenant ACL filters, and log retention.
- [Agent Loop Budget & Guardrail Spec](./templates/agent-loop-budget-guardrail-spec.md) — Hard caps on turns, tool calls, repeat loops, and checkpoint fallbacks.
- [Personal Study Prompt Starter](./templates/study-assistant-prompt.md) — Quick copy-and-paste Socratic tutor prompt with single-question pacing.

### `/notes` — Plain-English Architectural Takeaways
- [Context Management Basics](./notes/context-management-basics.md) — Context budgeting, signal-to-noise, and history compaction.
- [Tool Design Principles](./notes/tool-design-principles.md) — Least privilege, task-level tools, and actionable errors.
- [Error Handling & Guardrails](./notes/error-handling-and-guardrails.md) — Layered defenses, retries, and graceful escalation.
- [Workflows vs. Autonomous Agents](./notes/workflows-vs-autonomous-agents.md) — Decision matrix for choosing the simplest reliable pattern.
- [Prompt Caching & Model Tiering](./notes/prompt-caching-and-cost-optimization.md) — Prefix stability, cache hygiene, and pairing fast vs. flagship models.
- [Multi-Agent Orchestration Patterns](./notes/multi-agent-orchestration-patterns.md) — Routing, parallelization, orchestrator-workers, and handoff contracts.
- [Evaluating & Testing AI Apps](./notes/evaluating-and-testing-ai-apps.md) — Golden test sets, code checks vs. LLM-as-judge, and regression testing.
- [Security, Prompt Injection & Data ACLs](./notes/security-prompt-injection-and-acls.md) — Untrusted text isolation, pre-retrieval ACLs, and reversible PII redaction.
- [Bounded Autonomy & Checkpoints](./notes/bounded-autonomy-and-checkpoints.md) — Step/token budgets, loop detection, idempotency keys, and resumable state.
- [Multimodal & Document Pipelines](./notes/multimodal-and-document-pipelines.md) — Receipt photos, scanned PDFs, voice transcripts, and deterministic verification.
- [Deterministic Preprocessing & Filtering](./notes/deterministic-preprocessing-and-filtering.md) — Stripping noise, normalizing inputs, text diffs, and hard rules in plain code.
- [Production Rollout & Shadow Evals](./notes/production-rollout-shadow-evals.md) — Dry-run shadow replays, regression gates, and canary metrics.
- [Foundations Study Cheat Sheet](./notes/claude-architect-exam-cheat-sheet.md) — Quick concept-to-scenario study map across all 50 scenarios.

---

## Recommended Learning Path

1. **Start with the fundamentals:** Read [Workflows vs. Autonomous Agents](./notes/workflows-vs-autonomous-agents.md), [Context Management Basics](./notes/context-management-basics.md), and [Deterministic Preprocessing & Filtering](./notes/deterministic-preprocessing-and-filtering.md).
2. **Walk through beginner scenarios:** Explore [Personal Study Assistant](./scenarios/01-personal-study-assistant.md), [Research Paper Summarizer](./scenarios/02-research-paper-summarizer.md), [Pantry & Dietary Meal Planner](./scenarios/07-pantry-meal-planner.md), and [Inbox Priority & Draft Responder](./scenarios/11-inbox-priority-reply-drafter.md).
3. **Learn safe tool use & orchestration:** Study [Smart Task & Day Planner](./scenarios/03-smart-task-and-day-planner.md), [Weekend Trip & Itinerary Builder](./scenarios/08-weekend-trip-itinerary-builder.md), [On-Call Incident Runbook Copilot](./scenarios/29-incident-runbook-responder.md), and [Error Handling & Guardrails](./notes/error-handling-and-guardrails.md).
4. **Master security, cost & production exam patterns:** Review [Read-Only Spreadsheet & Sales Q&A](./scenarios/09-readonly-data-qa-analyst.md), [High-Volume Handbook & Policy Q&A](./scenarios/10-high-volume-policy-qa.md), [Untrusted Web & Email Content Sanitizer](./scenarios/43-prompt-injection-email-sanitizer.md), [Multi-Tenant Workspace Search with ACLs](./scenarios/45-multi-tenant-rag-permission-filter.md), and [Prompt & Model Upgrade Shadow Evaluator](./scenarios/48-shadow-deployment-eval-comparator.md).
5. **Design your own idea:** Copy the [Agentic Workflow Canvas](./templates/agentic-workflow-canvas.md) and [Context Budget & Memory Worksheet](./templates/context-budget-worksheet.md) to map out an AI app before coding.

---

## About the Author

Maintained by **Gaurav ([@gauravstechhub](https://github.com/gauravstechhub))**, Claude Certified Architect – Foundations certified, exploring AI agents, educational resources, and practical app design.

Contributions, scenario suggestions, and beginner questions are always welcome via Issues or Pull Requests!
