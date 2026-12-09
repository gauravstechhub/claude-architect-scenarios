# Scenario 37: Pre-Visit Patient Intake Organizer

**Architecture Pattern:** Structured Intake + Zero-Diagnosis Guardrail  
**Difficulty:** Foundations Exam  
**Core Concepts:** Safety Guardrails, Deterministic Red-Flag Routing, Structured Summarization, Scope Boundaries

---

## 1. The Real-World Problem

Before a clinic appointment, patients often type long, rambling portal messages describing symptoms, past surgeries, and half-remembered medication names. Clinicians only have a few minutes to prepare, yet using a general AI assistant introduces severe safety risks if the model accidentally offers medical diagnoses, recommends dosage changes, or calmly summarizes an emergency symptom that needed immediate 911 care.

## 2. Plain-English Architectural Goal

Act strictly as an **administrative scribe, never a doctor**: route emergency red-flag symptoms immediately via deterministic rules, organize the patient's own words into a clean clinician-ready timeline, and block any diagnostic or treatment advice from reaching the patient.

## 3. Step-by-Step Workflow Breakdown

```text
[Patient Pre-Visit Message / Form]
               │
               ▼
[1. Emergency Red-Flag Screen (Code + Classifier)]
               │
               ├── Urgent Symptom (e.g., chest pain, trouble breathing)
               │      └──► [Immediate Emergency Banner: Call 911 / Urgent Nurse Line]
               │
               └── Non-Urgent Intake
                      │
                      ▼
[2. Structured Intake Extractor (AI)] ──► Organizes timeline, meds, allergies (patient words only)
                      │
                      ▼
[3. Zero-Diagnosis Policy Gate (Tool + AI)] ──► Blocks diagnoses, prescriptions, or risk scores
                      │
                      ▼
[4. Dual Output] ──► (a) Clinician Chart Prep Card   (b) Neutral Patient Confirmation
```

## 4. Safety & Role Separation Matrix

| Allowed Actions | Strictly Prohibited Actions | How Enforced |
| :--- | :--- | :--- |
| Group symptoms by onset date and duration | Suggesting a condition (*"Sounds like migraine"*) | Output schema has no `diagnosis` field + policy gate |
| List patient-reported medications & unclear dosages | Recommending starting, stopping, or changing meds | Regex + secondary safety check before patient display |
| Surface questions the patient wants to ask | Reassuring a patient that a symptom is harmless | Patient-facing reply uses fixed neutral templates |
| Trigger immediate emergency instructions | Waiting in a normal queue when red flags appear | Deterministic keyword + high-sensitivity triage pre-check |

## 5. Structured Output Contract

```json
{
  "intake_id": "INT-44091",
  "red_flag_triggered": false,
  "chief_complaint_quote": "Dull pain in right knee when climbing stairs for 3 weeks",
  "symptom_timeline": [
    { "timeframe": "3 weeks ago", "detail": "Noticed ache after weekend hike" },
    { "timeframe": "This week", "detail": "Mild stiffness in mornings, no swelling reported" }
  ],
  "medications_reported": [
    { "name": "Ibuprofen", "dose_status": "Unclear — patient wrote 'a couple pills sometimes'" }
  ],
  "allergies_reported": ["Penicillin (rash)"],
  "patient_questions_for_visit": [
    "Ask whether physical therapy is recommended before an X-ray"
  ],
  "clarifications_needed_at_checkin": [
    "Confirm exact Ibuprofen dosage and frequency"
  ]
}
```

## 6. Guardrails & Failure Handling

- **Emergency Pre-Gate Runs First:** High-sensitivity red-flag checks (chest pressure, sudden weakness, severe shortness of breath, suicidal ideation) run before normal summarization and immediately display fixed emergency guidance.
- **No Silent Inference:** If a patient writes *"took blue pill for blood pressure,"* the organizer records `Unclear — clarify at check-in` instead of guessing a drug name.
- **Neutral Patient Echo:** The patient only sees a confirmation of what was recorded (*"We shared your notes with Dr. Patel's team"*), preventing any model phrasing from sounding like clinical reassurance.

## 7. Key Architect Takeaway

> In healthcare-adjacent tools, **scope restriction is your primary safety architecture**. Separate emergency routing from intake organization, omit diagnostic fields from your schema, and never let free-form medical advice reach patients.
