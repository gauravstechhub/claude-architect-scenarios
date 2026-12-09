# Scenario 34: User Bug Report & Repro Steps Normalizer

**Architecture Pattern:** Structured Intake + Missing-Info Gate  
**Difficulty:** Beginner  
**Core Concepts:** Structured Extraction, Validation Gates, Targeted Clarifying Questions, Support-to-Engineering Handoff

---

## 1. The Real-World Problem

Real users rarely submit neat bug reports. Instead, support teams receive messages like *"checkout is completely broken on my phone!! please fix ASAP"*—missing the device type, browser, steps taken, and what happened on screen. Forwarding vague reports straight to engineers wastes hours in back-and-forth guessing.

## 2. Plain-English Architectural Goal

Use a friendly AI normalizer to extract every useful clue from the user's message into a **clean, structured bug ticket** (environment, expected behavior, actual behavior, steps). Then run a **deterministic missing-info gate** that either creates an engineering-ready ticket or sends back 2–3 polite, specific clarifying questions.

## 3. Step-by-Step Workflow Breakdown

```text
[Raw User Message: "Checkout is broken on my phone!"]
              │
              ▼
[1. Product & Schema Context (Context)] ──► Loads app areas & required ticket fields
              │
              ▼
[2. Bug Report Normalizer (AI)]         ──► Extracts clues + flags missing fields
              │
              ▼
[3. Missing-Info Gate (Code)]           ──► Checks: steps? actual_result? environment?
              │
              ├── Missing Critical Info ──► [Polite 3-Question Follow-Up to User]
              │
              ▼ Complete Repro Info
[4. Engineering-Ready Repro Ticket]     ──► Clean JSON + numbered steps for triage
```

## 4. Why a "Missing-Info Gate" Helps Beginners & Teams Alike

| Step | Handled By | Benefit |
| :--- | :--- | :--- |
| Reading emotional or messy user paragraphs | AI Model | Pulls out hidden clues without judging tone |
| Checking if `steps_to_reproduce` & `actual` exist | Deterministic Code Gate | Guarantees engineers never receive blank tickets |
| Asking 2–3 clear, non-technical questions | AI Model | Helps users reply once with exact answers |
| Mapping area (`checkout`, `auth`, `billing`) | Constrained Enum Schema | Routes tickets cleanly to the right team |

## 5. Structured Output Contract

```json
{
  "suspected_area": "checkout",
  "environment": {
    "device": "mobile (exact OS/browser unknown)",
    "app_version": null
  },
  "steps_to_reproduce": [],
  "expected_behavior": "User can complete card payment",
  "actual_behavior": "Unknown — user reported 'checkout is broken'",
  "missing_fields": ["steps_to_reproduce", "actual_behavior", "device_browser"],
  "clarifying_questions": [
    "Which screen did it fail on (shipping address, payment button, or confirmation)?",
    "Did you see an error message, a spinning wheel, or a blank page?",
    "Are you on iPhone or Android, and which browser or app are you using?"
  ]
}
```

*Tip:* Cap follow-up prompts at **3 short questions maximum**—long questionnaires cause frustrated users to abandon the ticket.

## 6. Guardrails & Failure Handling

- **No Invented Repro Steps:** Prompt instructions strictly forbid the model from guessing steps the user did not mention; missing fields must remain `null` or `[]`.
- **Single Follow-Up Limit:** If the user replies once and still lacks technical details (like app version), escalate what you have to human support rather than trapping the user in an endless bot loop.
- **PII Redaction First:** Strip credit card numbers, passwords, or private tokens before saving the normalized ticket to an engineering issue tracker.

## 7. Key Architect Takeaway

> Turn vague bug reports into actionable tickets by pairing **structured AI extraction** with a **deterministic missing-info gate** that asks only the minimum questions needed to reproduce the issue.
