# Scenario 01: Personal Study Assistant

**Architecture Pattern:** Augmented LLM + Selective Retrieval Loop  
**Difficulty:** Beginner  
**Core Concepts:** Grounding, Context Budgeting, Uncertainty Policy, Session Summaries

---

## 1. The Real-World Problem

Students and certification learners often paste huge folders of lecture notes into a chat window and ask, *"Help me study."* Two problems happen quickly:
1. The AI runs out of focus when too many unrelated notes crowd the context window.
2. When a detail is missing from the notes, the AI may politely guess—giving learners wrong facts right before an exam.

## 2. Plain-English Architectural Goal

Build a study partner that **only teaches from the learner's verified materials**, cites where every fact came from, quizzes one concept at a time, and remembers weak areas without keeping bloated chat transcripts.

## 3. Step-by-Step Workflow Breakdown

```text
[Learner Question]
       │
       ▼
[1. Selective Note Retriever] ──► Fetches only top 3–5 matching note excerpts
       │
       ▼
[2. Grounded Tutor Call]      ──► Explains concept + cites exact slide/page
       │
       ▼
[3. Learner Answer Check]     ──► Compares answer to source excerpt + gives hint
       │
       ▼
[4. Compact Mastery Log]      ──► Saves short topic status ("Needs Review" / "Mastered")
```

### Why Each Step Matters
- **Selective Note Retriever:** Keeps the context window clean and signal-rich. Instead of 40,000 tokens of every lecture, the model sees ~2,000 highly relevant tokens.
- **Grounded Tutor Call:** Separates *instructions* (how to teach) from *reference material* (what to teach).
- **Compact Mastery Log:** Summarizes progress into a tiny structured list so future study sessions stay fast and affordable.

## 4. Context Management Design

| Context Slot | What Goes In | Budget Rule |
| :--- | :--- | :--- |
| System Instructions | Teaching tone, citation format, uncertainty rule | Fixed (~350 tokens) |
| Retrieved Excerpts | Top 4 note sections with file name & page number | Max 2,500 tokens |
| Recent Conversation | Last 4 back-and-forth turns only | Sliding window (~1,000 tokens) |
| Mastery Summary | Bullet list of topics mastered vs. needs review | Compact (~200 tokens) |

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You are a patient study tutor helping a learner prepare using ONLY the provided course notes.

Rules:
1. Ground every factual explanation in the excerpts inside <course_notes>.
2. Cite the source file and section in brackets, e.g. [Lecture 4, p. 12].
3. If the answer is not in <course_notes>, say clearly: "This topic isn't in your uploaded notes yet." Ask whether the learner wants a general-knowledge overview clearly marked as external.
4. When quizzing, ask ONE question at a time and wait for the learner's response before showing the answer.
```

## 6. Guardrails & Failure Handling

- **Missing Source Fallback:** If retrieval returns low-similarity chunks, skip guessing and prompt the user to upload the missing chapter.
- **Anti-Spoiler Guardrail:** Instruct the model never to reveal the quiz answer in the same message as the question.
- **Verification Habit:** Always show citations so learners build trust by checking the original material.

## 7. Key Architect Takeaway

> Start with an **Augmented LLM** (one well-structured prompt + clean retrieval) before reaching for autonomous multi-agent loops. Most beginner study apps fail from noisy context—not from lacking complex agents.
