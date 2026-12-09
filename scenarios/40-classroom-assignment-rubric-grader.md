# Scenario 40: Draft Essay Rubric Feedback Coach

**Architecture Pattern:** Criterion-by-Criterion Evaluation + Anti-Rewrite Rule  
**Difficulty:** Intermediate  
**Core Concepts:** Rubric-Grounded Evaluation, Anti-Cheat Guardrails, Actionable Feedback, Pedagogical Design

---

## 1. The Real-World Problem

Students often paste an essay draft into a general chatbot asking for "feedback," and the chatbot helpfully rewrites entire paragraphs into polished prose. That defeats the learning goal, risks academic integrity violations, and teaches students nothing about *why* their thesis was unclear or their evidence felt thin.

## 2. Plain-English Architectural Goal

Design a **strictly non-ghostwriting rubric coach**: evaluate the student's draft **one rubric criterion at a time**, quote specific sentences from the student's own draft, and give concrete revision hints—while enforcing a hard architectural block against rewriting full sentences or paragraphs.

## 3. Step-by-Step Workflow Breakdown

```text
[Student Essay Draft] + [Teacher Rubric JSON]
                │
                ▼
[1. Rubric & Draft Loader (Context)] ──► Pairs essay text with 3–5 discrete rubric criteria
                │
                ▼
[2. Criterion Evaluator (AI)]        ──► Scores each criterion separately with draft quotes
                │
                ▼
[3. Anti-Rewrite Policy Gate (Code + AI)] ──► Blocks full replacement sentences or essay rewrites
                │
                ▼
[4. Coaching Card Formatter]         ──► Outputs rubric table + 2–3 next revision questions
```

## 4. What Helpful Coaching Looks Like vs. Ghostwriting

| Rubric Dimension | Allowed Coaching Output | Blocked Ghostwriting Output |
| :--- | :--- | :--- |
| **Thesis Clarity** | *"Your intro lists two topics (solar cost and grid storage). Pick one main claim in your final intro sentence."* | *"Replace your intro with: 'Solar microgrids outperform...' "* |
| **Evidence Use** | *"Paragraph 3 mentions 'studies show' without naming a source or statistic from your reading packet."* | Writing a brand-new cited evidence paragraph for the student |
| **Organization** | *"Your counterargument appears inside the conclusion; consider moving it before your final wrap-up."* | Reordering and rewriting the essay transitions verbatim |

## 5. Structured Output Contract

```json
{
  "assignment_id": "ENG101-ESSAY-2",
  "overall_readiness": "Developing — Ready for Revision",
  "criterion_feedback": [
    {
      "criterion": "Claim & Focus",
      "rubric_band": "2 / 4 (Developing)",
      "student_quote": "Social media has good parts and bad parts for teenagers today.",
      "strength": "Clearly states the topic and target group (teenagers).",
      "revision_hint": "Narrow 'good parts and bad parts' into a specific argument—for example, focus on sleep habits or civic organizing.",
      "guiding_question": "What is the single strongest cause-and-effect claim you want the reader to remember?"
    },
    {
      "criterion": "Supporting Evidence",
      "rubric_band": "3 / 4 (Proficient)",
      "student_quote": "In the 2024 Pew survey, 46% of teens reported feeling overwhelmed by notifications.",
      "strength": "Uses a concrete statistic tied directly to your paragraph point.",
      "revision_hint": "Add one sentence explaining *how* that 46% figure supports your main thesis.",
      "guiding_question": "Why does this statistic matter to your overall argument?"
    }
  ],
  "rewrite_provided": false
}
```

## 6. Guardrails & Failure Handling

- **Anti-Rewrite Structural Enforcement:** The JSON schema has only `strength`, `revision_hint`, and `guiding_question` fields—never `suggested_replacement_text`.
- **N-Gram Overlap Guard:** Deterministic code checks whether any `revision_hint` contains long polished multi-clause prose mimicking the student's essay or exceeds a tight word cap (e.g., 45 words per hint).
- **Empty / Off-Topic Draft Gate:** If a submission is under 50 words or doesn't match the assignment prompt, the coach asks the student to paste a complete draft rather than generating starter paragraphs for them.

## 7. Key Architect Takeaway

> **Schema design is pedagogy.** When you evaluate criterion by criterion and omit "rewritten text" fields from your output contract, the AI acts as a coach instead of doing the student's homework.
