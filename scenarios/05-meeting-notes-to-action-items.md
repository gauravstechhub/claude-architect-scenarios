# Scenario 05: Meeting Notes to Action Items

**Architecture Pattern:** Parallelization + Bounded Evaluator-Optimizer  
**Difficulty:** Intermediate  
**Core Concepts:** Parallel Fan-Out, Evaluator-Optimizer, Bounded Loops, Honest Ambiguity Handling

---

## 1. The Real-World Problem

Meeting transcripts are messy: people talk over each other, change their minds halfway through, and agree on tasks without naming who owns them. Asking one prompt to extract everything in a single pass frequently misses late-meeting risks or assigns the wrong person to a task.

## 2. Plain-English Architectural Goal

Run **three focused extractors in parallel** so nothing gets overlooked, then pass the draft through a **single Evaluator check** to catch duplicates, missing owners, and vague deadlines before sharing with the team.

## 3. Step-by-Step Workflow Breakdown

```text
                    ┌──► [Extractor A: Key Decisions]   ──┐
[Clean Transcript] ─┼──► [Extractor B: Action Items]    ──┼──► [Evaluator Check] ──► [Final Recap]
                    └──► [Extractor C: Risks & Blockers] ──┘         │
                                                              (Max 1 revision)
```

## 4. How the Evaluator Rubric Works

A good Evaluator checks concrete, testable criteria rather than vague "make it better" instructions:

1. **Valid Owner Check:** Every assigned owner must appear in the meeting's attendee roster. If no owner was spoken aloud, mark `Unassigned`.
2. **Concrete Action Verb:** Replace vague tasks like *"Pricing"* with *"Draft updated Q3 pricing table."*
3. **Deduplication:** Merge tasks that were brought up twice in different parts of the call.
4. **Timestamp Citation:** Every decision and action item must keep its transcript timestamp.

## 5. Guardrails & Failure Handling

- **Bounded Revision Loop:** Always set `max_revisions = 1` (or 2). Unbounded Evaluator-Optimizer loops waste tokens and can oscillate endlessly.
- **No Fabricated Accountability:** Explicitly instruct both Extractor B and the Evaluator that *"Unassigned"* is a valid, desirable answer whenever nobody volunteered.
- **Attendee Roster Grounding:** Pass the real attendee list so transcription typos (e.g., "Gaurav" transcribed as "Gorov") normalize cleanly.

## 6. Key Architect Takeaway

> Pair **Parallelization** (for thorough, fast extraction) with a **bounded Evaluator** (for high-trust output quality).
