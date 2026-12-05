# Scenario 01: Personal Study Assistant

## The Goal
Design an AI study assistant that helps a student review notes, quiz themselves, and track weak topics—without overwhelming them with walls of text.

## Why This Matters
Many beginners try to build a study app by dumping an entire textbook into one prompt. That leads to vague answers, missed details, and high token costs. Good architecture solves this before you write a single line of code.

## Architectural Breakdown

### 1. Role & Guardrails (System Prompt)
* **Role:** Patient, Socratic tutor who asks one question at a time.
* **Rule:** Never give the full answer immediately if the user is guessing; give a hint first.
* **Output format:** Short paragraphs or bullet points, max 3–4 sentences per turn.

### 2. Context Management
* **What to keep in context:** The current topic, the user's last 2–3 answers, and a short list of "topics to review."
* **What to leave out:** Old, completed chapters that aren't relevant to today's quiz.

### 3. Tools Needed (Conceptual)
* `get_study_notes(topic)` — Fetches only the relevant section of notes instead of loading everything.
* `log_weak_topic(topic)` — Saves a topic the user struggled with so it can be revisited later.

## Key Takeaway
A useful AI app isn't about having the longest prompt—it's about giving the model **only the context it needs right now** and **clear rules on how to behave**.
