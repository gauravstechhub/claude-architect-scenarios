# Scenario 33: Code-to-Docs Drift Detector

**Architecture Pattern:** AST/Symbol Index + Targeted Doc Patch  
**Difficulty:** Intermediate  
**Core Concepts:** Symbol Indexing, Minimal-Diff Editing, Documentation Hygiene, Grounded Patching

---

## 1. The Real-World Problem

Engineering teams ship code changes every day, while `README.md` guides, CLI flag tables, and API docs quietly fall behind. Within a few months, users copy-paste outdated commands or deprecated parameters straight from official docs—yet asking an AI to "rewrite all documentation" on every PR causes huge, noisy diffs nobody wants to review.

## 2. Plain-English Architectural Goal

Use **deterministic symbol and CLI-flag indexing** on merged or open PRs to pinpoint the exact functions, options, or commands that changed. Pass only those drifted symbols and their matching markdown sections to the AI so it drafts a **minimal, PR-ready doc patch** without touching unrelated prose.

## 3. Step-by-Step Workflow Breakdown

```text
[Code PR Diff (Changed Functions & CLI Flags)]
              │
              ▼
[1. AST & Symbol Indexer (Code)]        ──► Extracts changed signatures & flag names
              │
              ▼
[2. Doc Reference Finder (Tool)]        ──► Locates markdown sections mentioning them
              │
              ├── No doc impact ──────────► [Skip: No Doc PR Needed]
              │
              ▼ Drift Detected
[3. Targeted Doc Patcher (AI)]          ──► Edits only stale flags, params & examples
              │
              ▼
[4. Diff Size & Accuracy Gate (Code)]   ──► Verifies changed flags match code + small diff
              │
              ▼
[5. PR-Ready Documentation Patch]       ──► Opened for human doc review
```

## 4. Matching Deterministic Discovery with Targeted Writing

| Step | Handled By | Why |
| :--- | :--- | :--- |
| Detecting renamed CLI flags or new function args | AST / Symbol Differ (Code) | Never hallucinates a signature change |
| Finding every markdown file citing `--timeout` | Deterministic Text/Regex Search | Loads only affected doc snippets into context |
| Updating examples and prose smoothly | AI Model | Preserves tone while fixing parameters |
| Ensuring unrelated sections stayed untouched | Line-Diff Budget Gate (Code) | Stops full-file rewrites by the model |

## 5. Structured Output Contract

```json
{
  "code_change_ref": "PR #482",
  "drifted_symbols": [
    {
      "symbol": "cli --output-format",
      "change": "Renamed from --format to --output-format; added 'sarif' option",
      "doc_file": "docs/cli-usage.md",
      "lines_modified": "42-51"
    }
  ],
  "patch_summary": "Updated flag name and example command in docs/cli-usage.md.",
  "unrelated_sections_untouched": true
}
```

*Tip:* Feed the AI **only the relevant 30-line doc section** around each matched symbol—not the entire documentation folder—to guarantee tight, surgical edits.

## 6. Guardrails & Failure Handling

- **Exact Flag/Symbol Verification:** Deterministic code verifies that every backticked CLI flag or parameter name in the updated doc patch actually exists in the new code AST.
- **Minimal-Diff Guardrail:** Reject any doc patch that alters more than 25% of a file when only 1–2 symbols changed, preventing accidental tone rewrites.
- **Human Merge Gate:** Open the doc update as a small draft PR linked to the original code PR so an engineer gives a quick 10-second approval.

## 7. Key Architect Takeaway

> Keep documentation synchronized by **detecting symbol drift deterministically** and restricting AI edits to **surgical, section-scoped patches** verified against real code symbols.
