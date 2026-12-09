import scenario01Md from '../../scenarios/01-personal-study-assistant.md?raw';
import scenario02Md from '../../scenarios/02-research-paper-summarizer.md?raw';
import scenario03Md from '../../scenarios/03-smart-task-and-day-planner.md?raw';
import scenario04Md from '../../scenarios/04-customer-support-triage-router.md?raw';
import scenario05Md from '../../scenarios/05-meeting-notes-to-action-items.md?raw';
import scenario06Md from '../../scenarios/06-personal-finance-receipt-auditor.md?raw';

import type { RepoFile } from '../types';

export const SCENARIO_FILES: RepoFile[] = [
  {
    id: 'scenario-01',
    path: 'scenarios/01-personal-study-assistant.md',
    folder: 'scenarios',
    title: '01. Personal Study Assistant',
    summary:
      'Turns messy class notes and PDFs into grounded explanations, practice quizzes, and weak-spot tracking without making up facts.',
    difficulty: 'Beginner',
    readMinutes: 6,
    topics: ['Retrieval Grounding', 'Context Budgeting', 'Adaptive Quizzes'],
    scenario: {
      pattern: 'Augmented LLM + Retrieval Loop',
      contextBudgetMax: 8000,
      whyThisPattern:
        'A single focused model call paired with selective retrieval keeps answers grounded in the learner’s own notes without needing complex multi-agent overhead.',
      avoidPitfall:
        'Pasting an entire 200-page textbook into every chat turn bloats context, increases cost, and causes the model to miss specific definitions.',
      steps: [
        {
          id: 'study-1',
          label: 'Learner Question',
          shortRole: 'Captures topic & study goal',
          kind: 'input',
          plainEnglish:
            'The student asks a focused question (for example, "Quiz me on TCP vs. UDP from Lecture 4") along with their current comfort level.',
          contextIn: 'Raw user prompt + selected course folder name',
          contextOut: 'Structured study intent: { topic, mode: "quiz", difficulty: "beginner" }',
          contextTokens: 320,
          architectConcept: 'Intent Framing',
          guardrailNote:
            'Prompt instructions keep the assistant scoped to the uploaded course materials instead of drifting into unrelated web trivia.',
        },
        {
          id: 'study-2',
          label: 'Note Retriever',
          shortRole: 'Finds top 4 relevant excerpts',
          kind: 'context',
          plainEnglish:
            'Instead of stuffing every lecture into the prompt, a lightweight search tool pulls only the 3–5 paragraphs that match the student’s question, keeping source titles attached.',
          contextIn: 'Search query derived from learner question',
          contextOut: '4 ranked note chunks with file name & page numbers',
          contextTokens: 2450,
          architectConcept: 'Selective Context Management',
          guardrailNote:
            'Hard cap of 4 chunks prevents context overflow and keeps irrelevant lectures out of the reasoning window.',
        },
        {
          id: 'study-3',
          label: 'Tutor Reasoning',
          shortRole: 'Drafts grounded explanation or question',
          kind: 'model',
          plainEnglish:
            'The model reads the retrieved excerpts and system prompt rules: explain in plain English, cite the exact lecture slide, and ask one check-for-understanding question at a time.',
          contextIn: 'System prompt + 4 cited note chunks + last 4 turns of study history',
          contextOut: 'Cited explanation + 1 targeted practice question',
          contextTokens: 3680,
          architectConcept: 'Grounded Generation & Citation Policy',
          guardrailNote:
            'Explicit "Say I could not find this in your notes" rule stops hallucinated exam facts.',
        },
        {
          id: 'study-4',
          label: 'Answer Check Gate',
          shortRole: 'Evaluates learner reply & updates mastery',
          kind: 'gate',
          plainEnglish:
            'When the student answers, the assistant checks their reasoning against the source excerpt, gives a gentle hint if they missed a step, and logs the topic as Needs Review or Mastered.',
          contextIn: 'Student answer + original source excerpt',
          contextOut: 'Feedback note + mastery status update',
          contextTokens: 4210,
          architectConcept: 'Structured State Tracking',
          guardrailNote:
            'Only a compact mastery summary (50 tokens) carries into future sessions—not the full raw transcript.',
        },
        {
          id: 'study-5',
          label: 'Study Summary',
          shortRole: 'Delivers cited feedback & next step',
          kind: 'output',
          plainEnglish:
            'The student sees a clear explanation, a direct citation to Lecture 4 Slide 12, and a tailored follow-up question focused on their weak area.',
          contextIn: 'Validated response + mastery snapshot',
          contextOut: 'Clean study card with source references',
          contextTokens: 4650,
          architectConcept: 'Predictable User Experience',
          guardrailNote:
            'Every factual claim displays its matching note reference so learners can verify accuracy in seconds.',
        },
      ],
      failureSimulation: {
        title: 'Question asks about a topic missing from uploaded notes',
        triggerStepIndex: 1,
        whatGoesWrong:
          'The student asks about "HTTP/3 QUIC handshake", but none of the uploaded lecture notes mention HTTP/3. Retrieval returns zero high-relevance chunks.',
        fallbackBehavior:
          'Rather than guessing from general training memory and pretending it came from class notes, the workflow triggers its Uncertainty Policy: it tells the student the topic was not found in their notes and asks if they want a general-knowledge explanation clearly labeled as external.',
        recoveredOutput:
          '"I checked your Networking notes (Lectures 1–6) and could not find HTTP/3 QUIC. Would you like me to explain it using general knowledge, or upload the missing lecture slide first?"',
      },
    },
    content: scenario01Md,
  },
  {
    id: 'scenario-02',
    path: 'scenarios/02-research-paper-summarizer.md',
    folder: 'scenarios',
    title: '02. Research Paper Summarizer',
    summary:
      'Breaks long technical papers into structured section summaries, checks every claim against source quotes, and produces an executive brief.',
    difficulty: 'Beginner',
    readMinutes: 7,
    topics: ['Prompt Chaining', 'Map-Reduce Chunking', 'Verification Gates'],
    scenario: {
      pattern: 'Prompt Chaining (Map-Reduce Pipeline)',
      contextBudgetMax: 12000,
      whyThisPattern:
        'Splitting extraction, synthesis, and verification into separate predictable steps produces far sharper summaries than a single giant "summarize this PDF" prompt.',
      avoidPitfall:
        'Asking one prompt to read a 40-page paper, extract metrics, critique methodology, and format a slide deck all at once leads to skipped findings and invented numbers.',
      steps: [
        {
          id: 'res-1',
          label: 'Document Chunker',
          shortRole: 'Splits paper by logical headings',
          kind: 'input',
          plainEnglish:
            'A deterministic script (plain code, not AI) divides the uploaded PDF by its natural sections—Abstract, Methods, Results, Limitations—so tables and paragraphs stay intact.',
          contextIn: 'Raw uploaded PDF document (18 pages)',
          contextOut: '6 clean section blocks with page numbers',
          contextTokens: 900,
          architectConcept: 'Deterministic Pre-Processing',
          guardrailNote:
            'Use regular code for PDF splitting and page numbering—save AI tokens for comprehension.',
        },
        {
          id: 'res-2',
          label: 'Section Extractor',
          shortRole: 'Pulls claims, metrics & direct quotes',
          kind: 'model',
          plainEnglish:
            'Each section passes through a focused extraction prompt that returns a strict JSON object: key findings, exact numbers, and verbatim supporting quotes.',
          contextIn: '1 section block + strict extraction schema',
          contextOut: 'Structured findings list with exact quotes per section',
          contextTokens: 4100,
          architectConcept: 'Structured Output Extraction',
          guardrailNote:
            'Requiring a verbatim quote beside every metric prevents the model from rounding or hallucinating numbers.',
        },
        {
          id: 'res-3',
          label: 'Synthesis Step',
          shortRole: 'Combines section notes into one brief',
          kind: 'model',
          plainEnglish:
            'A second prompt reads only the structured section findings (not the noisy raw PDF) and writes a clear 1-page plain-English brief organized by Problem, Approach, Key Results, and Caveats.',
          contextIn: 'All 6 compact section JSON extracts',
          contextOut: 'Draft executive brief in plain English',
          contextTokens: 6400,
          architectConcept: 'Prompt Chaining (Map → Reduce)',
          guardrailNote:
            'Separating extraction from writing keeps the synthesis prompt focused on clarity and narrative flow.',
        },
        {
          id: 'res-4',
          label: 'Citation Audit Gate',
          shortRole: 'Verifies numbers match extracted quotes',
          kind: 'gate',
          plainEnglish:
            'A quick verification step compares every number and bold claim in the draft brief against the original extracted quotes. Unsupported claims are flagged or removed.',
          contextIn: 'Draft brief + extracted verbatim quotes',
          contextOut: 'Verified brief + audit pass status',
          contextTokens: 7850,
          architectConcept: 'Quality Gate / Self-Check',
          guardrailNote:
            'Catches subtle exaggerations (e.g., turning "12% improvement on subset B" into "12% overall improvement").',
        },
        {
          id: 'res-5',
          label: 'Final Research Brief',
          shortRole: 'Outputs executive summary & glossary',
          kind: 'output',
          plainEnglish:
            'The reader receives a crisp summary with clickable section citations, a plain-English glossary of jargon terms, and an explicit Limitations box.',
          contextIn: 'Audit-approved brief',
          contextOut: 'Formatted Markdown report ready to share',
          contextTokens: 8200,
          architectConcept: 'Audience-Tailored Formatting',
          guardrailNote:
            'Always includes the paper’s stated limitations so decision-makers see caveats alongside headlines.',
        },
      ],
      failureSimulation: {
        title: 'Scanned PDF table contains garbled OCR numbers',
        triggerStepIndex: 1,
        whatGoesWrong:
          'Page 9 contains a low-resolution scanned benchmark table where percentages read as "8?.4%" and column headers are misaligned.',
        fallbackBehavior:
          'The Section Extractor detects ambiguous characters and outputs `confidence: "low"` with a flag instead of guessing the missing digit. The Citation Audit Gate preserves an explicit warning callout in the final brief telling the reader to inspect Table 2 directly.',
        recoveredOutput:
          '"Note: Table 2 on page 9 could not be reliably read due to low scan quality. Please verify the exact benchmark percentages on page 9 directly."',
      },
    },
    content: scenario02Md,
  },
  {
    id: 'scenario-03',
    path: 'scenarios/03-smart-task-and-day-planner.md',
    folder: 'scenarios',
    title: '03. Smart Task & Day Planner',
    summary:
      'Reads calendar events and to-do lists via tools, proposes a realistic time-blocked schedule, and pauses for human approval before modifying anything.',
    difficulty: 'Intermediate',
    readMinutes: 8,
    topics: ['Tool Use', 'Read vs. Write Safety', 'Human-in-the-Loop'],
    scenario: {
      pattern: 'Tool-Using Agent + Human Approval Gate',
      contextBudgetMax: 10000,
      whyThisPattern:
        'Planning a real day requires live external data (calendar & tasks), but modifying someone’s calendar is a real-world side effect that must require explicit approval.',
      avoidPitfall:
        'Giving an agent unrestricted write access to delete or move calendar invites without a preview gate can accidentally cancel client meetings.',
      steps: [
        {
          id: 'plan-1',
          label: 'Morning Goal Prompt',
          shortRole: 'Receives priorities & energy constraints',
          kind: 'input',
          plainEnglish:
            'The user says: "Plan my Tuesday. I must finish the architecture slide deck, want 2 hours of deep work, and need to wrap up by 5 PM."',
          contextIn: 'User priorities + local timezone & working hours',
          contextOut: 'Planning request with hard constraints',
          contextTokens: 480,
          architectConcept: 'Constraint Capture',
          guardrailNote:
            'Timezone and working hours are injected by the app automatically so the model never guesses AM/PM offsets.',
        },
        {
          id: 'plan-2',
          label: 'Read-Only Tool Calls',
          shortRole: 'Fetches calendar & open tasks safely',
          kind: 'tool',
          plainEnglish:
            'The agent calls two safe, read-only tools: `get_calendar_events(date)` and `list_open_tasks(priority)`. Because these tools cannot change data, they run automatically.',
          contextIn: 'Tool schemas + date range parameters',
          contextOut: 'Existing meetings + 7 prioritized tasks with time estimates',
          contextTokens: 2850,
          architectConcept: 'Read-Only vs. Write Tool Separation',
          guardrailNote:
            'Read tools return minimal fields (title, start, end, fixed/flexible) to avoid dumping long email threads into context.',
        },
        {
          id: 'plan-3',
          label: 'Schedule Synthesizer',
          shortRole: 'Drafts conflict-free time blocks',
          kind: 'model',
          plainEnglish:
            'The model fits the user’s priorities into open gaps, adds 15-minute buffers between meetings, and explains which lower-priority tasks should wait until tomorrow.',
          contextIn: 'User constraints + calendar events + open task list',
          contextOut: 'Proposed schedule diff (3 new calendar blocks + 2 deferred tasks)',
          contextTokens: 5120,
          architectConcept: 'Reasoning with External State',
          guardrailNote:
            'A deterministic conflict checker verifies no proposed block overlaps an existing meeting before showing the draft.',
        },
        {
          id: 'plan-4',
          label: 'Human Approval Gate',
          shortRole: 'Pauses for explicit user confirmation',
          kind: 'gate',
          plainEnglish:
            'Before calling any write tool, the app pauses and shows a clear preview of the 3 calendar blocks to create. The user can click Approve, Edit, or Cancel.',
          contextIn: 'Proposed write actions preview',
          contextOut: 'Explicit user decision: Approved (or edited payload)',
          contextTokens: 5600,
          architectConcept: 'Human-in-the-Loop (HITL) Checkpoint',
          guardrailNote:
            'Write tools (`create_calendar_block`) are blocked in code until the user clicks Confirm—never rely on prompt wording alone.',
        },
        {
          id: 'plan-5',
          label: 'Safe Write Execution',
          shortRole: 'Creates approved blocks & confirms',
          kind: 'output',
          plainEnglish:
            'Once approved, the app runs `create_calendar_block` for each confirmed item and returns a tidy morning plan with links to the new calendar entries.',
          contextIn: 'Confirmed action payloads',
          contextOut: 'Created event IDs + clean daily summary',
          contextTokens: 6150,
          architectConcept: 'Idempotent Tool Execution',
          guardrailNote:
            'Each write uses a unique request key so clicking Approve twice never creates duplicate calendar events.',
        },
      ],
      failureSimulation: {
        title: 'Calendar API times out during read step',
        triggerStepIndex: 1,
        whatGoesWrong:
          'The external calendar service returns HTTP 503 (Service Unavailable) when `get_calendar_events` is called.',
        fallbackBehavior:
          'The tool wrapper returns a structured, helpful error message (`{ status: "unavailable", retryable: true }`). After 1 automatic retry fails, the agent stops trying to schedule around invisible meetings and asks the user to paste their busy times or retry in a minute.',
        recoveredOutput:
          '"I could not reach your calendar right now, so I paused scheduling to avoid double-booking you. You can retry in a moment or tell me your busy hours today and I will draft a plan."',
      },
    },
    content: scenario03Md,
  },
  {
    id: 'scenario-04',
    path: 'scenarios/04-customer-support-triage-router.md',
    folder: 'scenarios',
    title: '04. Customer Support Triage Router',
    summary:
      'Classifies incoming customer questions, routes each to a specialized prompt or knowledge base, and escalates billing or angry tickets to humans immediately.',
    difficulty: 'Intermediate',
    readMinutes: 7,
    topics: ['Routing Pattern', 'Confidence Thresholds', 'Human Escalation'],
    scenario: {
      pattern: 'Routing + Specialist Handlers',
      contextBudgetMax: 6000,
      whyThisPattern:
        'A lightweight router directs each ticket to a narrow specialist with only the relevant policy docs, boosting accuracy and preventing one huge prompt from mixing rules.',
      avoidPitfall:
        'Cramming refund policy, technical troubleshooting, privacy compliance, and shipping FAQs into a single catch-all chatbot causes conflicting instructions.',
      steps: [
        {
          id: 'sup-1',
          label: 'Incoming Ticket',
          shortRole: 'Normalizes message & customer tier',
          kind: 'input',
          plainEnglish:
            'A customer writes in ("My invoice charged twice after I downgraded my plan"). The app strips sensitive card numbers before the text ever reaches the model.',
          contextIn: 'Customer message + masked account metadata',
          contextOut: 'PII-scrubbed ticket payload',
          contextTokens: 340,
          architectConcept: 'Input Sanitization',
          guardrailNote:
            'Deterministic PII masking removes credit card numbers or passwords before logging or model inference.',
        },
        {
          id: 'sup-2',
          label: 'Intent & Risk Router',
          shortRole: 'Classifies category, urgency & confidence',
          kind: 'model',
          plainEnglish:
            'A fast, inexpensive classification call assigns one of four routes (`how_to`, `bug_report`, `billing_dispute`, `other`) plus a confidence score and sentiment signal.',
          contextIn: 'Scrubbed ticket + strict 4-category routing rubric',
          contextOut: '{ route: "billing_dispute", confidence: 0.94, escalation_required: true }',
          contextTokens: 980,
          architectConcept: 'Routing Workflow Pattern',
          guardrailNote:
            'Router uses a strict enum schema so downstream code always receives a valid route name.',
        },
        {
          id: 'sup-3',
          label: 'Policy Escalation Gate',
          shortRole: 'Checks confidence & sensitive categories',
          kind: 'gate',
          plainEnglish:
            'Simple application rules inspect the router’s JSON: if `route === "billing_dispute"`, `confidence < 0.75`, or the customer requests a human, skip AI auto-reply and escalate.',
          contextIn: 'Router classification JSON',
          contextOut: 'Decision: Route to Specialist OR Escalate to Human Queue',
          contextTokens: 1120,
          architectConcept: 'Deterministic Policy Gate',
          guardrailNote:
            'High-risk business rules (refunds, legal threats, low confidence) are enforced in code, not left to model judgment.',
        },
        {
          id: 'sup-4',
          label: 'Specialist Responder',
          shortRole: 'Loads only matching KB & drafts reply',
          kind: 'context',
          plainEnglish:
            'For safe how-to or troubleshooting tickets, a dedicated specialist prompt loads only the matching product guide—or for escalated billing tickets, drafts an internal summary for the human agent.',
          contextIn: 'Narrow specialist prompt + matching policy excerpt',
          contextOut: 'Grounded customer reply OR internal human handoff brief',
          contextTokens: 3150,
          architectConcept: 'Scoped Specialist Context',
          guardrailNote:
            'Each specialist only sees its own domain docs, cutting token usage and eliminating policy cross-talk.',
        },
        {
          id: 'sup-5',
          label: 'Ticket Resolution',
          shortRole: 'Sends reply or hands off with context',
          kind: 'output',
          plainEnglish:
            'The customer gets either a fast, accurate how-to answer or an immediate warm handoff to a billing specialist who already has the full summary.',
          contextIn: 'Drafted output + ticket metadata',
          contextOut: 'Customer response or populated human agent queue item',
          contextTokens: 3500,
          architectConcept: 'Graceful Human Handoff',
          guardrailNote:
            'Escalated tickets pass the customer’s exact history so they never have to repeat themselves.',
        },
      ],
      failureSimulation: {
        title: 'Ambiguous message triggers low router confidence',
        triggerStepIndex: 2,
        whatGoesWrong:
          'A customer writes "Nothing works since Tuesday and I need this fixed or cancel everything"—blending a bug report with a cancellation threat. Router confidence drops to 0.52.',
        fallbackBehavior:
          'Because `confidence < 0.75`, the Policy Escalation Gate automatically routes the ticket to a senior human support agent along with a 3-bullet summary, instead of letting an automated FAQ bot send a tone-deaf link.',
        recoveredOutput:
          'Internal Handoff Note: "Mixed technical issue + cancellation risk (low auto-routing confidence). Flagged for priority human response; no automated reply sent."',
      },
    },
    content: scenario04Md,
  },
  {
    id: 'scenario-05',
    path: 'scenarios/05-meeting-notes-to-action-items.md',
    folder: 'scenarios',
    title: '05. Meeting Notes to Action Items',
    summary:
      'Runs parallel extractors for decisions, risks, and action items from a raw transcript, then uses an evaluator check to catch missing owners or vague deadlines.',
    difficulty: 'Intermediate',
    readMinutes: 7,
    topics: ['Parallelization', 'Evaluator-Optimizer', 'Structured Extraction'],
    scenario: {
      pattern: 'Parallelization + Evaluator-Optimizer',
      contextBudgetMax: 14000,
      whyThisPattern:
        'Running narrow extractors in parallel speeds up processing and improves recall, while a dedicated evaluator ensures every action item has a clear owner and deadline.',
      avoidPitfall:
        'Asking one prompt to extract decisions, risks, summaries, and action items from a 60-minute transcript often misses quiet risks buried near the end.',
      steps: [
        {
          id: 'mtg-1',
          label: 'Transcript Intake',
          shortRole: 'Cleans speaker labels & timestamps',
          kind: 'input',
          plainEnglish:
            'The raw 45-minute meeting transcript is cleaned by a lightweight script to merge fragmented lines from the same speaker and preserve timestamps.',
          contextIn: 'Raw meeting transcript + attendee roster',
          contextOut: 'Cleaned speaker-attributed transcript + known owner list',
          contextTokens: 5400,
          architectConcept: 'Context Hygiene',
          guardrailNote:
            'Supplying the official attendee roster prevents the model from misspelling names or inventing owners.',
        },
        {
          id: 'mtg-2',
          label: 'Parallel Extractors',
          shortRole: '3 focused calls run simultaneously',
          kind: 'model',
          plainEnglish:
            'Three specialized prompts run at the same time on the same transcript: Extractor A pulls Key Decisions, Extractor B pulls Action Items, and Extractor C pulls Open Risks & Blockers.',
          contextIn: 'Clean transcript fanned out to 3 specialist prompts',
          contextOut: '3 separate JSON lists: decisions[], actions[], risks[]',
          contextTokens: 8900,
          architectConcept: 'Parallelization (Sectioning / Voting)',
          guardrailNote:
            'Because each extractor only looks for one artifact type, recall is dramatically higher and total wait time stays low.',
        },
        {
          id: 'mtg-3',
          label: 'Quality Evaluator',
          shortRole: 'Audits owners, dates & duplicates',
          kind: 'gate',
          plainEnglish:
            'An Evaluator step checks the extracted action items against clear quality criteria: Does each task have a real attendee as owner? Is the deadline concrete? Are any two tasks duplicates?',
          contextIn: 'Merged outputs + attendee roster + quality rubric',
          contextOut: 'Pass/Revise critique flagging vague items (e.g., "Someone check pricing")',
          contextTokens: 10200,
          architectConcept: 'Evaluator-Optimizer Loop',
          guardrailNote:
            'Capped at 1 revision loop (max iterations = 1) so the workflow never spins infinitely on an ambiguous transcript.',
        },
        {
          id: 'mtg-4',
          label: 'Refinement Pass',
          shortRole: 'Labels unassigned items transparently',
          kind: 'model',
          plainEnglish:
            'If the Evaluator flags a task with no owner mentioned in the transcript, the Optimizer rewrites it cleanly with `owner: "Unassigned — Needs Owner"` instead of guessing a name.',
          contextIn: 'Evaluator feedback + original action items',
          contextOut: 'Cleaned, de-duplicated action list with honest gaps',
          contextTokens: 11100,
          architectConcept: 'Bounded Self-Correction',
          guardrailNote:
            'Strictly forbids inventing deadlines or owners when the transcript genuinely omitted them.',
        },
        {
          id: 'mtg-5',
          label: 'Team Recap Package',
          shortRole: 'Publishes decisions, actions & open questions',
          kind: 'output',
          plainEnglish:
            'The team receives a crisp recap showing Confirmed Decisions, Action Items Table (with timestamp links), and Needs Clarification items for a 2-minute follow-up.',
          contextIn: 'Validated recap JSON',
          contextOut: 'Markdown recap ready for Slack, Notion, or email',
          contextTokens: 11650,
          architectConcept: 'Actionable Output Design',
          guardrailNote:
            'Includes transcript timestamps next to each decision so teammates can jump straight to the exact moment.',
        },
      ],
      failureSimulation: {
        title: 'Action item discussed without naming an owner',
        triggerStepIndex: 2,
        whatGoesWrong:
          'At minute 34:10, someone says "We really should update the onboarding checklist before Friday," and everyone agrees—without naming who will do it.',
        fallbackBehavior:
          'The Quality Evaluator catches `owner: null` and ensures the Optimizer places it in an explicit "Needs Owner Confirmation" section with the timestamp `[34:10]` instead of silently assigning it to the meeting host.',
        recoveredOutput:
          '"Action Item (Needs Owner): Update onboarding checklist — Target: Friday — Mentioned at [34:10]. Please confirm owner in thread."',
      },
    },
    content: scenario05Md,
  },
  {
    id: 'scenario-06',
    path: 'scenarios/06-personal-finance-receipt-auditor.md',
    folder: 'scenarios',
    title: '06. Personal Finance Receipt Auditor',
    summary:
      'Extracts line items from receipt photos into structured JSON, verifies totals using deterministic code math, and flags discrepancies for quick review.',
    difficulty: 'Foundations Exam',
    readMinutes: 8,
    topics: ['Multimodal Extraction', 'AI + Deterministic Code', 'Validation Loops'],
    scenario: {
      pattern: 'Multimodal Extraction + Deterministic Validation',
      contextBudgetMax: 7500,
      whyThisPattern:
        'Language models excel at reading messy receipt photos, while deterministic code excels at exact arithmetic—combining both eliminates silent math errors.',
      avoidPitfall:
        'Trusting an AI model to both read a receipt image and compute tax/subtotal sums without a code-based arithmetic check leads to subtle ledger drift.',
      steps: [
        {
          id: 'fin-1',
          label: 'Receipt Photo Intake',
          shortRole: 'Accepts image & checks resolution',
          kind: 'input',
          plainEnglish:
            'The user uploads a photo of a grocery or travel receipt. The app checks image size and orientation before sending it to the vision-capable model.',
          contextIn: 'Receipt image + allowed expense category list',
          contextOut: 'Normalized image + category schema',
          contextTokens: 1650,
          architectConcept: 'Multimodal Input Prep',
          guardrailNote:
            'Rejects unreadable thumbnails early with a friendly "Please retake photo in brighter light" message.',
        },
        {
          id: 'fin-2',
          label: 'Structured Vision Extract',
          shortRole: 'Reads merchant, date, items & tax',
          kind: 'model',
          plainEnglish:
            'The model reads the image and outputs strict JSON containing merchant name, date, currency, line items, subtotal, tax, and printed total—plus a confidence note per line.',
          contextIn: 'Receipt image + strict JSON schema + category enum',
          contextOut: 'Structured receipt JSON object',
          contextTokens: 3200,
          architectConcept: 'Schema-Enforced Extraction',
          guardrailNote:
            'Every numeric amount is extracted as printed on the receipt—no mental recalculation yet.',
        },
        {
          id: 'fin-3',
          label: 'Deterministic Math Check',
          shortRole: 'Plain code verifies sums & tax',
          kind: 'tool',
          plainEnglish:
            'Regular application code adds up all extracted line items + tax and compares that exact sum against the printed total. No AI is used for arithmetic.',
          contextIn: 'Extracted receipt JSON',
          contextOut: '{ math_matches: true/false, difference_cents: 0 }',
          contextTokens: 3450,
          architectConcept: 'Right Tool for the Job (AI vs. Code)',
          guardrailNote:
            'Exact integer cent math catches missed items, misread decimals ($1.99 vs $19.90), and hidden tip lines instantly.',
        },
        {
          id: 'fin-4',
          label: 'Discrepancy Recovery Gate',
          shortRole: 'Re-inspects image once if math mismatches',
          kind: 'gate',
          plainEnglish:
            'If the code math check finds a mismatch (e.g., off by $4.50), the workflow runs ONE targeted re-read prompt asking the model to inspect only the missing difference before flagging the user.',
          contextIn: 'Receipt image + exact math mismatch error from code',
          contextOut: 'Corrected JSON OR flagged-for-review status',
          contextTokens: 5100,
          architectConcept: 'Tool-Feedback Retry Loop',
          guardrailNote:
            'Passing the exact discrepancy ("Sum is $4.50 below printed total") helps the model spot a missed line item quickly.',
        },
        {
          id: 'fin-5',
          label: 'Verified Expense Entry',
          shortRole: 'Logs categorized expense or review flag',
          kind: 'output',
          plainEnglish:
            'Verified receipts enter the monthly expense table with clear category labels; unresolved discrepancies appear in a Needs Review queue with the exact cent difference shown.',
          contextIn: 'Validated receipt JSON + audit status',
          contextOut: 'Clean expense record ready for CSV or budget ledger',
          contextTokens: 5450,
          architectConcept: 'Auditable Reliability',
          guardrailNote:
            'Every saved record keeps its verification status (`Verified` vs. `Needs Review`) so spreadsheets never silently drift.',
        },
      ],
      failureSimulation: {
        title: 'Crumpled receipt fold hides a $4.50 coffee item',
        triggerStepIndex: 2,
        whatGoesWrong:
          'Vision extraction reads 4 items totaling $23.40 plus $2.10 tax ($25.50), but the printed receipt total is $30.00—leaving a $4.50 gap.',
        fallbackBehavior:
          'The Deterministic Math Check catches the exact -$4.50 mismatch and passes that clue back into a single targeted re-inspection. If the fold still hides the line, the entry is saved as `Needs Review (-$4.50 difference)` so the user can fix it in 5 seconds.',
        recoveredOutput:
          '"Math Check Flagged: Extracted items + tax equal $25.50, while printed total is $30.00 (difference: $4.50). Please check the folded middle section of the receipt."',
      },
    },
    content: scenario06Md,
  },
];
