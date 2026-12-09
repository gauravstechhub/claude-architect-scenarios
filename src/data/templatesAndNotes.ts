import systemPromptMd from '../../templates/system-prompt-blueprint.md?raw';
import workflowCanvasMd from '../../templates/agentic-workflow-canvas.md?raw';
import toolSpecMd from '../../templates/tool-definition-spec.md?raw';
import evalRubricMd from '../../templates/evaluation-rubric-template.md?raw';
import contextBudgetMd from '../../templates/context-budget-worksheet.md?raw';
import approvalGateMd from '../../templates/human-approval-gate-spec.md?raw';
import structuredOutputMd from '../../templates/structured-output-schema-guide.md?raw';
import promptInjectionMd from '../../templates/prompt-injection-defense-checklist.md?raw';
import multiAgentHandoffMd from '../../templates/multi-agent-handoff-contract.md?raw';
import batchRoutingSpecMd from '../../templates/batch-processing-and-routing-spec.md?raw';
import piiRedactionAclMd from '../../templates/pii-redaction-and-acl-policy.md?raw';
import agentLoopBudgetMd from '../../templates/agent-loop-budget-guardrail-spec.md?raw';
import studyAssistantPromptMd from '../../templates/study-assistant-prompt.md?raw';

import contextNoteMd from '../../notes/context-management-basics.md?raw';
import toolNoteMd from '../../notes/tool-design-principles.md?raw';
import errorNoteMd from '../../notes/error-handling-and-guardrails.md?raw';
import workflowsVsAgentsMd from '../../notes/workflows-vs-autonomous-agents.md?raw';
import examCheatSheetMd from '../../notes/claude-architect-exam-cheat-sheet.md?raw';
import promptCachingNoteMd from '../../notes/prompt-caching-and-cost-optimization.md?raw';
import multiAgentNoteMd from '../../notes/multi-agent-orchestration-patterns.md?raw';
import evalTestingNoteMd from '../../notes/evaluating-and-testing-ai-apps.md?raw';
import securityAclNoteMd from '../../notes/security-prompt-injection-and-acls.md?raw';
import boundedAutonomyNoteMd from '../../notes/bounded-autonomy-and-checkpoints.md?raw';
import multimodalPipelinesNoteMd from '../../notes/multimodal-and-document-pipelines.md?raw';
import deterministicPreprocessingNoteMd from '../../notes/deterministic-preprocessing-and-filtering.md?raw';
import productionRolloutNoteMd from '../../notes/production-rollout-shadow-evals.md?raw';

import type { RepoFile } from '../types';

