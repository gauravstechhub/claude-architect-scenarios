import systemPromptMd from '../../templates/system-prompt-blueprint.md?raw';
import workflowCanvasMd from '../../templates/agentic-workflow-canvas.md?raw';
import toolSpecMd from '../../templates/tool-definition-spec.md?raw';
import evalRubricMd from '../../templates/evaluation-rubric-template.md?raw';

import contextNoteMd from '../../notes/context-management-basics.md?raw';
import toolNoteMd from '../../notes/tool-design-principles.md?raw';
import errorNoteMd from '../../notes/error-handling-and-guardrails.md?raw';
import workflowsVsAgentsMd from '../../notes/workflows-vs-autonomous-agents.md?raw';
import examCheatSheetMd from '../../notes/claude-architect-exam-cheat-sheet.md?raw';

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
];
