# Scenario 38: Web Accessibility & Alt-Text Auditor

**Architecture Pattern:** DOM Scanner + Multimodal Caption Evaluator  
**Difficulty:** Beginner  
**Core Concepts:** Deterministic Pre-Scanning, Multimodal Vision, WCAG Criteria, Human-in-the-Loop Approval

---

## 1. The Real-World Problem

Many websites fail basic accessibility standards because images either have no `alt` attribute at all or use useless placeholder text like `alt="image1.png"`, `alt="banner"`, or `alt="photo"`. Screen-reader users are left guessing what a product photo, chart, or button actually shows, while busy content teams don't have time to manually inspect hundreds of pages.

## 2. Plain-English Architectural Goal

Use **plain HTML scanner code** to locate every image with missing or low-quality `alt` text, send **only those flagged images** to a vision-capable model to inspect what is actually in the picture, and score/draft WCAG-friendly captions for an editor to approve in one click.

## 3. Step-by-Step Workflow Breakdown

```text
[Webpage HTML + Image Assets]
             │
             ▼
[1. DOM Alt-Text Scanner (Code)] ──► Finds missing alt="", filenames ("IMG_04.jpg"), or >150 char walls
             │
             ▼
[2. Context & Image Loader (Tool)]──► Pairs flagged image + surrounding heading/caption text
             │
             ▼
[3. Vision Inspection & WCAG Check (AI)] ──► Evaluates decorative vs. informative + drafts concise alt text
             │
             ▼
[4. Length & Clarity Gate (Code)] ──► Ensures draft <= 125 chars and bans "image of / picture of"
             │
             ▼
[5. Editor Review Queue] ──► Side-by-side preview: old alt vs. suggested alt + Approve/Edit button
```

## 4. Why "Scanner + Vision" Beats Sending Whole Pages to AI

| Step | Handled By | Why It Works Better |
| :--- | :--- | :--- |
| Finding every `<img>` tag and checking empty or filename `alt` attributes | Deterministic DOM Scanner | Instant, free, and 100% accurate across 1,000+ pages |
| Deciding if an image is purely decorative (`alt=""`) vs. meaningful | AI Vision + Page Context | Understands whether a divider swirl adds info or a chart conveys data |
| Enforcing character limits and banning filler phrases (*"photo of..."*) | Deterministic Lint Rule | Guarantees clean screen-reader pacing without relying on prompt luck |
| Approving final brand/product phrasing | Human Content Editor | Catches subtle product model names or campaign context |

## 5. Structured Output Contract

```json
{
  "page_url": "/pricing",
  "element_selector": "img.hero-comparison-chart",
  "current_alt": "chart_final_v2.png",
  "audit_issue": "Filename placeholder used instead of descriptive alt text",
  "image_role": "informative",
  "suggested_alt": "Bar chart comparing Starter ($19/mo) and Pro ($49/mo) plan storage limits.",
  "char_count": 74,
  "wcag_checks": {
    "avoids_filename": true,
    "avoids_redundant_prefix": true,
    "under_125_chars": true
  },
  "review_status": "Pending Editor Approval"
}
```

## 6. Guardrails & Failure Handling

- **Context-Aware Captions:** Passing the nearest heading and button label helps the vision model avoid vague captions (*"A button"*) and write meaningful ones (*"Download 2026 Annual Report PDF"*).
- **Decorative Image Distinction:** Background flourishes or spacer icons are flagged as `decorative` (`alt=""`) rather than cluttering screen readers with *"blue wavy line."*
- **Broken Image Fallback:** If an image URL returns `404` or fails to load, the workflow logs `Asset Unreachable — Fix Image Link` instead of guessing from the filename.

## 7. Key Architect Takeaway

> Use **code to find the needle** (missing or generic `alt` attributes across HTML) and **multimodal AI only on the flagged images**—giving editors fast, WCAG-compliant drafts to approve.
