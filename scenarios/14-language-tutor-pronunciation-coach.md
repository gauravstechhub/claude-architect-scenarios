# Scenario 14: Conversational Language & Pronunciation Coach

**Architecture Pattern:** Adaptive Difficulty + Compact Error Log  
**Difficulty:** Beginner  
**Core Concepts:** State Compaction, Adaptive Prompting, Pedagogical Restraint, JSON User Profiles

---

## 1. The Real-World Problem

Language learners get discouraged fast when an AI tutor reacts to every message with a 10-bullet grammar lecture—or talks using advanced idioms that match a native speaker instead of an A2 beginner. Meanwhile, keeping weeks of raw bilingual chat logs slows down sessions and buries the few mistakes the learner actually keeps repeating.

## 2. Plain-English Architectural Goal

Create a natural conversation partner that **keeps replies at the learner's target level**, corrects **at most one high-impact grammar or pronunciation mistake per turn** (offering plain phonetic syllable tips like `pro-nun-CIA-tion` when voice transcripts show sound-alike slips), and remembers recurring blind spots in a **tiny JSON error profile**.

## 3. Step-by-Step Workflow Breakdown

```text
[Learner Message + Tiny JSON Profile]
         │
         ▼
[1. Profile & Level Loader (Code)] ──► Loads CEFR level (e.g., A2) + top 3 weak spots
         │
         ▼
[2. Conversational Coach (AI)]     ──► Replies naturally at level + gentle 1-point tip
         │
         ▼
[3. Error Pattern Extractor (AI)]  ──► Tags recurring mistake category (e.g., past tense)
         │
         ▼
[4. Compact Profile Updater (Code)]──► Increments error counts; drops old raw chat turns
```

### Why Each Step Matters
- **Profile & Level Loader:** Injects a tiny ~200-token profile instead of a 20-page chat archive, keeping latency low and focus high.
- **Conversational Coach:** Separates natural dialogue (staying in character, like a café barista) from a brief, encouraging coaching note at the bottom.
- **Compact Profile Updater:** Tracks counts (e.g., `{"ser_vs_estar": 4, "rolled_r": 2}`) so tomorrow's roleplay naturally creates practice phrases for `ser` vs. `estar` and tricky pronunciation sounds.

## 4. Context & State Design

| State Field | Example Value | Purpose |
| :--- | :--- | :--- |
| `target_language` | `"Spanish"` | Sets dialogue language |
| `cefr_level` | `"A2"` | Caps vocabulary & sentence length |
| `focus_errors` | `[{"tag": "por_vs_para", "streak": 3}]` | Guides subtle practice prompts |
| `recent_turns` | Last 4 user/coach turns | Preserves immediate topic flow |

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You are a friendly conversational language partner helping the user practice <target_language> at level <cefr_level>.

Rules:
1. Keep your main reply natural, encouraging, and strictly within <cefr_level> vocabulary and short sentences.
2. Do NOT list every tiny typo. At the end, under "Quick Tip:", correct at most ONE grammar or pronunciation mistake (with simple syllable-stress hints when helpful) that affects meaning or matches <focus_errors>.
3. End with one easy follow-up question to keep the conversation moving.
4. Output a compact JSON metadata block tagging any recurring grammar category noticed in this turn.
```

## 6. Guardrails & Failure Handling

- **Over-Correction Cap:** A deterministic formatting rule ensures the `"Quick Tip"` block stays under 40 words; if the learner writes a flawless message, the tip is skipped completely.
- **Level Drift Protection:** If the learner uses English when stuck, the coach briefly translates the missing word and returns to the target language at their saved CEFR level rather than jumping to complex explanations.
- **Bounded Profile Size:** The JSON error log stores only the top 5 active error tags with timestamps—resolved mistakes decay automatically after 5 clean turns.

## 7. Key Architect Takeaway

> Great tutoring AI is defined by **restraint and compact memory**. A tiny JSON error profile outperforms giant conversation histories while keeping practice encouraging and targeted.
