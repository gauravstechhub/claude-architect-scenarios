# Scenario 08: Weekend Trip & Itinerary Builder

**Architecture Pattern:** Orchestrator-Workers + Schedule Conflict Checker  
**Difficulty:** Intermediate  
**Core Concepts:** Orchestrator-Workers, Parallel Sub-Tasks, Deterministic Overlap Check, Budget Guardrails

---

## 1. The Real-World Problem

Asking a single prompt to plan a whole trip (*"3-day family trip to Kyoto under $1,200, slow pace, love street food and gardens"*) often produces an unrealistic fantasy schedule. One-shot plans routinely pack attractions on opposite sides of town 15 minutes apart, schedule a garden visit on the day it is closed, or quietly blow past the user's budget.

## 2. Plain-English Architectural Goal

Use an **Orchestrator** to split trip planning into narrow, focused **parallel worker tasks**—neighborhood grouping, food/activity scouting, and cost estimation—and then run **deterministic code checks** on travel buffers, opening hours, and total spend before presenting the final itinerary.

## 3. Step-by-Step Workflow Breakdown

```text
[Trip Request: Kyoto, 3 Days, $1,200, Slow Pace]
                        │
                        ▼
[1. Trip Orchestrator (AI)]        ──► Extracts constraints + dispatches 3 narrow workers
       ┌────────────────┼────────────────┐
       ▼                ▼                ▼
[2a. Neighborhood   [2b. Food &      [2c. Budget
 & Transit Worker]  Activity Scout]   Estimator]
       └────────────────┼────────────────┘
                        ▼
[3. Conflict & Budget Gate (Code)] ──► Checks hours, transit buffers & sum <= $1,200
                        │
                        ├── Conflicts Found ──► Auto-trims/reorders 1 pass
                        ▼
[4. Day-by-Day Conflict-Free Itinerary]
```

## 4. Why Orchestrator-Workers Beats a Single Giant Prompt

Each worker operates with a small, clean context window and one clear job:

| Worker / Gate | Responsibility | Output Contract |
| :--- | :--- | :--- |
| **Neighborhood & Transit Worker** | Clusters spots by district and estimates realistic door-to-door transit minutes | District clusters + transit matrix |
| **Food & Activity Scout** | Picks age-friendly stops, street food markets, and opening/closing windows | Candidate stops with open hours & pace tag |
| **Budget Estimator** | Prices tickets, local transit passes, and estimated meal ranges per person | Itemized cost table in integer cents/USD |
| **Conflict & Budget Gate (Code)** | Verifies zero overlapping times, >= 20 min transit buffers, closed-day rules, and total <= cap | Pass or exact conflict list |

> **Architect Tip:** Workers do not need to see each other's long reasoning chains. The Orchestrator passes only a compact trip brief to each worker and collects structured JSON back.

## 5. Structured Stop Contract (Enabling Code Verification)

By requiring workers to output clean time blocks and integer costs, your application code can validate the entire weekend automatically:

```json
{
  "day": 1,
  "district": "Higashiyama",
  "stops": [
    {
      "name": "Philosopher's Path & Nanzen-ji Garden",
      "start": "09:30",
      "end": "11:30",
      "open_hours": "08:40-17:00",
      "transit_from_prev_min": 20,
      "estimated_cost_usd": 18
    },
    {
      "name": "Nishiki Street Food Lunch",
      "start": "12:15",
      "end": "13:45",
      "open_hours": "10:00-18:00",
      "transit_from_prev_min": 25,
      "estimated_cost_usd": 45
    }
  ]
}
```

## 6. Guardrails & Failure Handling

- **Deterministic Overlap & Buffer Check:** Code verifies that for every consecutive stop, `next.start >= prev.end + transit_from_prev_min`, and that the stop falls inside `open_hours`.
- **Hard Budget Cap:** Code sums all transit, food, and ticket estimates. If total spend exceeds `$1,200`, code flags the overage and asks the Orchestrator for one targeted trim (e.g., swapping a pricey sit-down dinner for a night market).
- **Pace Guardrail:** For a `"slow pace"` request, enforce a hard limit of 3–4 anchored stops per day in code so the model cannot overstuff the afternoon.
- **Worker Timeout Fallback:** If one worker fails or returns incomplete hours, mark that stop `"Hours unverified — confirm before booking"` instead of inventing opening times.

## 7. Key Architect Takeaway

> Use **Orchestrator-Workers** when a complex goal naturally splits into independent research angles—and pair it with **deterministic schedule and math checks** so the final plan actually works in the real world.
