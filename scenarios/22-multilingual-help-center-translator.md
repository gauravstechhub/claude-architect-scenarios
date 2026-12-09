# Scenario 22: Glossary-Locked Help Center Translator

**Architecture Pattern:** Glossary Grounding + Placeholder Check  
**Difficulty:** Intermediate  
**Core Concepts:** Terminology Lock, Code-Verified Placeholders, Format Preservation, Bounded Repair Loop

---

## 1. The Real-World Problem

Support teams want help-center articles translated into Spanish, German, and Japanese without hiring a slow manual agency for every small UI update. Unfortunately, raw AI translation often breaks articles in two subtle ways: it translates locked brand or button names (turning `"Workspace Settings"` into three different phrases across one page) and accidentally alters code placeholders like `{first_name}` or `%s`, crashing the help portal at render time.

## 2. Plain-English Architectural Goal

Feed the translator a **strict per-language glossary** extracted for only the terms in the current article, then run **deterministic code checks** after translation to verify every placeholder variable, URL, and Markdown link survived untouched before publishing.

## 3. Step-by-Step Workflow Breakdown

```text
[English Help Article (Markdown)]
      │
      ▼
[1. Glossary & Token Scanner (Code)]  ──► Extracts {vars}, URLs & matching glossary terms
      │
      ▼
[2. Grounded Translator (AI)]         ──► Translates prose while locking glossary & tags
      │
      ▼
[3. Placeholder & Link Validator (Code)]
      │
      ├── All Variables & URLs Match ─────► [Ready for Bilingual Review / Publish]
      │
      └── Missing/Altered {var} or Term ──► [1 Targeted Repair Pass] ──► Still off? [Flag Editor]
```

## 4. How Glossary Grounding and Code Validation Work Together

| Check | Handled By | Why |
| :--- | :--- | :--- |
| Pulling only the 8 glossary terms present in this article | Deterministic Code | Avoids bloating the prompt with a 2,000-row dictionary |
| Translating explanations naturally for local readers | AI Model | Preserves friendly tone and idiomatic grammar |
| Ensuring `{order_id}` and `%s` match the source count & spelling | Deterministic Code | Zero-error protection against broken UI templates |
| Checking that `https://...` help links were not altered | Deterministic Code | Prevents dead 404 links in translated docs |

## 5. Structured Output Contract

```json
{
  "article_id": "HC-204",
  "source_locale": "en-US",
  "target_locale": "es-ES",
  "glossary_terms_enforced": [
    { "source": "Workspace", "locked_target": "Espacio de trabajo" },
    { "source": "Billing Owner", "locked_target": "Titular de facturación" }
  ],
  "validation": {
    "placeholders_match": true,
    "markdown_links_match": true,
    "glossary_violations": []
  },
  "translated_markdown": "## Restablecer tu Espacio de trabajo\nHola, {first_name}..."
}
```

*Tip:* Keep **non-translatable UI button labels** inside backticks or glossary locks so users see the exact text shown on their screen.

## 6. Guardrails & Failure Handling

- **Exact Placeholder Diff:** Code extracts all `{...}`, `{{...}}`, and `%s` tokens via regex before and after translation. If `{order_id}` becomes `{id_pedido}`, the validator rejects the output immediately.
- **Single Repair Attempt:** When a placeholder or locked term drifts, code sends back the exact diff (*"Missing `{order_id}` in paragraph 2"*) for one repair pass before flagging a human localization editor.
- **Locale-Filtered Glossary:** Only glossary entries matching the current article and target language are injected into context, keeping token usage lean and accuracy high.

## 7. Key Architect Takeaway

> High-quality localization isn't one big prompt—it's **selective glossary grounding** paired with **deterministic syntax checks** so translated articles never break production templates.
