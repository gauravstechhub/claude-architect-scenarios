# Scenario 18: Home Appliance & Maintenance Guide

**Architecture Pattern:** Multimodal Diagnostics + Safety Escalation Gate  
**Difficulty:** Intermediate  
**Core Concepts:** Multimodal Input, Safety Circuit Breakers, Official Manual Grounding, Deterministic Halts

---

## 1. The Real-World Problem

When a dishwasher flashes `E24` or a furnace makes a clicking sound, homeowners snap a photo of the sticker or display and ask an AI how to fix it. The danger? Generic troubleshooting advice can mix up model numbers—or worse, walk a beginner through opening a live electrical panel or testing a gas valve when the only safe move is shutting power off and calling a licensed technician.

## 2. Plain-English Architectural Goal

Use vision to read the **exact appliance model number and error code**, retrieve **official manufacturer manual steps**, and enforce a **hard safety escalation gate** that immediately halts DIY steps whenever gas, burning smells, sparking, or high-voltage hazards appear.

## 3. Step-by-Step Workflow Breakdown

```text
[Symptom Description + Appliance Sticker/Error Photo]
         │
         ▼
[1. Safety Keyword & Hazard Gate] ──► Gas smell / sparks / breaker trip? -> IMMEDIATE HALT
         │ (Safe to inspect)
         ▼
[2. Vision Label Reader (AI)]     ──► Extracts Brand, Model #, Serial, & Error Code
         │
         ▼
[3. Official Manual Lookup]       ──► Fetches exact model troubleshooting section
         │
         ▼
[4. Safe-Step Guide (AI)]         ──► Explains beginner-safe checks (filter, reset, hose)
         │
         ▼
[5. Actionable Repair Card]       ──► Clear steps + "When to Call a Pro" stop point
```

### Why Each Step Matters
- **Safety Keyword & Hazard Gate:** Runs *before* any repair guidance. Deterministic rules plus a safety classifier catch gas odors, scorch marks, standing water near outlets, or tripped main breakers and replace DIY instructions with emergency shutoff steps.
- **Vision Label Reader:** Reads tiny model plates cleanly—asking the user to confirm blurred characters rather than guessing `WFW5620HW` vs. `WFW6620HW`.
- **Official Manual Lookup:** Grounds error codes in the manufacturer's actual documentation, because `E4` means a drain issue on one brand and a heater fault on another.

## 4. Safety & Escalation Matrix

| Signal Detected | Action Taken | DIY Steps Allowed? |
| :--- | :--- | :--- |
| Gas smell, hiss, carbon monoxide alarm | Evacuate, do not flip switches, call gas utility / 911 | **No (Hard Halt)** |
| Burning smell, smoke, scorch marks, sparks | Turn off breaker from safe dry area, call electrician | **No (Hard Halt)** |
| Blurry model plate or unknown error code | Ask user for clearer photo or manual confirmation | **Paused until confirmed** |
| Standard user-serviceable code (e.g., clogged filter) | Show official manual cleaning/reset steps | **Yes (with unplug reminder)** |

## 5. Starter System Prompt (Plain-English Blueprint)

```markdown
You are a safety-first home maintenance assistant helping a homeowner diagnose an appliance issue.

Rules:
1. SAFETY FIRST: If <user_report> or <photo_observations> show gas odors, smoke, sparks, melted wiring, or water near live power, STOP immediately and output emergency shutoff/professional escalation steps only.
2. Read the exact Brand, Model Number, and Error Code from the image. If any character is blurry, ask the user to confirm before looking up steps.
3. Base troubleshooting ONLY on <official_manual_excerpts>. Cite the manual page.
4. Limit DIY guidance to non-invasive checks (power unplug, filter clean, drain hose kink, reset). Never advise bypassing safety switches or opening sealed gas/refrigerant/high-voltage assemblies.
```

## 6. Guardrails & Failure Handling

- **Deterministic Hazard Short-Circuit:** Code scans user text for high-risk triggers (`gas`, `rotten egg`, `smoke`, `spark`, `burnt`, `shock`) and routes straight to a verified safety response—never letting a helpful model improvise a workaround.
- **Model Confirmation Step:** When vision confidence on a model digit is low, the UI asks *"I read Model `DW80R5060US`—does that match your sticker?"* before retrieving repair steps.
- **Explicit Pro-Escalation Boundary:** Every troubleshooting card ends with a clear stop condition (*"If cleaning the drain filter does not clear E24, stop here and schedule appliance service."*).

## 7. Key Architect Takeaway

> Whenever physical safety is involved, **safety gates must run first and bypass normal generation**. Combine multimodal convenience with hard circuit breakers that know when to stop.
