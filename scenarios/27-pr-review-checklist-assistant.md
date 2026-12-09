# Scenario 27: Pull Request Risk & Checklist Reviewer

**Architecture Pattern:** Diff Scoping + Parallel Focused Reviewers  
**Difficulty:** Intermediate  
**Core Concepts:** Context Scoping, Parallel Sub-Reviewers, Signal-to-Noise Filtering, Evidence-Backed Findings

---

## 1. The Real-World Problem

When a pull request (PR) touches 25 files across authentication, database migrations, and UI components, pasting the entire diff into a single generic review prompt backfires. The model loses focus in a sea of lockfile lines and formatting tweaks, misses subtle permission bugs, and floods the author with low-value style nitpicks.

## 2. Plain-English Architectural Goal

Use **deterministic code** to trim out generated noise and split the PR by module first. Then launch **focused specialist reviewers in parallel** (one for security, one for tests, one for API contracts) and run a final filter that drops any comment not tied to real risk and an exact line number.

## 3. Step-by-Step Workflow Breakdown

```text
[Pull Request Diff (3,500 lines)]
              │
              ▼
[1. Deterministic Diff Scoper (Code)]   ──► Drops lockfiles/snapshots; splits by module
              │
     ┌────────┼────────────────┐
     ▼        ▼                ▼
[Security] [Tests]       [API Contract] ──► Parallel focused prompts (isolated context)
     │        │                │
     └────────┼────────────────┘
              ▼
[2. Signal & Evidence Gate (Code/AI)]   ──► Drops linter nitpicks; checks file + line refs
              │
              ▼
[3. Prioritized Review Checklist]       ──► High-risk blockers first, max 8 comments
```

## 4. Why "Scoping + Parallel Reviewers" Beats One Giant Prompt

| Aspect | Single Giant Review Prompt | Scoped Parallel Reviewers |
| :--- | :--- | :--- |
| **Context hygiene** | Lockfiles & CSS crowd out auth logic | Each reviewer sees only relevant files |
| **Rule adherence** | Security rules compete with style tips | Dedicated 15-line checklist per reviewer |
| **Latency** | Slow sequential pass on huge diff | Parallel module passes finish faster |
| **Developer trust** | Noisy nitpicks get ignored | High-signal, evidence-backed blockers |

## 5. Structured Output Contract

Every reviewer outputs findings using a strict schema so the aggregator can deduplicate, verify line numbers, and suppress low-severity chatter:

```json
{
  "reviewer": "security",
  "findings": [
    {
      "severity": "blocker",
      "file": "src/api/billing.ts",
      "line": 48,
      "title": "Missing tenant ownership check on invoice lookup",
      "evidence": "getInvoice(req.params.id) queries without req.user.orgId",
      "suggested_fix": "Scope query by { id: req.params.id, orgId: req.user.orgId }"
    }
  ],
  "suppressed_nitpick_count": 4
}
```

*Tip:* Never let an AI reviewer comment on formatting, import order, or naming conventions already enforced by your CI linter.

## 6. Guardrails & Failure Handling

- **Generated-File Exclusion List:** Deterministically ignore `package-lock.json`, minified bundles, snapshots, and build artifacts before counting tokens or invoking the model.
- **Line-Reference Verification:** Deterministic code verifies that every reported `file` and `line` actually exists inside the PR diff; hallucinated line references are dropped before posting.
- **Comment Cap:** Limit automated PR comments to the top 8 highest-severity findings so human authors are never overwhelmed.
- **Oversized PR Fallback:** If a scoped module still exceeds the context budget (for example, a 4,000-line refactor), summarize the file list and ask for a human split instead of silently truncating files.

## 7. Key Architect Takeaway

> Great AI code review is an **attention-management problem**. Scope the diff in code, isolate specialist checklists in parallel, and ruthlessly filter out low-signal nitpicks.
