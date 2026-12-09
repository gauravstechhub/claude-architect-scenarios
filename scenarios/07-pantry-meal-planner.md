# Scenario 07: Pantry & Dietary Meal Planner

**Architecture Pattern:** Stateful Memory + Deterministic Allergy Filter  
**Difficulty:** Beginner  
**Core Concepts:** Structured User Profile, Hard Constraint Filtering, Sliding Chat Window, Graceful Ingredient Substitution

---

## 1. The Real-World Problem

Busy home cooks often type *"I have chicken, spinach, rice, and yogurt—what should I cook for the next three days?"* into a chat window. Two serious issues creep in over time:
1. If dietary rules (like *"severe peanut allergy"* or *"no shellfish"*) live only in old chat messages, they eventually scroll out of the context window and get forgotten.
2. Asking an AI to remember life-safety restrictions purely through polite instructions still leaves room for hidden ingredient slips (such as satay sauce, oyster sauce, or peanut oil).

## 2. Plain-English Architectural Goal

Turn messy fridge inventories into realistic 3-day meal plans and short grocery top-up lists while **never trusting chat memory for life-safety allergies**. Store allergies and diet rules in a tiny, permanent **JSON User Profile**, and run a **deterministic code filter** over every proposed ingredient before the user ever sees the plan.

## 3. Step-by-Step Workflow Breakdown

```text
[Pantry List + Meal Request]
           │
           ▼
[1. Load Compact Profile]     ──► Injects locked allergies, diet & household size
           │
           ▼
[2. Meal & Top-Up Planner]    ──► Drafts 3-day recipes + short missing-items list
           │
           ▼
[3. Allergy & Diet Gate]      ──► Deterministic code scans ingredients vs. blocklist
           │
           ├── Clean ───────────► [Present 3-Day Plan + Grocery List]
           │
           └── Flagged Item ────► [1 Substitution Pass] ──► Re-check & deliver safe swap
```

### Why Each Step Matters
- **Load Compact Profile:** Separates permanent safety facts (allergies, preferences) from noisy day-to-day chat.
- **Meal & Top-Up Planner:** Prioritizes using perishable pantry ingredients first so less food goes to waste.
- **Allergy & Diet Gate:** Code—not AI memory—enforces hard boundaries against allergens and derivative ingredients (e.g., `satay` → peanut risk, `oyster sauce` → shellfish risk).

## 4. Context Management Design

| Context Slot | What Goes In | Budget Rule |
| :--- | :--- | :--- |
| System Instructions | Planning rules, pantry-first priority, substitution tone | Fixed (~350 tokens) |
| Structured User Profile | Allergies, diet type, servings, dislikes JSON | Always pinned (~150 tokens) |
| Current Pantry Snapshot | Normalized fridge & pantry items with rough amounts | Current turn (~400 tokens) |
| Recent Conversation | Last 3 meal feedback turns (e.g., *"skip fish Friday"*) | Sliding window (~800 tokens) |

## 5. Starter System Prompt & Profile Contract

Keep the dietary profile small, explicit, and pinned at the top of every request:

```json
{
  "household_servings": 2,
  "hard_allergies": ["peanuts", "shellfish"],
  "dietary_rules": ["no_pork"],
  "dislikes": ["cilantro"],
  "max_prep_minutes_weeknight": 30
}
```

Pair that profile with a focused starter prompt:

```markdown
You are a practical home-cooking planner. Build a 3-day dinner plan using ingredients in <pantry_items> first, adding at most 5 cheap grocery top-ups.

Rules:
1. Strictly obey every allergy and rule in <user_profile>. Never suggest an allergen or a sauce/oil likely to contain it.
2. Output structured JSON with each meal's full ingredient list so our safety checker can inspect every item.
3. Keep weeknight recipes under the user's max_prep_minutes_weeknight limit.
```

## 6. Guardrails & Failure Handling

- **Deterministic Ingredient Filter (Code):** Check every output ingredient against a curated allergen and synonym dictionary (`peanut`, `groundnut`, `satay`, `shrimp`, `prawn`, `fish sauce` where flagged). Never skip this check.
- **Graceful Ingredient Substitution:** If the filter flags an item (for example, a stir-fry recipe using peanut oil), send a single targeted retry telling the model which ingredient failed and asking for a safe swap (such as toasted sesame or sunflower oil), then re-run the code filter.
- **Ambiguous Pantry Input:** If the user writes *"some leftover sauce,"* ask one quick clarifying question or exclude unknown sauces from strict allergy-safe plans rather than guessing what is inside.

## 7. Key Architect Takeaway

> Never store life-safety constraints in raw chat history. Pin a **compact structured profile** in context and back it up with a **deterministic code filter** whenever a rule must be enforced 100% of the time.
