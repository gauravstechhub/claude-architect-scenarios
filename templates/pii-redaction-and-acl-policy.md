# Template: PII Redaction & ACL Policy

Telling a model *"never share one customer's data with another"* is **not** an access control boundary. Privacy and multi-tenant isolation must be enforced **deterministically in application code** before retrieval queries run and before sensitive text ever leaves your server for a model API.

---

## 1. Pre-Model PII Placeholder Masking Matrix

Run deterministic masking middleware (regex + verified entity rules) **before** sending text to the LLM. Replace sensitive values with numbered, type-safe placeholders:

| Data Type | Raw Example (Never Send) | Placeholder Sent to Model | Reversible Map Needed? |
| :--- | :--- | :--- | :--- |
| **Person Name** | `Jordan Patel` | `[PERSON_1]` | Yes (if final reply addresses user) |
| **Email Address** | `jordan@example.com` | `[EMAIL_1]` | Yes (if displaying back to owner) |
| **Phone Number** | `+1-555-014-8821` | `[PHONE_1]` | Rarely — usually keep masked |
| **SSN / National ID** | `123-45-6789` | `[REDACTED_GOV_ID]` | **Never** — permanently strip |
| **Payment Card / Bank** | `4111-XXXX-XXXX-1111` | `[REDACTED_PAYMENT]` | **Never** — permanently strip |
| **Street Address** | `742 Evergreen Terrace` | `[ADDRESS_1]` | Only for authorized shipping UI |
| **Auth Tokens / API Keys** | `sk-live-99a8b7...` | `[REDACTED_SECRET]` | **Never** — drop & alert security |

> **Rule of Thumb:** If the AI step does not strictly need a real value to reason (e.g., summarizing a support thread or classifying intent), **mask it permanently**.

---

## 2. Masking & Re-Hydration Flow (Code Boundary)

```text
[ Raw Input ]
      |
      v
[ Deterministic Redactor ] ---> Stores { "[EMAIL_1]": "jordan@example.com" }
      |                         in short-lived, request-scoped server memory
      | (masked text only)
      v
[ LLM API Call ] --------> Model reasons using "[PERSON_1]" and "[EMAIL_1]"
      |                    (zero raw PII enters model context or vendor logs)
      v
[ Deterministic ACL Check + Re-Hydrator ]
      |  - Verifies caller owns the record before restoring placeholders
      v
[ Authorized Output ]  (Never re-hydrate into shared logs or eval datasets)
```

---

## 3. Pre-Retrieval Tenant & Role ACL Matrix

Enforce tenant and role permissions **inside the database/vector query filter before top-K retrieval**—never retrieve cross-tenant documents and ask the model to "ignore" unauthorized ones:

| Caller Role | Mandatory Query Filter (Enforced in Code) | Document Sensitivity Allowed | Cross-Tenant Policy |
| :--- | :--- | :--- | :--- |
| **End Customer** | `tenant_id == auth.tenant_id AND owner_id == auth.user_id` | `customer_public`, `own_tickets` | Hard-blocked at DB/vector index level |
| **Support Agent** | `tenant_id == assigned_tenant AND role_level >= doc.min_role` | `internal_kb`, `assigned_tickets` | Blocked unless explicitly assigned |
| **Org Admin** | `tenant_id == auth.tenant_id` | `internal_kb`, `org_reports` | Blocked across other customer orgs |
| **Background Eval Job** | `dataset_visibility == "anonymized_only"` | Redacted fixtures only | Zero production PII permitted |

### Mandatory Retrieval Rules
1. **Derive `tenant_id` from verified auth tokens (JWT/session)**—never accept `tenant_id` from a model-generated tool argument or user chat message.
2. **Pre-filter before similarity ranking:** Pass metadata filters (`tenant_id`, `role_tags`) directly into the vector/SQL search query so unauthorized chunks never enter the top-K context window.
3. **Fail closed:** If `auth.tenant_id` or `auth.user_id` is missing or invalid, abort the retrieval call immediately with `403 Forbidden`.

---

## 4. Log, Trace & Cache Retention Policy

| Storage Surface | Allowed Content | Raw PII Permitted? | Retention Window & Rule |
| :--- | :--- | :--- | :--- |
| **Application & Error Logs** | `request_id`, `error_code`, latency, token counts | **No** | `30 days`; scrub request/response bodies before logging |
| **LLM Eval & Debug Traces** | Masked prompt/output (`[EMAIL_1]`), scores | **No** | `90 days`; run PII scanner before saving to eval store |
| **Re-Hydration Placeholder Map** | Ephemeral `{placeholder: raw_value}` lookup | Yes (in memory only) | **Request lifetime only** (TTL <= 5 min; never written to disk) |
| **Prompt Cache (Static Prefix)** | Generic instructions, public taxonomy, few-shot fakes | **No** | Never put user-specific or tenant-specific data in shared cached prefixes |

---

## 5. Privacy & ACL Checklist (Exam & Production Check)
- [ ] Does deterministic middleware mask PII into placeholders **before** any text reaches the model API?
- [ ] Are high-risk fields (SSNs, payment numbers, API keys) **permanently stripped** rather than stored in a re-hydration map?
- [ ] Are `tenant_id` and `role` filters derived from verified auth sessions and applied **pre-retrieval** (never post-filtered by the LLM)?
- [ ] Are shared prompt caches and eval traces guaranteed free of customer-specific or tenant-specific PII?
- [ ] Does the re-hydration map live strictly in short-lived memory and expire immediately when the request ends?
