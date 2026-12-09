# Scenario 44: Multi-Step Competitive Research with Checkpoints

**Architecture Pattern:** Bounded Agent Loop + Disk State Checkpoints  
**Difficulty:** Foundations Exam  
**Core Concepts:** Loop Bounding, Checkpoint Persistence, Resumable Workflows, Context Compaction

---

## 1. The Real-World Problem

Competitive research tasks—comparing five SaaS rivals across pricing, integrations, and recent changelogs—cannot be solved in a single search. They require multiple search-and-read cycles.

Without strict boundaries and state saving, multi-step research agents suffer two classic failures:
1. They burn through context and money in an endless loop of repetitive searches.
2. When a network timeout or API rate limit hits on step 6, all findings collected in steps 1–5 are lost and the run restarts from zero.

## 2. Plain-English Architectural Goal

Run a **bounded research loop** with hard stopping rules (maximum 8 tool calls and a strict token cap), and write a compact **JSON checkpoint file to disk after every step** so any interrupted run resumes cleanly from the last saved milestone.

## 3. Step-by-Step Workflow Breakdown

```text
[Research Brief + Resume Check]
      │
      ├── Existing Checkpoint Found ──► Loads completed competitors & remaining queue
      │
      ▼
[1. Next-Query Planner (AI)]         ──► Picks 1 focused search target
      │
      ▼
[2. Bounded Search/Fetch (Tool)]     ──► Increments call_count (max 8) & checks token cap
      │
      ▼
[3. Structured Digest + Save (Code)] ──► Compacts facts into JSON & saves checkpoint_vN.json
      │
      ├── Queue Remaining & Under Cap ──► Loop back to Step 1
      │
      └── Complete OR Cap Reached ──────► [4. Final Brief Compiler] ──► [Cited Comparison Report]
```

## 4. Why "Bounded Loops + Checkpoints" Matter for Long-Running Agents

Treating long research as one giant continuous chat is fragile and expensive:

| Design Choice | Naive Unbounded Chat | Bounded Loop + Disk Checkpoints |
| :--- | :--- | :--- |
| Max steps / budget | Runs until model decides to stop | Hard cap: `max_tool_calls = 8`, `token_cap = 14000` |
| Crash or timeout at step 6 | Starts over from scratch | Resumes at step 6 from saved JSON |
| Context window growth | Raw web pages pile up every turn | Only compact structured facts stay in context |
| Partial completion handling | Crashes with no output | Synthesizes clean report noting unchecked items |

## 5. Structured Checkpoint Contract

Instead of saving raw 4,000-word web pages, each checkpoint stores concise, cited facts ready for resume or final synthesis:

```json
{
  "run_id": "comp-research-2026-09",
  "tool_calls_used": 5,
  "max_tool_calls": 8,
  "tokens_spent": 8420,
  "completed_targets": ["AcmeCloud", "BeaconOps", "CedarHQ"],
  "pending_targets": ["DeltaFlow", "EchoMetrics"],
  "findings": [
    {
      "competitor": "AcmeCloud",
      "starter_price_usd": 29,
      "sso_included": false,
      "source_url": "https://acmecloud.example/pricing",
      "captured_at": "2026-12-09T06:00:00Z"
    }
  ]
}
```

## 6. Guardrails & Failure Handling

- **Dual Hard Caps:** Enforce both `tool_calls_used <= 8` and `tokens_spent <= 14000` in outer orchestration code—never ask the model to count its own steps.
- **Atomic Checkpoint Writes:** Write to a temporary file and rename (`checkpoint.tmp` -> `checkpoint.json`) so a mid-write crash never corrupts prior progress.
- **Graceful Partial Synthesis:** If the budget cap hits with 1 competitor still pending, clearly mark that competitor as *"Not Checked (Budget Cap Reached)"* instead of fabricating data.

## 7. Key Architect Takeaway

> Long-running agents stay reliable when **code owns the loop counter and state file**. Compact findings to disk after every step so interruptions cost seconds, not whole runs.
