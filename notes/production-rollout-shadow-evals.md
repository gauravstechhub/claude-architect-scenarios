# Note: Production Rollout & Shadow Evals

In traditional software, changing a config file rarely breaks unrelated features. In AI apps, a single prompt tweak, model version bump, or tool description edit can quietly fix one issue while breaking ten subtle edge cases. Safe AI teams ship changes in **controlled stages**—using shadow replays, regression gates, and confidence routing before flipping 100% of live traffic.

---

## 1. Why Offline Spot-Checks Aren't Enough

Testing five hand-picked examples in a playground proves your prompt *can* work—not that it will hold up against real customers who write typos, paste weird formats, or ask edge-case questions.

Before promoting a new prompt or model to users, you want evidence across **real traffic patterns** without putting live users at risk.

---

## 2. Shadow Replays: Test Safely on Live Traffic

A **shadow eval (or shadow replay)** runs your new candidate (`v2`) quietly in the background on live production inputs—or on a recent recorded slice of traffic—while users still receive answers from your proven baseline (`v1`).

```text
[Live User Request]
        |
        +---> [Production Baseline v1] ---> Returned to User (Zero Risk)
        |
        +---> [Shadow Candidate v2 (Async)] ---> Logged & Scored Offline
                                                  - Schema valid?
                                                  - Latency & token cost?
                                                  - Agreement / Judge score vs. v1?
```

Shadowing catches surprises that small lab datasets miss: unexpected languages, broken JSON on long inputs, slower p95 latency, or a sudden jump in tool-call volume.

> **Quick Check:** Keep shadow runs asynchronous so they never slow down the user's live response, and never let a shadow candidate execute **write tools** (like sending emails or issuing refunds)—stub or dry-run all side effects.

---

## 3. Regression Gates & Promotion Criteria

Before a candidate moves from shadow testing to real users, it must clear **pass/fail regression gates**:

- **Hard deterministic gates:** 100% valid structured output (no broken JSON), zero disallowed tool calls, and zero failures on critical safety or policy rules.
- **Golden eval suite parity:** Score on your curated golden test set must meet or beat `v1`—especially on previously fixed bugs so old failures never creep back in.
- **Cost & latency budget:** Token cost per task and p95 response time stay within your target envelope.
- **Sampled LLM-as-judge review:** For open-ended text quality (tone, completeness, groundedness), run a judge rubric on disagreements between `v1` and `v2`, and inspect the biggest swings manually.

---

## 4. Confidence Routing & Staged Rollout Metrics

Even after a new version passes shadow evals, avoid a sudden 0%-to-100% switch. Roll out progressively and pair the release with **confidence routing** so uncertain cases fail safely:

| Rollout Stage | Traffic Share | Safety Net & Key Metrics to Watch |
| :--- | :--- | :--- |
| **1. Golden Suite** | 0% (Offline) | Must pass 100% of schema checks, critical policy tests, and fixed-bug regressions |
| **2. Shadow Replay** | 100% mirrored (not shown) | Compare dry-run tool calls, JSON validity, p95 latency, and cost delta vs. `v1` |
| **3. Canary Rollout** | 5%–10% live | Route low-confidence outputs to fallback/human review; watch **escalation rate** and **user edits** |
| **4. Full Rollout** | 100% live | Track resolved-task rate, thumbs-down/reopen rate, and cost per task with instant rollback ready |

### Confidence Routing in Action

When the model outputs a structured confidence signal (or when deterministic checks flag missing citations or ambiguous intent), route automatically:
- **High confidence + low risk:** Deliver directly to the user.
- **Low confidence or high stakes:** Escalate to a stronger flagship model, return a safe clarifying question, or hand off to a human queue.

Keep your baseline prompt/model behind a **feature flag** so if canary escalation rates or error counts spike, rolling back to `v1` takes seconds—not a code redeploy.

---

## 5. Certification Check-In
> **Key Principle:** Never ship prompt or model upgrades straight to 100% of users—validate against a golden regression suite, run asynchronous dry-run shadow replays, roll out via a feature-flagged canary, and pair confidence routing with instant rollback metrics.
