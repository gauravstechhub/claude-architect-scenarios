# Note: Multimodal & Document Pipelines

Working with photos of receipts, multi-page scanned PDFs, and messy voice transcripts is very different from working with clean typed text. Small print, shadows, skewed tables, and background noise cause subtle reading mistakes—especially on numbers, dates, and totals. The secret to reliable multimodal apps is treating AI vision or transcription as a **structured extraction step**, then verifying the result with **deterministic math and diff checks**.

---

## 1. Why Raw Multimodal Outputs Need Guardrails

A vision model can read a crumpled coffee receipt impressively well—until a crease turns `$18.40` into `$13.40`, or a blurry tax line gets skipped. Even worse, if you ask the same model to both *read* the receipt and *add up* the numbers, it may smooth over its own reading mistake so the final total looks plausible.

Treat multimodal extraction like a fast data-entry clerk: ask it to transcribe **exactly what it sees** into a strict JSON schema, and let plain code check the math.

---

## 2. Handling Photos, Scanned PDFs & Voice Transcripts

Different input types fail in predictable ways, so your preprocessing and prompt design should match the medium:

| Input Type | Common Failure Modes | Practical Pipeline Fix |
| :--- | :--- | :--- |
| **Receipt / ID photos** | Glare, cropped corners, rotated text, misread decimals | Check resolution/blur first; extract values in **integer cents** (`1840`, not `$18.40`); ask for an explicit `unreadable_fields[]` list |
| **Scanned multi-page PDFs** | Tables split across pages, headers repeating, lost page numbers | Process page-by-page (or small page batches) with explicit `page_number` citations so every extracted claim points back to a source page |
| **Voice / audio transcripts** | Homophones (*"write off"* vs. *"right off"*), filler words, dropped speaker turns | Pass a short domain glossary (product names, acronyms) and keep timestamps/speaker labels intact for auditability |

> **Quick Check:** Never force a model to guess a smudged digit. Explicitly allow `null` plus a `needs_human_review: true` flag when text is cropped or illegible.

---

## 3. Pairing Extraction with Deterministic Math & Diff Checks

The strongest multimodal pipelines follow a **two-stage verify pattern**: AI extracts structured facts; deterministic code verifies internal consistency.

```text
[Receipt Photo / Scanned PDF]
        |
        v
[Vision Model: Extract Strictly]
  -> line_items: [{ name: "Filter", cents: 1200 }, { name: "Paper", cents: 640 }]
  -> tax_cents: 147
  -> total_cents: 1987
        |
        v
[Plain Code Verifier]
  -> sum(line_items) + tax_cents = 1200 + 640 + 147 = 1987
  -> matches printed total_cents (1987)?
        |
        +-- YES --> [Auto-Approve / Save Verified Record]
        +-- NO  --> [Flag Mismatch (delta != 0) + Route to Human Review]
```

### Beyond Math: Diff Verification for Document Edits

When an AI converts, cleans up, or updates a document (such as turning a PDF policy into Markdown or drafting a contract redline), run a **deterministic text or field diff** against the original extracted text:

- **Numbers & dates check:** Extract all dollar amounts, percentages, and dates from both source and output in code and confirm none were silently dropped or altered.
- **Line-level diff:** Present exact additions and deletions to the reviewer instead of making them re-read a 10-page document by eye.

---

## 4. Confidence Routing & Human-Friendly Review

Not every failed check means your pipeline is broken—it means your safety net worked. When deterministic verification flags a discrepancy (`subtotal + tax != total`, missing signature, or conflicting dates across page 1 and page 4):

1. **Preserve evidence:** Attach the cropped image or exact page number alongside the extracted JSON.
2. **Highlight the gap:** Show the reviewer *"Sum of items ($18.40) + tax ($1.47) = $19.87, printed total read as $19.37"* so they can fix one digit in 5 seconds.
3. **Log failure patterns:** Track which vendors, document layouts, or camera angles trigger mismatches most often so you can refine preprocessing.

---

## 5. Certification Check-In
> **Key Principle:** Never rely on a multimodal model to silently reconcile its own reading errors—extract structured fields (with integer cents and source page numbers), allow `null` for illegible spots, verify totals and edits using deterministic math or diff code, and route mismatches to human review.
