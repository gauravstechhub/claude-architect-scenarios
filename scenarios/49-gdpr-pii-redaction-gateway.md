# Scenario 49: Pre-Model PII Redaction & Re-Hydration Gateway

**Architecture Pattern:** Deterministic Tokenizer + Reversible Placeholder Map  
**Difficulty:** Foundations Exam  
**Core Concepts:** Privacy by Design, PII Redaction, Local State Mapping, Zero-Trust Model Boundaries

---

## 1. The Real-World Problem

Customer support, healthcare, and legal teams want AI help drafting replies—but user messages routinely include sensitive Personally Identifiable Information (PII): email addresses, phone numbers, Social Security Numbers, or bank account IDs.

Compliance rules (like GDPR or internal data-governance policies) often forbid sending raw customer PII to external model endpoints. Yet if you simply black out the data (`[REDACTED]`), the drafted reply loses personalization and forces staff to manually hunt down and paste back every email or order reference.

## 2. Plain-English Architectural Goal

Place a **deterministic privacy gateway** in front of the model: swap sensitive values for typed placeholders (`[EMAIL_1]`, `[PHONE_1]`, `[ACCT_1]`) in local code before calling the AI, let the model draft using those clean tokens, and **re-hydrate the real values locally** before returning the response inside your trusted boundary.

## 3. Step-by-Step Workflow Breakdown

```text
[Raw Customer Message with PII]
      │
      ▼
[1. Deterministic PII Scanner (Code)] ──► Detects emails, SSNs, phones, & account IDs locally
      │
      ▼
[2. Tokenization & Vault Map (Code)]  ──► Replaces with [EMAIL_1], [ACCT_1]; stores map in memory
      │
      ▼
[3. External AI Drafting Call]        ──► Sees zero real PII; writes reply using [EMAIL_1]
      │
      ▼
[4. Output Token Check & Re-Hydrate]  ──► Verifies valid tokens & restores real values locally
      │
      ▼
[Personalized Final Draft (Inside Trusted Boundary)]
```

## 4. Why "Deterministic Tokenization" Outperforms Prompt-Only Privacy

Asking an AI model *"Please do not remember or repeat the customer's SSN"* fails the moment raw PII crosses the network:

| Privacy Approach | Does Raw PII Leave Your Server? | Output Usable Without Manual Edits? |
| :--- | :--- | :--- |
| Prompt rule (*"Ignore sensitive numbers"*) | Yes — raw PII already sent in request | Partially |
| Irreversible `[REDACTED]` scrubbing | No | No — staff must re-insert every detail |
| **Typed placeholders + local re-hydration** | **No — model only sees `[EMAIL_1]`** | **Yes — real values restored cleanly locally** |

## 5. Structured Placeholder Mapping Contract

The token map stays strictly in local ephemeral memory (never sent to the model or written to unencrypted logs):

```json
{
  "request_id": "req-7741",
  "sanitized_prompt_for_model": "Customer [NAME_1] ([EMAIL_1]) asks about transfer from [ACCT_1].",
  "local_ephemeral_map": {
    "[NAME_1]": "Maya Lin",
    "[EMAIL_1]": "maya.lin@example.org",
    "[ACCT_1]": "CHK-4490-8812"
  },
  "model_draft": "Hi [NAME_1], we confirmed your transfer from [ACCT_1] and sent a receipt to [EMAIL_1].",
  "rehydrated_output": "Hi Maya Lin, we confirmed your transfer from CHK-4490-8812 and sent a receipt to maya.lin@example.org."
}
```

## 6. Guardrails & Failure Handling

- **Layered Detection (Regex + NER):** Combine strict regex rules (emails, SSNs, credit cards) with a lightweight local entity detector for names and addresses; if uncertain, mask conservatively.
- **Unmapped Token Guard:** Before delivering the final response, code scans the model draft for any hallucinated or mangled placeholder (e.g., `[EMAIL_2]` when only `[EMAIL_1]` exists) and routes to human review instead of sending broken placeholders to a customer.
- **Ephemeral Map Expiry:** Discard `local_ephemeral_map` immediately after the request completes so sensitive values are never cached in prompt logs.

## 7. Key Architect Takeaway

> Protect sensitive data **before the API boundary**. Typed local placeholders keep external models completely blind to PII while delivering fully personalized outputs back home.
