# Scenario 47: Technician Voice Note to Work Order

**Architecture Pattern:** Transcript Normalization + Equipment ID Lookup  
**Difficulty:** Intermediate  
**Core Concepts:** Noisy Transcript Cleanup, Deterministic SKU Resolution, Grounded Tool Lookup, Safe Work Order Drafts

---

## 1. The Real-World Problem

HVAC, elevator, and factory technicians work with greasy hands in noisy mechanical rooms. After a repair, they dictate quick voice memos like: *"Swapped the bad blower capacitor on roof unit three, used a forty-five microfarad run cap, still hear slight bearing rattle, need follow up next week."*

Speech-to-text transcripts contain phonetic typos (*"forty five micro fared"*, *"roof unit tree"*), informal nicknames, and zero part SKUs. If an AI tries to guess an official part SKU from memory, warehouse inventory gets mis-billed or the wrong replacement part gets ordered.

## 2. Plain-English Architectural Goal

Let an AI model clean the messy spoken transcript into a structured repair summary and candidate part descriptions—then use **deterministic inventory & asset lookup tools** to match exact equipment IDs and part SKUs before saving a work order draft.

## 3. Step-by-Step Workflow Breakdown

```text
[Technician Voice Transcript + Site ID]
      │
      ▼
[1. Transcript Normalizer (AI)]     ──► Fixes speech typos & extracts unit, symptoms, parts used
      │
      ▼
[2. Asset & SKU Lookup (Code/Tool)] ──► Queries site equipment registry & parts catalog
      │
      ▼
[3. Match Verification Gate (Code)] ──► Confirms exact 1-to-1 SKU & asset_id match
      │
      ├── Exact Match ────────────────► [4. Draft Work Order] ──► [Tech 1-Tap Confirm]
      │
      └── Multiple / No Match ────────► [Attach Top 3 Candidates for Tech Selection]
```

## 4. Why "Transcript Normalization + Deterministic Lookup" Prevents Billing Errors

Separating language cleanup from exact ID resolution avoids expensive field mistakes:

| Step | Handled By | Why |
| :--- | :--- | :--- |
| Fixing `"micro fared"` -> `"45 µF run capacitor"` | AI Language Model | Understands domain slang and noisy speech context |
| Finding `"RTU-03"` & `"CAP-45UF-440V"` | Deterministic DB Lookup | Never invents fake warehouse SKUs or serial numbers |
| Submitting final inventory deduction | Technician 1-Tap Approval | Human confirms ambiguous part substitutions before posting |

## 5. Structured Work Order Contract

The normalized transcript maps into a typed draft where resolved IDs and unresolved ambiguities are kept strictly separate:

```json
{
  "site_id": "SITE-NORTH-12",
  "equipment_id": "RTU-03",
  "work_performed": "Replaced failed blower run capacitor",
  "parts_used": [
    {
      "spoken_phrase": "forty-five microfarad run cap",
      "matched_sku": "CAP-45UF-440V",
      "match_confidence": "exact",
      "quantity": 1
    }
  ],
  "follow_up_needed": true,
  "follow_up_note": "Inspect blower motor bearings for rattle next week",
  "status": "pending_technician_confirm"
}
```

## 6. Guardrails & Failure Handling

- **Never Invent Part SKUs:** If the inventory lookup returns 0 matches or 2 voltage variants (`370V` vs. `440V`), leave `matched_sku` as `null` and present the candidate options to the technician.
- **Read-Only Inventory Check First:** The workflow creates a `pending_technician_confirm` draft—it never deducts warehouse stock automatically without technician confirmation.
- **Preserve Original Transcript:** Attach the raw transcript alongside the structured work order for audit and warranty disputes.

## 7. Key Architect Takeaway

> Use AI to turn **messy human speech into clean search terms**, and let your inventory database supply every official SKU and equipment ID.
