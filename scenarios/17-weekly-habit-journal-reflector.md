# Scenario 17: Weekly Habit & Reflection Synthesizer

**Architecture Pattern:** Periodic Compaction + Privacy Filter  
**Difficulty:** Beginner  
**Core Concepts:** Context Compaction, PII Redaction, Trend Synthesis, Bounded Memory

---

## 1. The Real-World Problem

Daily journalers and habit trackers accumulate months of messy check-ins (*"Slept 5h, argued with [Coworker Name], skipped gym, felt anxious about salary"*). Feeding 90 days of raw entries into every reflection prompt wastes tokens, slows responses, and stores sensitive names or private details inside long-term AI summaries unnecessarily.

## 2. Plain-English Architectural Goal

Run a **weekly compaction step** that rolls 7 daily check-ins into one crisp trend summary—while running a **privacy filter first** so real names, medical specifics, or account details never enter long-term trend storage.

## 3. Step-by-Step Workflow Breakdown

```text
[7 Daily Check-In Entries]
         │
         ▼
[1. Privacy & PII Filter (Code)]  ──► Masks emails, phones, & flagged personal names
         │
         ▼
[2. Habit Metric Rollup (Code)]   ──► Counts exact sleep avg, workout days, mood scores
         │
         ▼
[3. Weekly Reflection (AI)]       ──► Spots patterns, energy triggers & 1 next-week tweak
         │
         ▼
[4. Long-Term Summary Store]      ──► Saves ~250-token weekly digest; archives raw logs
```

### Why Each Step Matters
- **Privacy & PII Filter:** Strips emails, phone numbers, and user-defined sensitive names (using placeholders like `[Colleague]` or `[Family]`) *before* the reflection prompt or archive summary is saved.
- **Habit Metric Rollup:** Code computes exact averages (`4/7 workout days`, `6.4h avg sleep`) so the AI never miscounts days.
- **Weekly Reflection:** Compacts 7 days (~3,500 tokens) into one reusable ~250-token card—allowing a future "Quarterly Review" to read 12 compact cards instead of 90 raw journal pages.

## 4. Context & Privacy Contract

| Data Layer | Contents | Retention & Privacy Rule |
| :--- | :--- | :--- |
| Raw Daily Logs | Full text + user's private notes | Kept locally; never sent unmasked to long-term summary |
| Pre-AI Sanitized Batch | Masked names (`[Person_A]`), scrubbed emails/IDs | Transient input for weekly synthesis only |
| Exact Weekly Metrics | Deterministic counts & averages | Stored as structured JSON numbers |
| Compact Weekly Digest | 3 wins, 2 friction patterns, 1 experiment | Max 250 tokens; powers monthly/quarterly trends |

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You are a supportive weekly reflection coach reviewing 7 sanitized daily check-ins and exact habit counts.

Rules:
1. Use the exact numbers provided in <weekly_metrics>—do not recalculate or estimate averages.
2. Summarize top energy boosters, recurring friction triggers, and 1 realistic habit tweak for next week.
3. Keep all placeholders (like [Person_A] or [Location]) anonymized; never ask for or reintroduce real names.
4. Keep the final digest under 200 words so it fits cleanly into monthly summaries.
```

## 6. Guardrails & Failure Handling

- **Pre-Prompt Redaction Verification:** A regex and blocklist pass runs before the model call and again on the model's output to confirm no emails, phone numbers, or blocklisted names leaked into the saved digest.
- **Missing Days Handling:** If only 3 of 7 days were logged, deterministic counts clearly report `3 logged days` instead of treating blank days as missed workouts.
- **Non-Clinical Tone:** If entries express persistent distress, the assistant avoids diagnosing and offers a gentle prompt to connect with trusted support or a professional.

## 7. Key Architect Takeaway

> **Periodic compaction** keeps personal AI memory fast and affordable across months—and putting a **privacy filter before storage** ensures long-term summaries stay safe as well as compact.
