import scenario27Md from '../../scenarios/27-pr-review-checklist-assistant.md?raw';
import scenario28Md from '../../scenarios/28-ci-failure-log-diagnoser.md?raw';
import scenario29Md from '../../scenarios/29-incident-runbook-responder.md?raw';
import scenario30Md from '../../scenarios/30-legacy-api-migration-mapper.md?raw';
import scenario31Md from '../../scenarios/31-unit-test-edge-case-generator.md?raw';
import scenario32Md from '../../scenarios/32-dependency-cve-impact-assessor.md?raw';
import scenario33Md from '../../scenarios/33-docs-drift-detector.md?raw';
import scenario34Md from '../../scenarios/34-bug-report-repro-triager.md?raw';

import type { RepoFile } from '../types';

export const SCENARIOS_PART_4: RepoFile[] = [
  {
    id: 'scenario-27',
    path: 'scenarios/27-pr-review-checklist-assistant.md',
    folder: 'scenarios',
    title: '27. Pull Request Risk & Checklist Reviewer',
    summary:
      'Splits large pull requests by module in code, runs focused security, test, and API reviewers in parallel, and suppresses low-signal nitpicks.',
    difficulty: 'Intermediate',
    readMinutes: 6,
    topics: ['Diff Scoping', 'Parallel Reviewers', 'Signal Filtering'],
    scenario: {
      pattern: 'Diff Scoping + Parallel Focused Reviewers',
      contextBudgetMax: 10000,
      whyThisPattern:
        'Splitting diffs by module and running isolated specialist reviewers keeps each prompt tiny and sharp, preventing lockfiles and style chatter from drowning out real security or API bugs.',
      avoidPitfall:
        'Dumping a 4,000-line multi-module pull request into one giant review prompt causes missed permission bugs and floods authors with noisy formatting nitpicks.',
      steps: [
        {
          id: 'pr-1',
          label: 'PR Diff Intake',
          shortRole: 'Receives raw git diff & PR metadata',
          kind: 'input',
          plainEnglish:
            'A pull request opens or updates, providing the PR title, description, changed file paths, and raw unified diff.',
          contextIn: 'PR metadata + raw unified diff stream',
          contextOut: 'Normalized diff payload indexed by file path',
          contextTokens: 650,
          architectConcept: 'Structured Event Intake',
          guardrailNote:
            'Binary files and PR diffs over 15,000 lines are flagged early before any tokens are spent on model calls.',
        },
        {
          id: 'pr-2',
          label: 'Deterministic Diff Scoper',
          shortRole: 'Drops noise & splits diff by module',
          kind: 'context',
          plainEnglish:
            'Application code strips lockfiles, snapshots, and build artifacts, then groups the remaining code hunks into focused bundles (auth/billing, tests, public API).',
          contextIn: 'Normalized diff payload across all changed files',
          contextOut: '3 clean, module-scoped diff slices (noise removed)',
          contextTokens: 3200,
          architectConcept: 'Deterministic Context Pruning',
          guardrailNote:
            'Exclusion list runs in deterministic code so generated assets never waste context budget.',
        },
        {
          id: 'pr-3',
          label: 'Parallel Specialist Reviewers',
          shortRole: 'Runs security, test & API checks in isolation',
          kind: 'model',
          plainEnglish:
            'Three lightweight reviewer prompts run concurrently—Security checks tenant auth, Test checks missing edge coverage, and API checks breaking contract changes.',
          contextIn: '1 module-scoped diff slice + 15-line specialist checklist per worker',
          contextOut: '3 JSON arrays of candidate findings with file and line numbers',
          contextTokens: 5800,
          architectConcept: 'Parallel Sub-Agent Specialization',
          guardrailNote:
            'Each specialist is forbidden from commenting on style, naming, or formatting already handled by linters.',
        },
        {
          id: 'pr-4',
          label: 'Nitpick & Evidence Gate',
          shortRole: 'Verifies line numbers & drops low-value chatter',
          kind: 'gate',
          plainEnglish:
            'Deterministic checks confirm every cited file and line number exists in the diff, deduplicate overlapping notes, and suppress minor nitpicks.',
          contextIn: 'Combined specialist findings + parsed diff line map',
          contextOut: 'Verified high-signal findings capped at 8 comments',
          contextTokens: 6900,
          architectConcept: 'Evidence Verification & Signal Capping',
          guardrailNote:
            'Any finding whose cited line number does not appear in the PR hunk is automatically dropped.',
        },
        {
          id: 'pr-5',
          label: 'Prioritized Review Checklist',
          shortRole: 'Posts ranked risk summary & inline blockers',
          kind: 'output',
          plainEnglish:
            'The author receives a crisp checklist ordered from Blocker to Warning, showing exact file locations and suggested fixes without noisy clutter.',
          contextIn: 'Verified high-signal findings list',
          contextOut: 'Structured PR review summary + up to 8 inline comments',
          contextTokens: 7450,
          architectConcept: 'High-Signal Developer UX',
          guardrailNote:
            'Tracks suppressed nitpick counts in logs so teams can tune thresholds without spamming PR threads.',
        },
      ],
      failureSimulation: {
        title: 'Massive refactor PR includes 12,000 lines of generated lockfiles and snapshots',
        triggerStepIndex: 1,
        whatGoesWrong:
          'A dependency bump + UI snapshot update produces a 12,000-line diff that would blow past the context budget if sent directly to reviewers.',
        fallbackBehavior:
          'Step 2 (Deterministic Diff Scoper) removes `package-lock.json` and `*.snap` files in code, reducing the payload to 140 lines of actual TypeScript source changes; if source lines still exceed budget, it emits a module-level split recommendation instead of truncating blindly.',
        recoveredOutput:
          'Review completed on 4 source files (140 lines); 11,860 generated snapshot/lockfile lines safely excluded before model invocation.',
      },
    },
    content: scenario27Md,
  },
  {
    id: 'scenario-28',
    path: 'scenarios/28-ci-failure-log-diagnoser.md',
    folder: 'scenarios',
    title: '28. CI Build Failure Log Triage',
    summary:
      'Strips thousands of boilerplate build lines with code first, feeds only the failing stack trace and commit diff to the model, and ranks verified fixes.',
    difficulty: 'Intermediate',
    readMinutes: 6,
    topics: ['Log Pruning', 'Root-Cause Ranking', 'CI/CD Triage'],
    scenario: {
      pattern: 'Deterministic Log Trimmer + Root-Cause Ranker',
      contextBudgetMax: 7500,
      whyThisPattern:
        'Removing ANSI escapes and passing install logs in deterministic code cuts 98% of token waste and eliminates harmless warnings that distract the model from the real stack trace.',
      avoidPitfall:
        'Sending raw 10,000-line CI logs to an LLM hits context limits, inflates costs, and causes the model to hallucinate fixes around early dependency warnings.',
      steps: [
        {
          id: 'ci-1',
          label: 'Failed Build Event',
          shortRole: 'Captures failing job metadata & log stream',
          kind: 'input',
          plainEnglish:
            'When a CI job exits non-zero, the webhook captures the failing command name, exit code, raw log output, and triggering commit SHA.',
          contextIn: 'CI webhook payload + raw build log + commit SHA',
          contextOut: 'Build failure bundle ready for pruning',
          contextTokens: 480,
          architectConcept: 'Event-Driven Diagnostics',
          guardrailNote:
            'Exit codes and failing step names are preserved explicitly so downstream rules can spot infrastructure crashes.',
        },
        {
          id: 'ci-2',
          label: 'Deterministic Log Trimmer',
          shortRole: 'Strips ANSI noise & slices error window',
          kind: 'tool',
          plainEnglish:
            'Regex and log parsers strip color codes, drop passing steps, keep the last 120 error lines, and fetch only the changed files from the triggering commit.',
          contextIn: '12,000-line raw log + git commit diff',
          contextOut: '120-line clean error trace + 180-line commit diff',
          contextTokens: 2150,
          architectConcept: 'Pre-Model Deterministic Reduction',
          guardrailNote:
            'Hard cap of 150 log lines and 200 diff lines guarantees predictable latency and token spend.',
        },
        {
          id: 'ci-3',
          label: 'Root-Cause Ranker',
          shortRole: 'Correlates stack trace with changed code',
          kind: 'model',
          plainEnglish:
            'The model compares the error trace against the commit diff and ranks the top two most plausible causes—distinguishing a code regression from a transient runner flake.',
          contextIn: 'Clean error trace + exit code + triggering commit diff',
          contextOut: 'Ranked root-cause JSON with confidence & suggested command',
          contextTokens: 3900,
          architectConcept: 'Causal Hypothesis Ranking',
          guardrailNote:
            'Model must cite exact symbols or lines from the supplied diff rather than speculating about unseen files.',
        },
        {
          id: 'ci-4',
          label: 'Fix Verification Gate',
          shortRole: 'Checks cited paths & detects infra flakes',
          kind: 'gate',
          plainEnglish:
            'Code rules verify that cited file paths and suggested test commands exist in the repo, and override code blame if exit code 137 or network timeouts indicate an infra flake.',
          contextIn: 'Ranked root-cause JSON + repo file index',
          contextOut: 'Validated diagnosis (code regression vs. infra_flake)',
          contextTokens: 4450,
          architectConcept: 'Deterministic Grounding Gate',
          guardrailNote:
            'Blocks nonexistent npm/pytest commands from reaching developers.',
        },
        {
          id: 'ci-5',
          label: 'Actionable Triage Brief',
          shortRole: 'Posts concise diagnosis & next command',
          kind: 'output',
          plainEnglish:
            'Posts a compact triage card on the PR or Slack thread showing the top suspect file, plain-English explanation, and exact local command to reproduce.',
          contextIn: 'Validated diagnosis payload',
          contextOut: 'Developer-ready failure card with repro command',
          contextTokens: 4850,
          architectConcept: 'Human-Actionable Output',
          guardrailNote:
            'Never auto-commits fixes to the branch; the developer verifies and applies changes locally.',
        },
      ],
      failureSimulation: {
        title: 'Build fails due to runner Out-Of-Memory (Exit 137) instead of code bug',
        triggerStepIndex: 3,
        whatGoesWrong:
          'The commit modified a harmless CSS file, but the CI container ran out of memory during bundling and crashed with Exit Code 137 (`Killed`).',
        fallbackBehavior:
          'Step 4 (Fix Verification Gate) matches Exit 137 and `SIGKILL` patterns deterministically, overriding any code-blame hypothesis and labeling the failure as `infra_flake`.',
        recoveredOutput:
          'Failure classified as `infra_flake` (Exit 137 OOM during Vite build). Recommended action: Re-run CI job on high-memory runner; no code regression detected.',
      },
    },
    content: scenario28Md,
  },
  {
    id: 'scenario-29',
    path: 'scenarios/29-incident-runbook-responder.md',
    folder: 'scenarios',
    title: '29. On-Call Incident Runbook Copilot',
    summary:
      'Queries metrics and logs via strictly read-only tools during alerts, surfaces matching runbook steps, and forces explicit human confirmation before any remediation.',
    difficulty: 'Foundations Exam',
    readMinutes: 7,
    topics: ['Read-Only Tools', 'Human-in-the-Loop', 'Runbook Grounding'],
    scenario: {
      pattern: 'Read-Only Telemetry + Human-Gated Remediation',
      contextBudgetMax: 9000,
      whyThisPattern:
        'Separating fast read-only evidence gathering from human-approved remediation eliminates 2 a.m. dashboard hunting without risking autonomous restarts or destructive rollbacks.',
      avoidPitfall:
        'Granting an incident bot unrestricted production write permissions lets a single misdiagnosed spike trigger cascading restarts or accidental database changes.',
      steps: [
        {
          id: 'inc-1',
          label: 'Pager Alert Payload',
          shortRole: 'Captures alert name, service & timestamp',
          kind: 'input',
          plainEnglish:
            'An alert webhook fires (e.g., "checkout-api 5xx > 5%"), supplying the service name, environment, severity, and alert window.',
          contextIn: 'Alert webhook JSON (service, metric, threshold)',
          contextOut: 'Structured incident investigation seed',
          contextTokens: 420,
          architectConcept: 'Scoped Incident Initialization',
          guardrailNote:
            'Only alerts for registered production services with linked runbooks enter automated triage.',
        },
        {
          id: 'inc-2',
          label: 'Read-Only Telemetry Fetcher',
          shortRole: 'Gathers metrics, top errors & deploy SHA',
          kind: 'tool',
          plainEnglish:
            'Using strictly read-only API tokens, deterministic tool calls pull the last 15 minutes of error rates, top log signatures, and recent deployment IDs.',
          contextIn: 'Service name + 15-minute alert window',
          contextOut: 'Compact telemetry snapshot (error rates, top 5 log errors, deploy SHA)',
          contextTokens: 2800,
          architectConcept: 'Least-Privilege Read-Only Tools',
          guardrailNote:
            'Capped at 4 read-only queries and a 15-second total timeout; write credentials do not exist in this tool layer.',
        },
        {
          id: 'inc-3',
          label: 'Runbook Matcher & Hypothesis',
          shortRole: 'Matches symptoms to approved team runbooks',
          kind: 'model',
          plainEnglish:
            'The AI compares the telemetry snapshot against retrieved runbooks, identifies the best-matching procedure (e.g., RB-14), and drafts a root-cause summary plus candidate command.',
          contextIn: 'Telemetry snapshot + top 3 retrieved runbook excerpts',
          contextOut: 'Structured diagnosis + cited runbook ID + proposed command',
          contextTokens: 5400,
          architectConcept: 'Runbook-Grounded Reasoning',
          guardrailNote:
            'Every proposed remediation must cite a runbook section or carry an explicit `Ad-Hoc Suggestion` warning badge.',
        },
        {
          id: 'inc-4',
          label: 'Human Remediation Gate',
          shortRole: 'Blocks state changes until engineer confirms',
          kind: 'gate',
          plainEnglish:
            'Before any rollback or restart can run, the system displays the exact shell command and expected blast radius, pausing until the on-call engineer explicitly approves.',
          contextIn: 'Proposed remediation command + blast-radius estimate',
          contextOut: 'Signed human approval token OR escalation/edit status',
          contextTokens: 6100,
          architectConcept: 'Mandatory Human-in-the-Loop Gate',
          guardrailNote:
            'Write tools physically reject execution requests that lack a valid human approval token.',
        },
        {
          id: 'inc-5',
          label: 'Guided Incident Summary',
          shortRole: 'Executes approved step & logs audit trail',
          kind: 'output',
          plainEnglish:
            'Once confirmed, the scoped rollback runs (or hands off cleanly if declined) and posts a timeline entry with evidence, approver ID, and outcome.',
          contextIn: 'Execution result + diagnostic evidence',
          contextOut: 'Auditable incident channel update + next verification check',
          contextTokens: 6600,
          architectConcept: 'Auditability & Blast-Radius Control',
          guardrailNote:
            'Destructive database or delete commands are excluded from the tool registry entirely.',
        },
      ],
      failureSimulation: {
        title: 'Metrics API times out during a major cloud outage',
        triggerStepIndex: 1,
        whatGoesWrong:
          'During a regional observability outage, the read-only metrics query times out after 15 seconds and returns partial log data.',
        fallbackBehavior:
          'Step 2 catches the timeout and records `metrics_status: unavailable` instead of fabricating healthy numbers. Step 3 surfaces the partial logs with a clear uncertainty warning and disables automated command proposals.',
        recoveredOutput:
          'Partial Incident Brief: "Metrics API unavailable (timeout). Recent deploy SHA #412 retrieved; manual dashboard check required before any rollback."',
      },
    },
    content: scenario29Md,
  },
  {
    id: 'scenario-30',
    path: 'scenarios/30-legacy-api-migration-mapper.md',
    folder: 'scenarios',
    title: '30. API Version Migration & Breaking-Change Mapper',
    summary:
      'Compares OpenAPI specs deterministically, fans out per-endpoint workers to write migration snippets, and runs compiler type checks on every example.',
    difficulty: 'Intermediate',
    readMinutes: 7,
    topics: ['OpenAPI Diffing', 'Fan-Out Workers', 'Compiler Verification'],
    scenario: {
      pattern: 'Schema Diff + Per-Endpoint Worker',
      contextBudgetMax: 9500,
      whyThisPattern:
        'Computing spec diffs in deterministic code prevents missed endpoints, while isolated per-endpoint workers paired with a real type-checker ensure every migration snippet actually compiles.',
      avoidPitfall:
        'Pasting two entire OpenAPI specs into one prompt causes context saturation, skipped endpoints, and invented v2 field names that fail in production.',
      steps: [
        {
          id: 'api-1',
          label: 'OpenAPI v1 & v2 Specs',
          shortRole: 'Loads old/new API specs & client usage index',
          kind: 'input',
          plainEnglish:
            'The workflow receives the `v1` and `v2` OpenAPI specification files alongside a list of client wrapper files in the codebase.',
          contextIn: 'v1 OpenAPI JSON + v2 OpenAPI JSON + repo file paths',
          contextOut: 'Validated spec inputs ready for deterministic diffing',
          contextTokens: 520,
          architectConcept: 'Contract-First Input',
          guardrailNote:
            'Specs are validated against OpenAPI schema rules before diffing so malformed YAML fails loudly.',
        },
        {
          id: 'api-2',
          label: 'Deterministic Schema Differ',
          shortRole: 'Extracts exact breaking changes per endpoint',
          kind: 'tool',
          plainEnglish:
            'A deterministic spec-diff script compares every route, parameter, and response type between `v1` and `v2`, emitting a complete manifest of breaking changes.',
          contextIn: 'Full v1 and v2 OpenAPI files',
          contextOut: 'Exact breaking-change manifest grouped by endpoint',
          contextTokens: 2400,
          architectConcept: 'Deterministic Spec Comparison',
          guardrailNote:
            'Code guarantees 100% endpoint coverage—zero chance of silently skipping an updated route.',
        },
        {
          id: 'api-3',
          label: 'Per-Endpoint Migration Worker',
          shortRole: 'Generates isolated before/after code snippets',
          kind: 'model',
          plainEnglish:
            'For each affected endpoint, an isolated worker reads only that route’s v1/v2 schema and local caller code to draft a clean before/after migration patch.',
          contextIn: '1 endpoint diff item + matching caller file slice',
          contextOut: 'Structured migration JSON (before_snippet, after_snippet, notes)',
          contextTokens: 4800,
          architectConcept: 'Fan-Out Context Isolation',
          guardrailNote:
            'Removed endpoints without a v2 match are flagged `Product Decision Required` instead of guessing replacements.',
        },
        {
          id: 'api-4',
          label: 'Type-Check & Compiler Gate',
          shortRole: 'Compiles every snippet against v2 SDK types',
          kind: 'gate',
          plainEnglish:
            'Every generated `after_snippet` runs through `tsc` / type-checking against generated `v2` types; any failure triggers at most 1 targeted retry with the compiler error.',
          contextIn: 'Generated migration snippets + v2 TypeScript definitions',
          contextOut: 'Compiler-verified patches + flagged manual items',
          contextTokens: 6400,
          architectConcept: 'Compiler-in-the-Loop Validation',
          guardrailNote:
            'Strict max-1 retry cap prevents infinite compile loops on complex custom types.',
        },
        {
          id: 'api-5',
          label: 'Verified Migration Playbook',
          shortRole: 'Outputs checklist with verified patches',
          kind: 'output',
          plainEnglish:
            'Produces an engineer-ready migration guide sorted by breaking severity, showing verified code examples and highlighting endpoints needing manual decisions.',
          contextIn: 'All verified endpoint patches + diff completeness audit',
          contextOut: 'Markdown migration playbook + PR patch bundle',
          contextTokens: 7100,
          architectConcept: 'Complete Audit Output',
          guardrailNote:
            'Code checks that every item in Step 2’s diff manifest appears in the final playbook.',
        },
      ],
      failureSimulation: {
        title: 'Generated snippet uses float dollars instead of v2 integer cents',
        triggerStepIndex: 3,
        whatGoesWrong:
          'For `POST /v2/orders`, the worker initially maps `amount: 12.50` using an outdated float type while `v2` requires an integer cents `amount` value.',
        fallbackBehavior:
          'Step 4 (`tsc` compiler gate) catches the type/schema mismatch error, feeds the exact compiler diagnostic back to that single endpoint worker for 1 retry, and verifies the updated integer-cents snippet compiles cleanly.',
        recoveredOutput:
          'Verified snippet after 1 retry: `api.createOrder({ account_id: "u_1", amount: 1250 })` — `compiler_verified: true`.',
      },
    },
    content: scenario30Md,
  },
  {
    id: 'scenario-31',
    path: 'scenarios/31-unit-test-edge-case-generator.md',
    folder: 'scenarios',
    title: '31. Unit Test & Edge-Case Generator',
    summary:
      'Generates boundary, null, and error-path tests for a function, executes them in a sandbox test runner, and uses actual stderr to fix broken mocks (max 2 loops).',
    difficulty: 'Intermediate',
    readMinutes: 6,
    topics: ['Evaluator-Optimizer', 'Sandbox Execution', 'Edge-Case Testing'],
    scenario: {
      pattern: 'Evaluator-Optimizer + Sandbox Test Runner',
      contextBudgetMax: 8500,
      whyThisPattern:
        'AI-written unit tests often fail due to subtle mock or import mistakes; pairing generation with a real sandbox runner and a 2-loop repair cap turns guesses into verified passing tests.',
      avoidPitfall:
        'Accepting unexecuted AI-generated tests—or letting an agent weaken assertions until broken tests turn green—creates false confidence.',
      steps: [
        {
          id: 'test-1',
          label: 'Target Function & Signature',
          shortRole: 'Selects function to harden with edge tests',
          kind: 'input',
          plainEnglish:
            'A developer selects a function (for example, `calculateDiscountCents`) and its file path to expand edge-case test coverage.',
          contextIn: 'Target file path + function symbol name',
          contextOut: 'Scoped test-generation target',
          contextTokens: 380,
          architectConcept: 'Scoped Task Target',
          guardrailNote:
            'Targets one module or function at a time instead of trying to test an entire repository in one pass.',
        },
        {
          id: 'test-2',
          label: 'Contract & Style Loader',
          shortRole: 'Loads source code, types & 1 example test',
          kind: 'context',
          plainEnglish:
            'Deterministic tools load the target function, its imported type definitions, and one existing passing test file so the model matches project test conventions.',
          contextIn: 'Target symbol + repo test runner config',
          contextOut: 'Function source + types + 1 reference test file',
          contextTokens: 2600,
          architectConcept: 'Few-Shot Convention Grounding',
          guardrailNote:
            'Production source files are mounted read-only inside the upcoming sandbox.',
        },
        {
          id: 'test-3',
          label: 'Edge-Case Test Generator',
          shortRole: 'Drafts null, boundary & error-path test cases',
          kind: 'model',
          plainEnglish:
            'The model analyzes boundaries (zero, negative, max integer), invalid inputs, and thrown errors, writing runnable test cases matching the reference style.',
          contextIn: 'Function source + types + test style example',
          contextOut: 'Candidate test file with labeled edge-case assertions',
          contextTokens: 4950,
          architectConcept: 'Structured Edge-Case Synthesis',
          guardrailNote:
            'Requires explicit categories (`boundary`, `null_input`, `error_path`) so tests are not duplicates of happy-path checks.',
        },
        {
          id: 'test-4',
          label: 'Sandbox Runner & Repair Gate',
          shortRole: 'Runs tests & repairs broken mocks (max 2 loops)',
          kind: 'gate',
          plainEnglish:
            'An isolated sandbox runs the test suite. If a mock or import fails, real stderr goes back to the model for up to 2 repair loops while code checks forbid weakening assertions.',
          contextIn: 'Candidate test file + sandbox stderr (on failure)',
          contextOut: 'Passing test execution result OR unresolved error report',
          contextTokens: 6800,
          architectConcept: 'Bounded Evaluator-Optimizer Loop',
          guardrailNote:
            'Hard cap of 2 repair loops and an AST check ensuring original `expect`/`assert` checks are preserved.',
        },
        {
          id: 'test-5',
          label: 'Verified Test Suite Patch',
          shortRole: 'Outputs green tests & any real bugs found',
          kind: 'output',
          plainEnglish:
            'Delivers the verified test file patch with sandbox pass status—or highlights a newly exposed production bug if a valid assertion failed against real code.',
          contextIn: 'Sandbox exit code + verified test diff',
          contextOut: 'Runnable test patch + coverage summary',
          contextTokens: 7300,
          architectConcept: 'Execution-Verified Output',
          guardrailNote:
            'Never edits production code silently; real failures in production logic are surfaced as bug reports.',
        },
      ],
      failureSimulation: {
        title: 'Generated test mocks an internal helper with the wrong import path',
        triggerStepIndex: 3,
        whatGoesWrong:
          'On the first sandbox run, `vitest` fails with `Cannot find module "../utils/clock"` because the model guessed a relative path.',
        fallbackBehavior:
          'Step 4 feeds the exact `Cannot find module` stderr and directory listing back into Loop 1 of the optimizer; the model fixes the import path without altering any assertions, and Loop 1 passes with exit code 0.',
        recoveredOutput:
          'Tests passed in sandbox (3/3 edge cases green) after 1 mock/import repair loop; zero assertions weakened.',
      },
    },
    content: scenario31Md,
  },
  {
    id: 'scenario-32',
    path: 'scenarios/32-dependency-cve-impact-assessor.md',
    folder: 'scenarios',
    title: '32. Security Advisory & CVE Reachability Triage',
    summary:
      'Filters CVEs against the actual lockfile in code first, then verifies whether vulnerable functions are actually imported or called in the repo before paging security.',
    difficulty: 'Foundations Exam',
    readMinutes: 6,
    topics: ['SBOM Filtering', 'Reachability Analysis', 'Alert Fatigue Reduction'],
    scenario: {
      pattern: 'SBOM Filter + Call-Site Verification',
      contextBudgetMax: 8000,
      whyThisPattern:
        'Running deterministic lockfile checks and symbol search before invoking the model eliminates most false-alarm CVEs for zero token cost and grounds security paging in real call-site evidence.',
      avoidPitfall:
        'Paging on-call security for every raw CVE advisory—or asking an LLM to guess version ranges in its head—causes severe alert fatigue and SemVer mistakes.',
      steps: [
        {
          id: 'cve-1',
          label: 'Security Advisory Feed',
          shortRole: 'Ingests CVE ID, package & vulnerable version range',
          kind: 'input',
          plainEnglish:
            'A new advisory arrives naming the affected library (e.g., `archive-parser < 1.9.0`), vulnerable function symbol, and severity score.',
          contextIn: 'CVE advisory JSON (package, SemVer range, vulnerable API)',
          contextOut: 'Normalized advisory check job',
          contextTokens: 390,
          architectConcept: 'Structured Threat Intake',
          guardrailNote:
            'Advisories missing package coordinates go straight to security review rather than auto-closing.',
        },
        {
          id: 'cve-2',
          label: 'Lockfile & SBOM Filter',
          shortRole: 'Checks exact installed versions in deterministic code',
          kind: 'tool',
          plainEnglish:
            'A SemVer parser inspects `package-lock.json` / SBOM records in code to check whether the vulnerable version range is actually installed anywhere in the project.',
          contextIn: 'Advisory SemVer range + repository lockfile',
          contextOut: 'Exact match status (`not_installed` or matched version + dep tree)',
          contextTokens: 1350,
          architectConcept: 'Deterministic Pre-Filtering',
          guardrailNote:
            'Version range math always runs in deterministic SemVer code—never in LLM reasoning.',
        },
        {
          id: 'cve-3',
          label: 'Call-Site Searcher',
          shortRole: 'Finds real imports & references in codebase',
          kind: 'context',
          plainEnglish:
            'Code search locates every file in the repository that imports the affected package or calls the vulnerable function, pulling only those surrounding snippets.',
          contextIn: 'Affected package name + vulnerable symbol',
          contextOut: 'List of call sites + 30-line surrounding code windows',
          contextTokens: 3400,
          architectConcept: 'Evidence-Based Context Retrieval',
          guardrailNote:
            'Zero call sites found allows safe low-priority logging unless dynamic `eval`/reflection is detected.',
        },
        {
          id: 'cve-4',
          label: 'Reachability & Triage Gate',
          shortRole: 'Assesses untrusted input exposure & enforces SLA',
          kind: 'gate',
          plainEnglish:
            'The AI inspects the retrieved call sites to check if user-controlled data reaches the vulnerable function, and a severity gate decides whether to page security or file a standard upgrade ticket.',
          contextIn: 'Advisory details + call-site code snippets',
          contextOut: 'Reachability verdict + triage action (`page_security` vs. `routine_upgrade`)',
          contextTokens: 5300,
          architectConcept: 'Hybrid Judgment + Deterministic SLA Gate',
          guardrailNote:
            'If dynamic imports obscure reachability, the gate conservatively defaults to `Needs Manual Verification`.',
        },
        {
          id: 'cve-5',
          label: 'Reachability Audit Report',
          shortRole: 'Delivers paged alert or auditable dismissal log',
          kind: 'output',
          plainEnglish:
            'Outputs either a P1 security alert with exact file/line exposure notes or an auditable dismissal record explaining why the vulnerability is unreachable.',
          contextIn: 'Verified reachability verdict + call-site citations',
          contextOut: 'Audit-ready triage report + ticket/page payload',
          contextTokens: 5850,
          architectConcept: 'Compliance Auditability',
          guardrailNote:
            'Critical RCE CVEs in direct dependencies still open a scheduled upgrade ticket even when marked unreachable.',
        },
      ],
      failureSimulation: {
        title: 'Dynamic import hides whether a vulnerable helper is called at runtime',
        triggerStepIndex: 2,
        whatGoesWrong:
          'Step 3 finds `await import(pluginName)` in a loader file, meaning static symbol search cannot prove whether the vulnerable function is ever invoked.',
        fallbackBehavior:
          'Rather than assuming zero static hits means "safe," Step 4 triggers the conservative unknown-reachability rule and routes the CVE to `Needs Manual Verification` with the dynamic loader file attached.',
        recoveredOutput:
          'Triage verdict: `unknown_reachability` — Dynamic import detected at `src/plugins/loader.ts:19`. Opened medium-priority security verification ticket instead of auto-closing.',
      },
    },
    content: scenario32Md,
  },
  {
    id: 'scenario-33',
    path: 'scenarios/33-docs-drift-detector.md',
    folder: 'scenarios',
    title: '33. Code-to-Docs Drift Detector',
    summary:
      'Compares changed function signatures and CLI flags against markdown docs using an AST/symbol index and drafts minimal PR-ready documentation updates.',
    difficulty: 'Intermediate',
    readMinutes: 6,
    topics: ['AST Indexing', 'Documentation Hygiene', 'Minimal Diffs'],
    scenario: {
      pattern: 'AST/Symbol Index + Targeted Doc Patch',
      contextBudgetMax: 8000,
      whyThisPattern:
        'Using an AST/symbol index to detect exact parameter or CLI flag changes keeps the AI focused on confirmed drift, producing small, reviewable doc patches instead of full-file rewrites.',
      avoidPitfall:
        'Asking a model to "keep all docs updated" on every PR causes huge, noisy markdown rewrites and invented CLI flags that engineers refuse to merge.',
      steps: [
        {
          id: 'docs-1',
          label: 'Merged PR Symbol Diff',
          shortRole: 'Receives code changes from PR or release branch',
          kind: 'input',
          plainEnglish:
            'Triggered on PR review or merge, the workflow receives the list of modified source files and public API / CLI definitions.',
          contextIn: 'PR diff + list of changed source files',
          contextOut: 'Scoped code-change payload',
          contextTokens: 450,
          architectConcept: 'Incremental Change Trigger',
          guardrailNote:
            'Internal private helper edits that do not alter public exports or CLI flags exit early.',
        },
        {
          id: 'docs-2',
          label: 'AST & Docs Cross-Reference',
          shortRole: 'Finds changed flags/signatures & matching docs',
          kind: 'tool',
          plainEnglish:
            'Deterministic AST and regex tools compare old vs. new function signatures and CLI flags, then locate the exact 30-line markdown sections referencing them.',
          contextIn: 'Changed source files + markdown docs directory',
          contextOut: 'Drifted symbol list + targeted 30-line doc excerpts',
          contextTokens: 2700,
          architectConcept: 'Deterministic Cross-Referencing',
          guardrailNote:
            'If zero public symbols match any documentation file, the pipeline stops cleanly with zero model calls.',
        },
        {
          id: 'docs-3',
          label: 'Minimal Doc Patch Writer',
          shortRole: 'Updates stale flags, args & code examples',
          kind: 'model',
          plainEnglish:
            'The model reads only the drifted symbol diff and matched 30-line doc excerpt, rewriting stale parameter tables and CLI examples while preserving surrounding prose.',
          contextIn: 'Symbol diff + 30-line doc excerpt per match',
          contextOut: 'Targeted markdown patch + short summary',
          contextTokens: 4900,
          architectConcept: 'Section-Scoped Editing',
          guardrailNote:
            'Prompt rules forbid editing headings or paragraphs unrelated to the drifted symbols.',
        },
        {
          id: 'docs-4',
          label: 'Doc Accuracy & Diff Gate',
          shortRole: 'Checks flag names against AST & caps diff size',
          kind: 'gate',
          plainEnglish:
            'Deterministic checks verify every backticked CLI flag or parameter in the new doc patch exists in the updated AST and reject oversized rewrites (>25% of file).',
          contextIn: 'Proposed doc patch + new AST symbol list',
          contextOut: 'Verified minimal doc diff',
          contextTokens: 5600,
          architectConcept: 'Symbol Grounding & Diff Budget Gate',
          guardrailNote:
            'Prevents subtle typos in documented flags before a human ever reviews the PR.',
        },
        {
          id: 'docs-5',
          label: 'PR-Ready Documentation Diff',
          shortRole: 'Opens linked draft PR for quick human merge',
          kind: 'output',
          plainEnglish:
            'Creates a small, linked documentation PR showing the exact code change that triggered each line edit so a maintainer can approve in seconds.',
          contextIn: 'Verified minimal doc diff + original PR reference',
          contextOut: 'Draft documentation PR ready for review',
          contextTokens: 6050,
          architectConcept: 'Reviewable Automation',
          guardrailNote:
            'Never auto-merges into `main`; requires one human click to confirm tone and accuracy.',
        },
      ],
      failureSimulation: {
        title: 'Model attempts to rewrite an entire README instead of fixing one renamed flag',
        triggerStepIndex: 3,
        whatGoesWrong:
          'When updating `--format` to `--output-format` in `docs/cli-usage.md`, the model also rewords unrelated installation paragraphs, touching 60% of the file.',
        fallbackBehavior:
          'Step 4 (Doc Accuracy & Diff Gate) detects the diff exceeds the 25% file-change budget, rejects the noisy rewrite, and retries with a strict line-range patch constraint (`lines 42-51 only`).',
        recoveredOutput:
          'Draft PR opened with surgical 6-line update to `docs/cli-usage.md` (lines 42–48); all unrelated sections preserved verbatim.',
      },
    },
    content: scenario33Md,
  },
  {
    id: 'scenario-34',
    path: 'scenarios/34-bug-report-repro-triager.md',
    folder: 'scenarios',
    title: '34. User Bug Report & Repro Steps Normalizer',
    summary:
      'Turns vague user bug reports into structured repro tickets with environment, expected vs. actual behavior, and targeted clarifying questions when key details are missing.',
    difficulty: 'Beginner',
    readMinutes: 5,
    topics: ['Structured Intake', 'Validation Gates', 'Clarifying Questions'],
    scenario: {
      pattern: 'Structured Intake + Missing-Info Gate',
      contextBudgetMax: 6000,
      whyThisPattern:
        'Pairing structured AI extraction with a deterministic missing-info gate turns messy complaints into engineering-ready tickets—or asks just 2–3 focused questions instead of frustrating users.',
      avoidPitfall:
        'Forwarding vague "it is broken" messages straight to engineers—or letting an AI invent reproduction steps the user never reported—wastes triage hours.',
      steps: [
        {
          id: 'bug-1',
          label: 'Raw User Bug Report',
          shortRole: 'Captures messy customer report & metadata',
          kind: 'input',
          plainEnglish:
            'A user submits an informal support message (for example, "checkout is broken on my phone!! please fix") via chat or email.',
          contextIn: 'Raw user text + any attached account/session metadata',
          contextOut: 'PII-scrubbed raw report payload',
          contextTokens: 320,
          architectConcept: 'Clean Intake & PII Hygiene',
          guardrailNote:
            'Deterministic regex redacts card numbers or passwords before the text enters model context.',
        },
        {
          id: 'bug-2',
          label: 'Product & Schema Loader',
          shortRole: 'Loads valid app areas & required ticket fields',
          kind: 'context',
          plainEnglish:
            'Injects the compact list of supported product areas (`checkout`, `auth`, `billing`) and the exact JSON ticket template required by engineering.',
          contextIn: 'App component enum + bug ticket schema',
          contextOut: 'Grounded extraction ruleset',
          contextTokens: 1150,
          architectConcept: 'Schema & Taxonomy Grounding',
          guardrailNote:
            'Keeps product area classification constrained to real team-owned components.',
        },
        {
          id: 'bug-3',
          label: 'Report Normalizer',
          shortRole: 'Extracts clues & flags unknown fields as null',
          kind: 'model',
          plainEnglish:
            'The model extracts any mentioned device, suspected area, expected behavior, and actual behavior—explicitly leaving unmentioned details as `null` instead of guessing.',
          contextIn: 'Scrubbed user message + bug ticket schema',
          contextOut: 'Structured bug JSON + candidate clarifying questions',
          contextTokens: 2550,
          architectConcept: 'Zero-Guessing Structured Extraction',
          guardrailNote:
            'Strict prompt rule: never invent reproduction steps or OS versions not stated by the user.',
        },
        {
          id: 'bug-4',
          label: 'Missing-Info Gate',
          shortRole: 'Checks mandatory repro fields in code',
          kind: 'gate',
          plainEnglish:
            'Deterministic `if` checks inspect whether `steps_to_reproduce`, `actual_behavior`, and `device_browser` are populated; incomplete tickets route to a short follow-up.',
          contextIn: 'Structured bug JSON',
          contextOut: 'Route decision: `create_ticket` OR `ask_clarifying_questions`',
          contextTokens: 2950,
          architectConcept: 'Deterministic Completeness Gate',
          guardrailNote:
            'Limits follow-ups to 1 automated round (max 3 questions) before routing to human support.',
        },
        {
          id: 'bug-5',
          label: 'Repro Ticket or Follow-Up',
          shortRole: 'Delivers engineering ticket or 3 polite questions',
          kind: 'output',
          plainEnglish:
            'Complete reports become clean numbered repro tickets in the issue tracker; incomplete ones send back 2–3 friendly, plain-English questions to gather what is missing.',
          contextIn: 'Gate decision + structured ticket / questions',
          contextOut: 'Actionable engineering ticket OR user clarification reply',
          contextTokens: 3400,
          architectConcept: 'Predictable Support-to-Eng Handoff',
          guardrailNote:
            'Clarifying questions avoid technical jargon so non-technical users can answer in one reply.',
        },
      ],
      failureSimulation: {
        title: 'User submits "checkout is completely broken" with zero repro details',
        triggerStepIndex: 3,
        whatGoesWrong:
          'Step 3 extracts `suspected_area: "checkout"` and `device: "mobile"`, but `steps_to_reproduce`, `actual_behavior`, and exact browser are all empty.',
        fallbackBehavior:
          'Step 4 (Missing-Info Gate) blocks creation of an empty engineering ticket and sends back 3 concise, non-technical clarifying questions while preserving the partial draft.',
        recoveredOutput:
          'Reply sent to user: "Sorry about the checkout trouble! Quick 3 checks: (1) Which screen failed—shipping, payment, or confirmation? (2) Did you see an error message or blank page? (3) Are you on iPhone or Android?"',
      },
    },
    content: scenario34Md,
  },
];