export const TEMPLATE_FILES: RepoFile[] = [
  {
    id: 'template-01',
    path: 'templates/system-prompt-blueprint.md',
    folder: 'templates',
    title: 'System Prompt Blueprint',
    summary:
      'A modular 6-part plain-English system prompt template covering role, context boundaries, uncertainty handling, and output format.',
    difficulty: 'Beginner',
    readMinutes: 5,
    topics: ['System Prompts', 'Prompt Structure', 'Uncertainty Policy'],
    content: systemPromptMd,
  },
  {
    id: 'template-02',
    path: 'templates/agentic-workflow-canvas.md',
    folder: 'templates',
    title: 'Agentic Workflow Canvas',
    summary:
      'A one-page plain-English design sheet to map triggers, steps, tools, guardrails, and failure paths before writing a single line of code.',
    difficulty: 'Beginner',
    readMinutes: 6,
    topics: ['Architecture Design', 'Workflow Planning', 'Failure Modes'],
    content: workflowCanvasMd,
  },
  {
    id: 'template-03',
    path: 'templates/tool-definition-spec.md',
    folder: 'templates',
    title: 'Tool Definition Spec',
    summary:
      'A beginner-friendly specification sheet for designing crisp, unambiguous tools that AI agents call reliably without confusion.',
    difficulty: 'Intermediate',
    readMinutes: 5,
    topics: ['Tool Design', 'Safety Tiers', 'Error Messages'],
    content: toolSpecMd,
  },
  {
    id: 'template-04',
    path: 'templates/evaluation-rubric-template.md',
    folder: 'templates',
    title: 'AI Quality & Eval Rubric',
    summary:
      'A practical starter table for testing any AI scenario against golden examples, edge cases, and safety checks before sharing it.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Evaluation', 'Golden Test Sets', 'Safety Testing'],
    content: evalRubricMd,
  },
  {
    id: 'template-05',
    path: 'templates/context-budget-worksheet.md',
    folder: 'templates',
    title: 'Context Budget & Memory Worksheet',
    summary:
      'A copy-and-fill worksheet for allocating token caps across cached prefixes, retrieval slots, structured state, and compaction triggers.',
    difficulty: 'Beginner',
    readMinutes: 5,
    topics: ['Context Budget', 'Prompt Caching', 'Memory Compaction'],
    content: contextBudgetMd,
  },
  {
    id: 'template-06',
    path: 'templates/human-approval-gate-spec.md',
    folder: 'templates',
    title: 'Human Approval Gate Spec',
    summary:
      'A practical safety spec for gating write tools with action tiers, plain-English preview cards, fail-safe timeouts, and audit logs.',
    difficulty: 'Intermediate',
    readMinutes: 6,
    topics: ['Human-in-the-Loop', 'Action Tiering', 'Audit Logging'],
    content: approvalGateMd,
  },
  {
    id: 'template-07',
    path: 'templates/structured-output-schema-guide.md',
    folder: 'templates',
    title: 'Structured Output Contract',
    summary:
      'A blueprint for designing strict JSON contracts between AI steps and code using enums, integer cents, ISO-8601 dates, and post-parse checks.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Structured Outputs', 'Schema Validation', 'Deterministic Checks'],
    content: structuredOutputMd,
  },
  {
    id: 'template-08',
    path: 'templates/prompt-injection-defense-checklist.md',
    folder: 'templates',
    title: 'Prompt Injection Defense Checklist',
    summary:
      'A security checklist for isolating untrusted emails, web pages, and PDFs using data/instruction separation, tag escaping, and code-enforced tool allowlists.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Prompt Injection', 'Least Privilege', 'Trust Boundaries'],
    content: promptInjectionMd,
  },
  {
    id: 'template-09',
    path: 'templates/multi-agent-handoff-contract.md',
    folder: 'templates',
    title: 'Multi-Agent Handoff Contract',
    summary:
      'A copy-and-fill JSON and Markdown handoff blueprint between Orchestrators and Worker subagents covering scoped context slices, tool limits, and blocker status.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Multi-Agent', 'Handoff Contracts', 'Context Isolation'],
    content: multiAgentHandoffMd,
  },
  {
    id: 'template-10',
    path: 'templates/batch-processing-and-routing-spec.md',
    folder: 'templates',
    title: 'Batch Processing & Routing Spec',
    summary:
      'A blueprint for high-volume batch classification combining deterministic pre-filters, fast/flagship model tiering, prompt caching, and confidence-gated human queues.',
    difficulty: 'Intermediate',
    readMinutes: 6,
    topics: ['Batch Processing', 'Model Tiering', 'Confidence Routing'],
    content: batchRoutingSpecMd,
  },
  {
    id: 'template-11',
    path: 'templates/pii-redaction-and-acl-policy.md',
    folder: 'templates',
    title: 'PII Redaction & ACL Policy',
    summary:
      'A copy-and-fill privacy and permission matrix covering pre-model PII placeholder masking, pre-retrieval tenant ACL filters, and log/cache retention rules.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['PII Redaction', 'Tenant Isolation', 'Access Control'],
    content: piiRedactionAclMd,
  },
  {
    id: 'template-12',
    path: 'templates/agent-loop-budget-guardrail-spec.md',
    folder: 'templates',
    title: 'Agent Loop Budget & Guardrail Spec',
    summary:
      'A safety spec for bounding autonomous loops with max turns, tool-call caps, repeat-call detection, token ceilings, and checkpoint/partial-output fallbacks.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Loop Guardrails', 'Token Budgets', 'Graceful Degradation'],
    content: agentLoopBudgetMd,
  },
  {
    id: 'template-13',
    path: 'templates/study-assistant-prompt.md',
    folder: 'templates',
    title: 'Personal Study Prompt Starter',
    summary:
      'A quick copy-and-paste Socratic study prompt starter with single-question pacing, gentle hints, and short-response rules.',
    difficulty: 'Beginner',
    readMinutes: 2,
    topics: ['Socratic Tutoring', 'Starter Prompt', 'Beginner'],
    content: studyAssistantPromptMd,
  },
];

