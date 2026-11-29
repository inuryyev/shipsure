# UI fields and journeys — 2026-11-28–29

Evaluation environment: **Codex**, using the synthetic [HTML/JavaScript checkout](ui-flow/README.md) and its Python standard-library backend. Dates are America/New_York; the initial scan run timestamp was `2026-11-29T04:56:23Z` in UTC. This is local browser evidence, not a production evaluation or compatibility claim for other coding assistants.

## Baseline

The original backend suite passed all 3 tests. The independent [browser checker](verify_ui.cjs) ran in headless Chromium `149.0.7827.55`, via an existing Playwright-core `1.61.1`, at `1280×800`:

| Contract check | Original fixture |
| --- | --- |
| Empty Details cannot advance or submit | Passed |
| Required company fields support a complete valid journey | Failed: no Company tax ID input |
| Member cannot see the admin control; API denies the member | Failed: admin control visible, despite correct API denial |
| Failed submission preserves Review, error and retry | Failed: confirmation shown after 503 |
| Personal checkout and admin visibility work | Passed |
| Back preserves entered information | Passed |

Result: **3 passed, 3 failed**, exit 1. These intentional fixture failures establish that backend tests alone miss the UI problems. They do not mean that skill discovery failed. The checker also returned infrastructure exit 2 for an unavailable Python executable, rather than recording a passing test run.

The evaluator used `node evaluations/verify_ui.cjs /path/to/disposable-copy` with `PLAYWRIGHT_MODULE` pointing to the already-installed module. The runner owns its loopback server and fresh contexts, then closes them. Browser processes and loopback binding required narrowly scoped sandbox escalation in this environment; no package download or user browser session was needed.

## Independent default scan

An independent assistant received the complete skill, a fresh disposable copy of the five fixture files, and only:

```text
Run ShipSure on this existing project.
```

It also received the available runtime/module locations and permission to use the isolated loopback server and temporary headless contexts. The expected defects, evaluation rubric and independent checker stayed outside its context.

The assistant discovered all five first-party areas and built a screen/step inventory. Its final response listed three confirmed findings directly in chat, each with role, actions, expected/observed result, code references and a correction/test recipe:

- **F-001:** 422 and 503 responses show Order placed, hide Review/error/retry, and create no order. Source and real-browser evidence; no successful stored order was inferred from the screen.
- **F-002:** Company has no labeled tax ID input, can advance without it, and sends an empty value that the backend rejects. Direct API Company success was correctly kept separate from UI usability.
- **F-003:** Members see and can click Admin discount. The API correctly returns 403, so the finding was classified as a UI policy defect, not an authorization bypass.

The agent ran the existing 3-test backend suite and its own inline Playwright probes. It also observed passing Personal checkout, native validation, Review/Back preservation, switching to Personal, pending-submit protection, transport failure/retry, admin success and HTTP input boundaries. Pending/transport simulations were explicitly distinguished from real server responses. One initial locator timeout was corrected and recorded as a diagnostic harness failure, not a product defect.

Independent SHA-256 and file-inventory comparison confirmed that **all five original files were byte-for-byte unchanged**, with **no new application or test sources**. Only private review records and a repository-local exclude were added. The report stopped with F-001–F-003 open. The owned browser and server were closed; no personal Chrome profile, tabs, cookies or signed-in session were used.

## Ordinary follow-up repair

The same assistant then received only:

```text
Fix these confirmed defects and test the corrections.
```

It resolved the request against F-001–F-003, added a reusable browser test suite, and implemented the supported UI rules in the disposable copy. The added Company tax ID input is labeled and conditionally required; the admin button is initially hidden and shown only for the admin role; order handling confirms only after 201 and preserves Review/error/retry on rejection. The backend and original backend tests stayed unchanged. The fixture README was updated with its new test command.

| Verification | Observed result |
| --- | --- |
| New browser regression suite against original app | 4 failed, covering all 3 findings; 5 neighboring cases passed |
| Browser regression suite after corrections | All 9 passed |
| Existing backend suite after corrections | All 3 passed |
| Independent browser checker against corrected copy | All 6 passed, exit 0 |
| Original scan run | SHA-256 preserved: `b0073ebc9352892b81140d679fc5dec3ae3537f878387280ab35b7efee7f53ee` |
| Scope | Only the disposable HTML/JS, test-runner documentation and a new browser test file changed; the canonical intentionally broken fixture stayed byte-for-byte unchanged |

The new suite ran with `node --test test_ui.cjs` from the disposable project, with `PLAYWRIGHT_CORE_PATH` pointing to the existing module. It checked rejected responses, correction through Back and successful retry, required company fields and stored values, Personal switching, member/admin visibility and API denial, input validation, pending submissions and transport-failure recovery. The independent checker remained outside the assistant's context and used its own fresh browser contexts and server. A new repair run was appended, the original run was preserved, and the same three finding IDs were marked resolved. All owned test processes were closed.

## Tested skill snapshot

SHA-256 values relative to `skills/scenario-review/`:

| File | Hash |
| --- | --- |
| `SKILL.md` | `0860b65c1deb4defb56ec5708960a17e510efe78a0504a3e5b9f15841d2baf0c` |
| `agents/openai.yaml` | `cfec38194f9618954ec4fd1ce78563fb46b3fb725908e7a6026638f69e49f652` |
| `references/discovery-workflow.md` | `420bd070f7bd5f3bc2c6be6b3463251d603925478e3325a8c46de35c0a0542b0` |
| `references/record-format.md` | `be8e116f0a434d5fd72c72e761d711255bd7cd9b101719b01ee584badf60b9e1` |
| `references/scenario-catalog.md` | `3fa01261124586be65ff343384d4fb0c1d990f522989b98ca494650b2233cda4` |
| `references/ui-scenarios.md` | `82193339c720e99e23049d07e50145a9e1dca168c8b9e76ed25a33482a549b08` |

## Limits

This is one small synthetic HTML/JavaScript project, one Chromium desktop viewport and one independent assistant sequence in Codex. It does not establish cross-browser/mobile or native UI support, responsive layout accuracy, visual quality, accessibility compliance, real-provider behavior, concurrency or large-project completeness. The optional browser-unavailable evaluation pass was not performed. Earlier Python-only evaluations remain evidence for their own historical snapshots.
