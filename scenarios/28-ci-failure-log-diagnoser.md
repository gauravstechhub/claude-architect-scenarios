# Scenario 28: CI Build Failure Log Triage

**Architecture Pattern:** Deterministic Log Trimmer + Root-Cause Ranker  
**Difficulty:** Intermediate  
**Core Concepts:** Pre-Model Log Pruning, Diff Correlation, Bounded Context, Hypothesis Ranking

---

## 1. The Real-World Problem

A failed Continuous Integration (CI) build routinely outputs 10,000+ lines of package install logs, timestamps, ANSI color codes, and passing test suites. Pasting raw build logs into an LLM burns thousands of tokens, hits context limits, and often distracts the model with harmless warnings from earlier steps.

## 2. Plain-English Architectural Goal

Let **deterministic code** strip ANSI escape codes, collapse passing steps, and slice out only the failing error block. Pair that compact failure window with the **exact git commit diff** that triggered the run, then ask the AI to rank the most likely root causes and propose a minimal fix.

## 3. Step-by-Step Workflow Breakdown

```text
[Raw CI Log (12,000 lines)] + [Triggering Commit Diff]
              │
              ▼
[1. Deterministic Log Trimmer (Code)]   ──► Strips ANSI codes, keeps last 120 error lines
              │
              ▼
[2. Context Assembler (Code)]           ──► Pairs trimmed stack trace + changed files only
              │
              ▼
[3. Root-Cause Ranker (AI)]             ──► Ranks top 2 causes (code bug vs. infra flake)
              │
              ▼
[4. Repo Symbol Check Gate (Code)]      ──► Verifies cited files & commands exist in repo
              │
              ▼
[5. Concise Failure Triage Card]        ──► Shows root cause, confidence & next command
```

## 4. Splitting Deterministic Cleanup from AI Diagnosis

| Step | Handled By | Why |
| :--- | :--- | :--- |
| Stripping ANSI codes & progress spinners | Deterministic Regex/Code | Instant, free, and 100% lossless |
| Isolating the failing step & error window | Deterministic Log Parser | Cuts 12,000 lines down to ~100 high-signal lines |
| Connecting `TypeError` to a changed function | AI Model | Understands semantic cause-and-effect across files |
| Verifying suggested file paths & scripts | Deterministic Code | Prevents recommending nonexistent `npm` scripts |

## 5. Structured Output Contract

```json
{
  "failure_category": "code_regression",
  "primary_suspect": {
    "rank": 1,
    "confidence": 0.91,
    "file": "src/utils/dateFormat.ts",
    "line": 23,
    "explanation": "Commit 8a4f2c changed parseDate() to return null on ISO strings without timezone, causing .toISOString() to throw in invoice.test.ts."
  },
  "is_likely_flaky_infra": false,
  "recommended_command": "npx vitest run tests/invoice.test.ts"
}
```

*Tip:* Always include the **exit code** and **command name** (`npm run build`, `pytest`, `tsc`) alongside the trimmed tail—otherwise the model may confuse a type-check error with a runtime unit test failure.

## 6. Guardrails & Failure Handling

- **Hard Token Cap on Logs:** Never pass more than 150 lines of log tail and 200 lines of commit diff into the model.
- **Flaky Infrastructure Detection:** If deterministic rules detect network timeouts (`ETIMEDOUT`, `502 Bad Gateway`, runner out-of-memory `Exit 137`), label the failure as `infra_flake` immediately and suggest a re-run instead of blaming code changes.
- **No Unverified Auto-Commits:** The triage assistant proposes a fix diff and local test command for the developer—it never pushes commits directly to `main`.

## 7. Key Architect Takeaway

> Never pay an AI model to read 10,000 lines of `npm install` noise. **Trim logs deterministically first**, then give the model only the error trace and recent diff it needs to reason accurately.
