# Scenario 31: Unit Test & Edge-Case Generator

**Architecture Pattern:** Evaluator-Optimizer + Sandbox Test Runner  
**Difficulty:** Intermediate  
**Core Concepts:** Edge-Case Coverage, Sandbox Execution, Bounded Self-Correction Loops, Anti-Cheat Assertions

---

## 1. The Real-World Problem

Developers under deadline pressure often write unit tests only for the obvious "happy path," leaving null values, empty arrays, timezone boundaries, and error branches untested. Meanwhile, naive AI test generators frequently produce tests with broken import paths or mismatched mock signatures that fail the moment you run them.

## 2. Plain-English Architectural Goal

Let an AI analyze the target function and draft focused boundary, null, and error-path tests. Then execute those tests inside an **isolated sandbox test runner**, feeding real failure output back into a **bounded 2-loop optimizer** to fix broken mocks—while forbidding the model from deleting or weakening assertions just to turn a red test green.

## 3. Step-by-Step Workflow Breakdown

```text
[Target Function + Types + Test Conventions]
              │
              ▼
[1. Edge-Case Generator (AI)]           ──► Drafts null, boundary & error-path tests
              │
              ▼
[2. Sandbox Test Runner (Tool)]         ──► Executes tests in isolated container
              │
              ├── Pass ───────────────────► [4. Verified Test Patch]
              │
              └── Fail (Mock / Import Error)
                        │
                        ▼ (Max 2 Optimization Loops)
                  [3. Failure Fixer (AI)] ──► Fixes mock/setup using exact stderr;
                                              preserves original assertions
```

## 4. Separating Test Design from Real Execution

| Task | Best Handled By | Why |
| :--- | :--- | :--- |
| Brainstorming tricky boundary & null inputs | AI Model | Spots domain edge cases humans overlook |
| Proving imports, mocks, and types actually run | Sandbox Test Runner | Ground truth—never trust unexecuted test code |
| Fixing mock setup from exact runner stderr | Optimizer Loop (AI) | Real stack traces resolve setup mistakes fast |
| Preventing weakened assertions (`expect(true)`) | Deterministic AST/Diff Check | Ensures passing tests actually verify behavior |

## 5. Structured Output Contract

```json
{
  "target_function": "calculateDiscountCents",
  "test_file": "tests/pricing.edge.test.ts",
  "cases_generated": [
    { "name": "returns 0 when cart subtotal is 0", "category": "boundary", "status": "passed" },
    { "name": "throws InvalidCouponError on expired code", "category": "error_path", "status": "passed" },
    { "name": "caps discount at subtotal so total never goes negative", "category": "invariant", "status": "passed" }
  ],
  "retry_loops_used": 1,
  "sandbox_exit_code": 0
}
```

*Tip:* Always include one existing passing test file as a **style reference** in context so the model matches your project's exact test runner (`vitest`, `jest`, `pytest`) and fixture helpers.

## 6. Guardrails & Failure Handling

- **Hard 2-Loop Cap:** If tests still fail after 2 repair attempts, stop immediately and attach the failing stderr for a developer—never spin in an unbounded retry loop.
- **No Production Code Edits:** The sandbox mounts source code as read-only for the test generator. If a newly generated test uncovers a real bug in production code, report the failing test as a **discovered bug** instead of hiding it.
- **Assertion Integrity Check:** Deterministic code verifies that retry edits do not strip `expect` / `assert` statements or change expected error types just to force a pass.

## 7. Key Architect Takeaway

> Unexecuted AI-generated tests are just guesses. Pair generation with a **real sandbox test runner** and a **strictly bounded 2-loop optimizer** that fixes setup errors without weakening assertions.
