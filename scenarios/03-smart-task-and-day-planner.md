# Scenario 03: Smart Task & Day Planner

**Architecture Pattern:** Tool-Using Agent + Human-in-the-Loop Approval Gate  
**Difficulty:** Intermediate  
**Core Concepts:** Tool Design, Read vs. Write Safety Tiers, Human-in-the-Loop, Graceful Tool Failures

---

## 1. The Real-World Problem

People want an AI assistant that can look at their messy to-do list and busy calendar and build a realistic day plan. The danger is **unintended side effects**: if an AI directly edits or deletes calendar invites on its own, one misunderstanding can disrupt an entire team.

## 2. Plain-English Architectural Goal

Let the AI **read freely** to gather context, **propose a structured plan**, and **always pause for a human green light** before executing any action that modifies external tools.

## 3. Step-by-Step Workflow Breakdown

```text
[User Morning Priorities]
           │
           ▼
[1. Safe Read Tools]      ──► get_calendar_events() + list_open_tasks()
           │
           ▼
[2. Draft Schedule]       ──► Places deep work in free gaps + buffers
           │
           ▼
[3. Human Approval Gate]  ──► Shows exact changes; waits for Confirm / Edit
           │
           ▼
[4. Write Tools Executed] ──► create_calendar_block() only after approval
```

## 4. Tool Safety Tiers (A Core Foundations Principle)

Not all tools carry the same risk. Group every tool into a clear permission tier:

| Tool Name | Tier | Runs Automatically? | Why |
| :--- | :--- | :--- | :--- |
| `get_calendar_events` | Read-Only | Yes | Inspects schedule; cannot change state |
| `list_open_tasks` | Read-Only | Yes | Fetches tasks; zero side effects |
| `create_calendar_block` | Write (Reversible) | Only after user approval | Modifies user's calendar |
| `delete_calendar_event` | Destructive | Disabled / Not exposed | Too risky for a daily planner agent |

> **Rule of Thumb:** Do not give an agent a destructive tool and merely *ask* it in the prompt not to use it. Remove unnecessary tools from the agent's toolbox completely.

## 5. Designing Tool Outputs for AI Readability

A common beginner mistake is returning giant raw API payloads (with 60 metadata fields per event) straight into the model context. Instead, trim tool outputs to only what the model needs:

```json
{
  "date": "2026-04-14",
  "timezone": "America/New_York",
  "events": [
    { "title": "Team Standup", "start": "09:30", "end": "10:00", "movable": false },
    { "title": "Design Review", "start": "14:00", "end": "15:00", "movable": false }
  ]
}
```

## 6. Guardrails & Failure Handling

- **Enforce Approval in Application Code:** Never rely solely on prompt instructions to pause before writing. The backend/UI should intercept write tool calls and render a confirmation dialog.
- **Helpful Tool Errors:** If the calendar API times out, return `"Calendar temporarily unreachable; do not guess free slots"` so the model responds honestly instead of scheduling blindly.
- **Overlap Check in Code:** Run a quick deterministic check to guarantee no proposed block overlaps an existing event.

## 7. Key Architect Takeaway

> Great agentic UX combines **autonomy for reading and thinking** with **human control for writing and acting**.
