# Scenario 24: Clinic & Salon Appointment Rescheduler

**Architecture Pattern:** Calendar Slot Lock + Idempotent Booking  
**Difficulty:** Intermediate  
**Core Concepts:** Read-Only Availability Search, Temporary Slot Locks, Timezone Confirmation, Idempotency Keys

---

## 1. The Real-World Problem

Callers and chat users frequently ask to move appointments (*"Can I push my Thursday haircut to next Tuesday afternoon?"*). If a scheduling bot immediately writes to the live calendar on the first match—or retries a slow API request without an idempotency key—it can double-book a stylist, move the wrong family member's visit, or book 2:00 PM in the wrong timezone.

## 2. Plain-English Architectural Goal

Separate **browsing open times** from **committing a calendar change**: use read-only lookup tools to find slots, place a short-lived temporary hold (`slot_lock`), repeat the exact date, practitioner, and timezone back for explicit caller confirmation, and commit the swap using a unique **idempotency key** so retries never create duplicate bookings.

## 3. Step-by-Step Workflow Breakdown

```text
[Caller: "Move my Thursday slot to next Tuesday afternoon"]
      │
      ▼
[1. Appointment & Availability Lookup (Read-Only Tool)]
      │
      ▼
[2. Temporary 5-Min Slot Lock (Code/Tool)] ──► Prevents race condition while chatting
      │
      ▼
[3. Explicit Confirmation Gate (AI + User)] ──► Repeats Day, Time, Timezone & Provider
      │
      ├── Caller Says "Change to Wednesday" ──► [Release Old Lock + Search Wednesday]
      │
      └── Caller Confirms "Yes, book it" ─────► [4. Atomic Reschedule + Idempotency Key]
```

## 4. Separating Conversation Flexibility from Calendar Safety

| Action | Handled By | Why |
| :--- | :--- | :--- |
| Parsing "next Tuesday after 2 PM with Maya" | AI Model | Handles relative dates and natural preferences cleanly |
| Resolving `"next Tuesday"` into ISO `2026-04-21` | Deterministic Code | Eliminates off-by-one-week calendar mistakes |
| Holding a temporary 5-minute reservation | Booking Service | Stops another caller from grabbing the slot mid-confirmation |
| Preventing double-booking if the network times out | Idempotency Key (`resched-APT-7719-20260421T1430`) | Safe retries return the same booking instead of creating two |

## 5. Structured Output Contract

```json
{
  "booking_id": "APT-7719",
  "idempotency_key": "resched-APT-7719-20260421T1430",
  "old_slot": "2026-04-16T10:00:00-07:00",
  "proposed_slot": "2026-04-21T14:30:00-07:00",
  "timezone": "America/Los_Angeles",
  "provider": "Maya Lin",
  "lock_expires_at": "2026-04-14T11:05:00-07:00",
  "caller_confirmed": true
}
```

*Tip:* Always display the **full weekday, date, local time, and timezone** (`Tuesday, April 21 at 2:30 PM PT`) in the confirmation prompt—never just `"2:30"`!

## 6. Guardrails & Failure Handling

- **Explicit Confirmation Before Write:** No calendar mutation happens until the user replies affirmatively to the exact proposed slot summary.
- **Short Lock Expiration:** If the caller abandons the chat, the temporary hold auto-expires after 5 minutes so the clinic doesn't lose real inventory.
- **Conflict Recovery:** If a lock expires before confirmation and another client takes the slot, code returns a clean `SLOT_TAKEN` status and triggers a fresh availability lookup for the two closest alternatives.

## 7. Key Architect Takeaway

> Real-world booking bots fail when writes happen too early or retry unsafely. Combine **read-only search**, **short temporary locks**, **explicit user confirmation**, and **idempotency keys** for rock-solid scheduling.
