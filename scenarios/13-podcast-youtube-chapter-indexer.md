# Scenario 13: Podcast & Video Chapter Indexer

**Architecture Pattern:** Timestamped Chunking + Map-Reduce  
**Difficulty:** Beginner  
**Core Concepts:** Map-Reduce Processing, Timestamp Anchoring, Context Window Scaling, Deterministic Merging

---

## 1. The Real-World Problem

A two-hour podcast or tutorial video easily produces 20,000+ words of raw transcript. Pasting the entire transcript into one prompt causes "lost-in-the-middle" blind spots—where the AI summarizes the intro and outro well, forgets topics at `47:15`, or guesses round timestamps like `15:00` and `30:00` that don't match when the speaker actually changed subjects.

## 2. Plain-English Architectural Goal

Split long transcripts into **overlapping time windows**, extract topic shifts anchored to **real transcript `MM:SS` timestamps** (the *Map* step), and merge adjacent sub-topics into clean, searchable chapters (the *Reduce* step).

## 3. Step-by-Step Workflow Breakdown

```text
[Full Timestamped Transcript (120 mins)]
         │
         ▼
[1. Time-Window Chunker (Code)]  ──► Splits into 15-min slices with 60s overlap
         │
         ▼
[2. Segment Topic Mapper (AI)]   ──► Finds topic shifts & exact [MM:SS] start times
         │
         ▼
[3. Chapter Reducer (AI)]        ──► Merges split topics & deduplicates overlaps
         │
         ▼
[4. Timestamp Validator (Code)]  ──► Confirms monotonic MM:SS order & video bounds
```

### Why Each Step Matters
- **Time-Window Chunker:** Deterministic code keeps each AI call small (~3,000 tokens), eliminating middle-of-transcript memory loss. The 60-second overlap catches transitions that happen right near a slice boundary.
- **Segment Topic Mapper:** Forces the model to copy verbatim `[MM:SS]` markers present in the transcript instead of inventing rounded timestamps.
- **Timestamp Validator:** A tiny script verifies every chapter starts after the previous one, sits within the video's total duration, and formats cleanly for YouTube or podcast players.

## 4. Context Management Design

| Context Slot | What Goes In | Budget Rule |
| :--- | :--- | :--- |
| Map System Prompt | Topic detection rules + strict timestamp copy rule | Fixed (~250 tokens) |
| Transcript Window | 15-minute slice with `[MM:SS]` speaker lines | Max 3,200 tokens |
| Overlap Buffer | Final 60 seconds from the previous slice | ~250 tokens |
| Reduce Input | Combined list of candidate timestamps + 1-line summaries | Max 1,500 tokens |

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You are indexing a segment of a podcast transcript into chapter markers.

Rules:
1. Identify major topic changes (usually every 3 to 8 minutes) inside <transcript_chunk>.
2. For each chapter, you MUST use an exact [MM:SS] timestamp copied from <transcript_chunk>. Never round or estimate times.
3. Write a 3-to-6 word chapter title and a 1-sentence searchable summary of what listeners learn.
4. Output a JSON array sorted chronologically.
```

## 6. Guardrails & Failure Handling

- **Out-of-Order or Invented Timestamp Check:** Code compares every returned `[MM:SS]` against the chunk's actual timestamp index. If a timestamp doesn't exist or goes backward, code snaps it to the nearest valid transcript line or triggers one retry for that chunk.
- **Too-Many-Chapters Cap:** If a noisy Q&A segment spawns 18 micro-chapters in 10 minutes, the Reduce step groups rapid-fire questions under a single `"Listener Q&A"` chapter.
- **Graceful Partial Failure:** If one 15-minute chunk times out, only that slice is retried—not the entire 2-hour episode.

## 7. Key Architect Takeaway

> Long inputs don't need giant prompts. **Time-windowed Map-Reduce** keeps every AI call small and sharp, while deterministic timestamp checks guarantee clickable chapters you can trust.
