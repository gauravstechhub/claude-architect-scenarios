# Scenario 45: Multi-Tenant Workspace Search with ACLs

**Architecture Pattern:** Pre-Retrieval Permission Filter + Scoped Citations  
**Difficulty:** Foundations Exam  
**Core Concepts:** Access-Control Lists (ACLs), Pre-Retrieval Filtering, Tenant Isolation, Cross-Tenant Leak Prevention

---

## 1. The Real-World Problem

In a shared B2B workspace, Engineering, HR, Finance, and multiple customer accounts all store documents inside the same vector index. Suppose a junior contractor asks the AI assistant: *"What were the Q3 executive salary adjustments?"*

If the search engine retrieves confidential HR chunks first and relies on a system prompt (*"Only reveal documents the user is allowed to see"*), two disasters happen:
1. Sensitive HR numbers enter the model's context window, where a clever follow-up question can coax them out.
2. Even when the model refuses, retrieval slots are wasted on unauthorized files, pushing out documents the user actually has permission to read.

## 2. Plain-English Architectural Goal

Never ask an LLM to enforce security boundaries. Verify the user's identity and group memberships in deterministic backend code first, attach an **Access-Control List (ACL) filter directly inside the database query**, and only hand the model chunks the user is already cleared to read.

## 3. Step-by-Step Workflow Breakdown

```text
[User Question + Signed Auth Session]
      │
      ▼
[1. Identity & Group Lookup (Code)] ──► Resolves verified tenant_id + role/team ACL tags
      │
      ▼
[2. ACL-Filtered DB Search (Tool)]   ──► Vector + keyword query WITH WHERE tenant_id AND acl_match
      │
      ▼
[3. Authorized Context Assembly]     ──► Only permitted chunks enter model prompt (max 5)
      │
      ▼
[4. Grounded Answer + Scoped Citations] ──► Cites permitted doc IDs, or states "No accessible matches"
```

## 4. Why "Pre-Retrieval Filtering" Beats Post-Retrieval Redaction

Where you place the permission check determines whether data leakage is structurally impossible or merely discouraged:

| Security Layer | Where Check Runs | Can Secret Data Leak Into Context? |
| :--- | :--- | :--- |
| Prompt-level instruction | Inside LLM reasoning | Yes — prompt injection or subtle hints can leak it |
| Post-retrieval code filter | After vector search, before LLM | Context slots wasted; top-K may return 0 usable docs |
| **Pre-retrieval DB query filter** | **Inside database index query** | **No — unauthorized chunks are never fetched** |

## 5. Structured Retrieval Filter Contract

Every query sent to the search backend includes deterministic security metadata extracted from the authenticated session—never from user prompt text:

```json
{
  "query_text": "Q3 onboarding timeline and hardware policy",
  "auth_context": {
    "tenant_id": "org_northwind",
    "user_id": "usr_419",
    "allowed_groups": ["all_staff", "eng_platform"]
  },
  "db_filter": {
    "tenant_id": "org_northwind",
    "acl_groups_any": ["all_staff", "eng_platform"],
    "visibility_not": "restricted_hr"
  },
  "top_k": 5
}
```

## 6. Guardrails & Failure Handling

- **Never Trust User-Supplied Tenant IDs:** Derive `tenant_id` and `allowed_groups` exclusively from a verified server-side auth token, never from what the user types in chat.
- **Zero-Result Transparency:** If the user asks about a topic that exists only in restricted HR files, the filtered query returns 0 chunks; the assistant honestly states *"I found no accessible documents matching your query"* without confirming that restricted files exist.
- **Citation Scope Verification:** Before returning the final answer, deterministic code checks that every cited `doc_id` came from the authorized retrieved chunk list.

## 7. Key Architect Takeaway

> An LLM is not a security boundary. Enforce multi-tenant permissions **inside the database query before retrieval**, so unauthorized text never enters the context window.
