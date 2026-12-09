import systemPromptMd from '../../templates/system-prompt-blueprint.md?raw';
import workflowCanvasMd from '../../templates/agentic-workflow-canvas.md?raw';
import toolSpecMd from '../../templates/tool-definition-spec.md?raw';
import evalRubricMd from '../../templates/evaluation-rubric-template.md?raw';
import contextBudgetMd from '../../templates/context-budget-worksheet.md?raw';
import approvalGateMd from '../../templates/human-approval-gate-spec.md?raw';
import structuredOutputMd from '../../templates/structured-output-schema-guide.md?raw';

import contextNoteMd from '../../notes/context-management-basics.md?raw';
import toolNoteMd from '../../notes/tool-design-principles.md?raw';
import errorNoteMd from '../../notes/error-handling-and-guardrails.md?raw';
import workflowsVsAgentsMd from '../../notes/workflows-vs-autonomous-agents.md?raw';
import examCheatSheetMd from '../../notes/claude-architect-exam-cheat-sheet.md?raw';
import promptCachingNoteMd from '../../notes/prompt-caching-and-cost-optimization.md?raw';
import multiAgentNoteMd from '../../notes/multi-agent-orchestration-patterns.md?raw';
import evalTestingNoteMd from '../../notes/evaluating-and-testing-ai-apps.md?raw';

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
    readMinutes: 5,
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
    readMinutes: 6,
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
    readMinutes: 6,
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
    readMinutes: 6,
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
];
