# Scenario 02: Research Paper Summarizer

**Architecture Pattern:** Prompt Chaining (Map-Reduce Pipeline)  
**Difficulty:** Beginner  
**Core Concepts:** Deterministic Pre-Processing, Prompt Chaining, Structured Extraction, Citation Gates

---

## 1. The Real-World Problem

Beginners often dump an entire 30-page PDF into a single prompt saying: *"Summarize this paper and list all key numbers."* Because the model is asked to read, filter, synthesize, and fact-check in one giant pass, important caveats get dropped and statistics sometimes get blended across experiments.

## 2. Plain-English Architectural Goal

Turn one overloaded prompt into a **predictable 4-step assembly line** where each step has one clear job—and where every statistic must carry a verbatim quote from the paper.

## 3. Step-by-Step Workflow Breakdown

```text
[PDF Paper]
     │
     ▼
[1. Code-Based Section Splitter] ──► Splits by headings (Abstract, Methods, Results)
     │
     ▼
[2. Section Extractor (Map)]     ──► Extracts claims + exact quotes per section
     │
     ▼
[3. Plain-English Writer (Reduce)] ─► Synthesizes structured extracts into 1 brief
     │
     ▼
[4. Citation Audit Gate]         ──► Confirms every number matches an extracted quote
```

### Why Prompt Chaining Beats One Giant Prompt
- **Easier to debug:** If the numbers are wrong, fix Step 2. If the tone is too academic, fix Step 3.
- **Higher accuracy:** Each step gets a shorter, cleaner set of instructions.
- **Cheaper retries:** If one section fails parsing, you only retry that single section—not the whole paper.

## 4. What Data Moves Between Steps

Using a simple structured format between steps acts like a contract:

```json
{
  "section": "Results (pp. 7–9)",
  "key_claims": [
    {
      "claim": "Response latency dropped by 34% after caching frequent queries.",
      "exact_quote": "Enabling semantic query caching reduced median latency by 34% (p. 8).",
      "confidence": "high"
    }
  ],
  "limitations_noted": ["Tested only on English support tickets."]
}
```

## 5. Guardrails & Failure Handling

- **Garbled Tables / Bad OCR:** Instruct Step 2 to mark unreadable figures as `confidence: "low"` rather than inventing plausible numbers.
- **Mandatory Limitations Section:** Research briefs must always include a "Caveats & Limitations" block so readers never mistake early lab results for universal truth.
- **No Unquoted Statistics:** Step 4 strips or flags any percentage that does not trace back to an `exact_quote`.

## 6. Key Architect Takeaway

> Whenever a task feels too big for one prompt, **decompose it into a fixed Prompt Chain**. Use plain code for mechanical splitting, AI for comprehension, and a verification gate before publishing.