export const NOTE_FILES: RepoFile[] = [
  {
    id: 'note-01',
    path: 'notes/context-management-basics.md',
    folder: 'notes',
    title: 'Context Management Basics',
    summary:
      'Plain-English guide to treating the context window as a finite working desk—keeping signal high, trimming noise, and summarizing state.',
    difficulty: 'Beginner',
    readMinutes: 3,
    topics: ['Context Window', 'Signal-to-Noise', 'Memory Hygiene'],
    content: contextNoteMd,
  },
  {
    id: 'note-02',
    path: 'notes/tool-design-principles.md',
    folder: 'notes',
    title: 'Tool Design Principles',
    summary:
      'How to craft clear, focused tools with unambiguous schemas, minimal permission scope, and error messages that help agents recover.',
    difficulty: 'Intermediate',
    readMinutes: 3,
    topics: ['Tool Schemas', 'Least Privilege', 'Actionable Errors'],
    content: toolNoteMd,
  },
  {
    id: 'note-03',
    path: 'notes/error-handling-and-guardrails.md',
    folder: 'notes',
    title: 'Error Handling & Guardrails',
    summary:
      'Practical reliability patterns: bounded retries, deterministic validation, circuit breakers, and graceful human escalation.',
    difficulty: 'Intermediate',
    readMinutes: 3,
    topics: ['Guardrails', 'Retries & Fallbacks', 'Deterministic Checks'],
    content: errorNoteMd,
  },
  {
    id: 'note-04',
    path: 'notes/workflows-vs-autonomous-agents.md',
    folder: 'notes',
    title: 'Workflows vs. Autonomous Agents',
    summary:
      'A plain-English decision guide explaining when to use predictable fixed workflows versus open-ended autonomous agent loops.',
    difficulty: 'Foundations Exam',
    readMinutes: 3,
    topics: ['Workflows vs. Agents', 'Pattern Selection', 'Cost & Predictability'],
    content: workflowsVsAgentsMd,
  },
  {
    id: 'note-05',
    path: 'notes/claude-architect-exam-cheat-sheet.md',
    folder: 'notes',
    title: 'Foundations Study Cheat Sheet',
    summary:
      'A quick-reference study map connecting every real-world scenario in this repository to core Claude Architect Foundations concepts.',
    difficulty: 'Foundations Exam',
    readMinutes: 5,
    topics: ['Certification Prep', 'Concept Map', 'Quick Review'],
    content: examCheatSheetMd,
  },
  {
    id: 'note-06',
    path: 'notes/prompt-caching-and-cost-optimization.md',
    folder: 'notes',
    title: 'Prompt Caching & Model Tiering',
    summary:
      'How to freeze static instructions at the top of a prompt for prefix caching, avoid cache-breaking timestamps, and pair fast models with flagship models.',
    difficulty: 'Intermediate',
    readMinutes: 5,
    topics: ['Prompt Caching', 'Model Tiering', 'Cost Optimization'],
    content: promptCachingNoteMd,
  },
  {
    id: 'note-07',
    path: 'notes/multi-agent-orchestration-patterns.md',
    folder: 'notes',
    title: 'Multi-Agent Orchestration Patterns',
    summary:
      'Plain-English comparison of Routing, Parallelization, Orchestrator-Workers, and Evaluator-Optimizer—plus handoff contracts, isolated contexts, and loop limits.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Multi-Agent', 'Orchestration', 'Handoff Contracts'],
    content: multiAgentNoteMd,
  },
  {
    id: 'note-08',
    path: 'notes/evaluating-and-testing-ai-apps.md',
    folder: 'notes',
    title: 'Evaluating & Testing AI Apps',
    summary:
      'How to build confidence before shipping using golden test sets, deterministic code checks vs. LLM-as-judge rubrics, regression suites, and failure tracking.',
    difficulty: 'Foundations Exam',
    readMinutes: 5,
    topics: ['Golden Test Sets', 'LLM-as-Judge', 'Regression Testing'],
    content: evalTestingNoteMd,
  },
  {
    id: 'note-09',
    path: 'notes/security-prompt-injection-and-acls.md',
    folder: 'notes',
    title: 'Security, Prompt Injection & Data ACLs',
    summary:
      'Plain-English guide to isolating untrusted text, enforcing pre-retrieval tenant ACLs in code, and protecting secrets with pre-model PII redaction and re-hydration.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Prompt Injection', 'Tenant ACLs', 'PII Redaction'],
    content: securityAclNoteMd,
  },
  {
    id: 'note-10',
    path: 'notes/bounded-autonomy-and-checkpoints.md',
    folder: 'notes',
    title: 'Bounded Autonomy & Checkpoints',
    summary:
      'How to enforce step, token, and time budgets in orchestration code, catch identical-call loops, protect writes with idempotency keys, and save resumable checkpoints.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Loop Budgets', 'Idempotency Keys', 'Checkpoints'],
    content: boundedAutonomyNoteMd,
  },
  {
    id: 'note-11',
    path: 'notes/multimodal-and-document-pipelines.md',
    folder: 'notes',
    title: 'Multimodal & Document Pipelines',
    summary:
      'Practical patterns for receipt photos, scanned PDFs, and voice transcripts—pairing structured vision extraction with deterministic math, diff checks, and human review routing.',
    difficulty: 'Intermediate',
    readMinutes: 5,
    topics: ['Multimodal Vision', 'Document Parsing', 'Math & Diff Checks'],
    content: multimodalPipelinesNoteMd,
  },
  {
    id: 'note-12',
    path: 'notes/deterministic-preprocessing-and-filtering.md',
    folder: 'notes',
    title: 'Deterministic Preprocessing & Filtering',
    summary:
      'Why stripping CI/log noise, normalizing inputs, computing text diffs, and enforcing hard eligibility or allergy filters in plain code makes AI apps faster, cheaper, and safer.',
    difficulty: 'Beginner',
    readMinutes: 5,
    topics: ['Preprocessing', 'Noise Stripping', 'Hard Filters'],
    content: deterministicPreprocessingNoteMd,
  },
  {
    id: 'note-13',
    path: 'notes/production-rollout-shadow-evals.md',
    folder: 'notes',
    title: 'Production Rollout & Shadow Evals',
    summary:
      'How to upgrade prompts and models safely using asynchronous dry-run shadow replays, regression gates, confidence routing, and feature-flagged canary metrics.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['Shadow Evals', 'Regression Gates', 'Canary Rollout'],
    content: productionRolloutNoteMd,
  },
];
