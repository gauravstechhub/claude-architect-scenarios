# Scenario 42: Insurance Claim Packet Completeness Checker

**Architecture Pattern:** Multimodal Document Checklist + Missing-Doc Gate  
**Difficulty:** Intermediate  
**Core Concepts:** Multimodal Classification, Deterministic Checklist Gates, Early Rejection Feedback, Queue Hygiene

---

## 1. The Real-World Problem

Insurance claims adjusters spend a huge chunk of their week opening claim packets only to discover the customer uploaded a blurry photo of the wrong page, forgot the itemized repair bill, or skipped the police report required for theft claims. Every incomplete packet sits in a backlog for days before anyone notices, delaying payouts and frustrating policyholders.

## 2. Plain-English Architectural Goal

Inspect uploaded PDFs and photos **at upload time**: use a vision-capable model to identify what each file actually is and whether it is legible, then run a **deterministic claim-type checklist** in code to catch missing or unreadable documents before the packet ever enters an adjuster's queue.

## 3. Step-by-Step Workflow Breakdown

```text
[Claim Type ("Auto Collision" / "Theft")] + [Uploaded Photos & PDFs]
                     │
                     ▼
[1. File Quality & Metadata Check (Code)] ──► Verifies file format, page count, non-corrupt upload
                     │
                     ▼
[2. Multimodal Doc Classifier (AI)]       ──► Labels each file (Claim Form, Itemized Bill, Police Report) + legibility
                     │
                     ▼
[3. Claim-Type Checklist Gate (Code)]     ──► Compares detected docs vs. required rules for that claim type
                     │
                     ├── Missing / Blurry Doc
                     │      └──► [Hold at Intake] ──► Friendly checklist showing exact missing item
                     │
                     └── All Required Docs Present & Legible
                            └──► [Route Complete Packet to Adjuster Queue]
```

## 4. Required Document Rules by Claim Type

| Claim Type | Required Documents (Deterministic Rule) | Why Code Enforces the Rule |
| :--- | :--- | :--- |
| **Auto Collision** | Signed Claim Form + Damage Photos + Repair Estimate | Prevents guesswork; exact checklist per policy tier |
| **Property Theft** | Signed Claim Form + Police Report + Proof of Ownership / Receipt | Police report is mandatory regardless of dollar amount |
| **Medical Reimbursement** | Signed Claim Form + Itemized Provider Bill + Proof of Payment | Summary credit-card slips alone are caught immediately |

## 5. Structured Output Contract

```json
{
  "claim_id": "CLM-2026-7731",
  "claim_type": "Property Theft",
  "uploaded_files_classified": [
    {
      "filename": "scan_01.pdf",
      "detected_type": "Signed Claim Form",
      "legible": true,
      "extracted_date": "2026-04-08"
    },
    {
      "filename": "receipt_photo.jpg",
      "detected_type": "Proof of Ownership / Receipt",
      "legible": false,
      "issue": "Top corner with merchant name and total is cut off."
    }
  ],
  "missing_required_docs": ["Police Report"],
  "unreadable_docs": ["receipt_photo.jpg"],
  "packet_status": "Incomplete — Action Needed from Policyholder",
  "next_user_message": "Please upload your Police Report and retake a clear, full-frame photo of your receipt."
}
```

## 6. Guardrails & Failure Handling

- **Readability Before Routing:** Even if a file is labeled `"Receipt"`, `legible: false` (blurry text, cropped totals, glare) fails the completeness gate just like a missing document.
- **Zero Adjuster Decisioning:** This workflow checks *completeness only*—it never approves, denies, or estimates a claim payout.
- **No Silent File Guessing:** If an uploaded image cannot be confidently classified (e.g., a blank wall or unrelated screenshot), it is tagged `Unrecognized Document` and excluded from satisfying any checklist item.

## 7. Key Architect Takeaway

> **Catching missing paperwork at the front door** keeps human specialists focused on real judgment calls. Combine multimodal document recognition with a crisp deterministic checklist gate.
