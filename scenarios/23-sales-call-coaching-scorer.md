# Scenario 23: Sales Call Discovery Rubric Scorer

**Architecture Pattern:** Parallel Rubric Evaluators + Evidence Quotes  
**Difficulty:** Intermediate  
**Core Concepts:** Parallel Sub-Evaluators, Verbatim Timestamp Grounding, Deterministic Score Rollup, Anti-Hallucination Audits

---

## 1. The Real-World Problem

Sales managers want consistent coaching feedback across hundreds of 30-minute discovery calls. Asking a single prompt to read a 6,000-word transcript and grade 5 separate skills—pain discovery, budget qualification, decision process, timeline, and concrete next steps—causes "rubric bleed," where a great rapport score inflates the budget score even when budget was never discussed.

## 2. Plain-English Architectural Goal

Split the rubric into **focused parallel evaluators** that each score one criterion and must attach verbatim transcript quotes with timestamps (`[12:14]`), then let **deterministic code** verify those quotes exist in the transcript and compute the final weighted score.

## 3. Step-by-Step Workflow Breakdown

```text
[Diarized Call Transcript + Timestamps]
      │
      ├──► [Evaluator 1: Pain Points (AI)]     ──┐
      ├──► [Evaluator 2: Budget Signal (AI)]   ──┤
      ├──► [Evaluator 3: Decision Maker (AI)]  ──┼──► [Quote & Math Verifier (Code)]
      ├──► [Evaluator 4: Timeline (AI)]        ──┤           │
      └──► [Evaluator 5: Next Steps (AI)]      ──┘           ▼
                                                [Verified Coaching Scorecard]
```

## 4. Why Parallel Evaluators Beat One Giant Grading Prompt

| Component | Handled By | Why |
| :--- | :--- | :--- |
| Grading 1 specific rubric item (`Budget`) with clear 1–5 anchors | Dedicated AI Evaluator | Prevents strong performance in one area from biasing another |
| Attaching exact quote + timestamp (`[18:42]`) for every score | AI Evaluator | Forces evidence-backed feedback instead of vague praise |
| Verifying quoted text actually appears in the transcript | Deterministic Code | Catches fabricated or misremembered evidence immediately |
| Calculating the weighted total (`18 / 25 = 72%`) | Deterministic Code | Guarantees consistent scoring math across every rep |

## 5. Structured Output Contract

```json
{
  "call_id": "CALL-4490",
  "criterion": "budget_qualification",
  "score": 2,
  "max_score": 5,
  "status": "discussed_without_range",
  "evidence": [
    {
      "timestamp": "18:42",
      "speaker": "Prospect",
      "verbatim_quote": "We haven't locked down a Q3 budget number yet."
    }
  ],
  "coaching_tip": "Follow up by asking what approval threshold triggers a CFO sign-off."
}
```

*Tip:* Require `evidence: []` plus `score: 1` when a topic never came up—never force the model to stretch an unrelated sentence into proof.

## 6. Guardrails & Failure Handling

- **Transcript Substring Check:** Deterministic code normalizes punctuation and checks that every `verbatim_quote` exists inside the source transcript. Unverified quotes trigger one re-extract or drop the claim.
- **Speaker Attribution Guard:** If diarization labels are missing (`Speaker 1` vs. `Rep`), the pipeline marks role-dependent tips as low confidence rather than guessing who spoke.
- **Coaching Only, Not Auto-HR:** Scorecards surface timestamped highlights for manager review; automated pipelines never trigger compensation or performance actions on their own.

## 7. Key Architect Takeaway

> When grading complex conversations, **isolate each rubric dimension** into its own evidence-backed evaluator, and use **code** to verify quotes and compute totals.
