# Scenario 16: Book Highlights to Spaced-Repetition Cards

**Architecture Pattern:** Structured Extraction + Duplicate Check  
**Difficulty:** Beginner  
**Core Concepts:** Atomic Card Design, Deterministic Deduplication, Structured JSON Export, Source Attribution

---

## 1. The Real-World Problem

Readers export hundreds of Kindle or PDF highlights into a messy text file—and then never review them because raw highlights lack context, mix three ideas in one paragraph, or repeat ideas already saved in their flashcard deck. Asking an AI to "make flashcards" without structure produces bloated cards and silent duplicates.

## 2. Plain-English Architectural Goal

Convert raw book highlights into **atomic one-concept Q&A flashcards**, attach book/page metadata, and **deduplicate against existing cards in code** before importing into Anki or Notion.

## 3. Step-by-Step Workflow Breakdown

```text
[Raw Highlights Export + Existing Deck Index]
         │
         ▼
[1. Highlight Parser (Code)]      ──► Splits export into {book, page, highlight_text}
         │
         ▼
[2. Atomic Card Generator (AI)]   ──► Creates 1–2 concise Q&A cards per highlight
         │
         ▼
[3. Quality & Size Filter (Code)] ──► Rejects vague or overly long answers (>35 words)
         │
         ▼
[4. Duplicate Check Gate (Code)]  ──► Compares against existing deck hashes/similarity
         │
         ▼
[5. Clean CSV / Anki Import File] ──► Exports only net-new, source-tagged flashcards
```

### Why Each Step Matters
- **Highlight Parser:** Deterministic code extracts book titles, chapters, and page numbers reliably—saving tokens and avoiding formatting drift.
- **Atomic Card Generator:** Turns passive quotes into active-recall questions (*"Why does..."* or *"What are the two trade-offs of..."*) with short, testable answers.
- **Duplicate Check Gate:** Prevents deck clutter by catching exact or near-identical cards before anything reaches the user's spaced-repetition queue.

## 4. Structured Card Contract

```json
{
  "card_id": "atomic-habits-p47-01",
  "front": "Why do small 1% improvements compound slowly at first?",
  "back": "Early gains sit in the 'Plateau of Latent Potential' before crossing a visible threshold.",
  "source": "Atomic Habits, Ch. 1, p. 47",
  "tags": ["habits", "compounding"]
}
```

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You convert book highlights into atomic spaced-repetition flashcards (one clear concept per card).

Rules:
1. Keep the "front" question specific enough to answer without seeing the book.
2. Keep the "back" answer concise (under 30 words) and strictly faithful to <highlight_text>.
3. Skip purely decorative quotes or table-of-contents lines by returning an empty list.
4. Preserve the exact source book and page metadata passed in.
```

## 6. Guardrails & Failure Handling

- **Empty/Fluff Highlight Skip:** Highlights shorter than 8 words or lacking a factual/conceptual claim return `[]` rather than forcing bad trivia cards.
- **Deterministic Deduplication:** Code normalizes punctuation/casing and checks similarity against existing deck fronts. Potential duplicates are moved to a `"Skipped / Possible Duplicate"` preview list instead of silently overwriting user review history.
- **Answer Length Guard:** Cards exceeding 35 words on the back are flagged for splitting so learners don't end up memorizing whole paragraphs.

## 7. Key Architect Takeaway

> Good study pipelines separate **creative reformulation** (turning a quote into a crisp question) from **deterministic housekeeping** (parsing metadata, checking length, and deduplicating decks).
