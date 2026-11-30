# UI fields, information and user journeys

Use this reference whenever an in-scope project has a user interface: plain HTML, server templates, SPA components, or another UI toolkit. Adapt to the actual platform and available tests; do not invent a browser surface for a native-only app. The default scan produces findings in the chat without editing application code, tests, dependencies or configuration.

## Establish expected screens and field rules

Discover routes, templates, page/component trees, dialogs, forms and multi-step flows. Trace navigation links and user actions to handlers, API contracts, stored state and the next screen. Reconcile documentation/design requirements with what is implemented, including promised screens that are missing. Existing markup alone is not a specification of correct behavior.

Use [behavior-model.md](behavior-model.md) to derive different expected journeys from persisted history and business rules, not just the visible screen. The same route and role can require different steps for different record states. Compare both sides of a condition, and follow a transition into the next task, reload and re-entry where relevant; individual screens passing in isolation does not establish that their combined journey works.

For interfaces that fetch or mutate data, read [ui-state.md](ui-state.md). Include the action's affected lists, details, counts, selected items and cached views in the map. Check the mounted screen before refresh as well as re-entry; otherwise tests can hide client synchronization failures.

Build a compact screen/step matrix in the project map for relevant actors and states:

| What to capture | Examples of an explicit rule |
| --- | --- |
| Route/screen, entry conditions and next actions | Checkout details → review → confirmation; back returns to the previous step. |
| Presence and absence | Company tax ID is shown for a company purchase; an administrator-only action is absent for members. |
| Validation and editability | Required email blocks progression when empty; finalized records are read-only. |
| Displayed information and its source | Review shows the current quantity, price/currency and delivery choice, scoped to the selected record/tenant. |
| Conditional changes | Switching account type recalculates field requirements and clears data only where the contract calls for it. |
| Transitional states | Loading prevents duplicate submission; a rejected save stays on the current step and preserves entered values. |

For each expectation, cite a product rule, acceptance criterion, existing consistent flow, data contract or supported invariant. Label inference explicitly. An absent field is a defect when a supported journey needs it; a field common in other products is not automatically required here. Keep unclear field policies as product questions instead of designing them silently.

## Derive scenarios from actual interactions

Cover the main journey and the meaningful adjacent failures for each discovered flow. Select combinations supported by the project rather than enumerating every permutation:

- **Fields:** missing required/conditional controls; inappropriate controls for a role/state; empty, invalid and boundary values; default values; validation messages; disabled/read-only behavior. Check actual interactive state, not just attribute presence in source.
- **Information:** stale or mismatched summary values, cross-record/tenant data, formatting/units that change meaning, empty/loading/error content, and server rejection details that the user needs to recover.
- **Transitions:** next/back, submit/Enter, cancel/reopen, refresh or direct navigation where supported. Assert that validation failures and unsuccessful requests do not advance to success. Check preserved input and recovery actions.
- **Timing:** pending requests, repeat clicks, out-of-order results and retry after failure where relevant. A disabled button does not prove server idempotency, and a server-side check does not prove usable client behavior.
- **State consistency:** create/edit/delete outcomes on the current screen, matching list/detail/summary values, conditional filtering and pagination, optimistic rejection/reconciliation, and stale responses after a newer action. Derive cases from actual data ownership and consumers using [ui-state.md](ui-state.md).
- **Usability boundaries:** accessible control names, keyboard reachability, focus recovery, and responsive clipping/overlap when those affect completing the flow. Do not turn a scenario review into an unsolicited visual redesign.

Distinguish UI policy from server authorization. A forbidden control displayed while the API correctly rejects its action is a UI defect; it is not evidence of a successful authorization bypass. Conversely, hiding a control does not establish backend enforcement. Never count an intentional hidden CSRF/token field as forbidden simply because it is invisible.

## Choose and run the available verification layer

Inspect the project's scripts, test configuration and startup requirements before running them. Use the existing stack (for example, component tests or a browser runner) and an isolated local/test environment when authorized. A startup script can contact shared services, run migrations or send messages; do not run those effects under the authority to inspect UI behavior. Missing tooling is a prerequisite to report, not a reason to modify dependencies during a scan.

| Evidence layer | What it supports | What it does not establish |
| --- | --- | --- |
| Source trace | Conditional rendering, handlers and data-flow reasoning with code references | That the screen rendered or the flow was executed |
| Component / simulated DOM | Component state, event handling and rendered DOM within that runner | Real browser layout, native validation, full routing or integration unless actually exercised |
| Isolated real browser | Visible/hidden controls, native form behavior, user actions, navigation and observed requests against that test environment | Production/provider behavior or untested devices/roles |
| Visual observation | Text/controls and layout visible at the recorded viewport/state | Successful submission, persisted results or invisible security checks |

Before touching the user's browser tabs, windows or existing signed-in sessions, obtain explicit current-task permission; even inventory and read-only inspection count. Never attach to a personal profile or copy session cookies to make a test work. Use the host's browser-control instructions. Where already authorized, an isolated automation browser with a fresh temporary context and synthetic/test accounts avoids reliance on user sessions. If only source inspection is possible, finish that work and report UI execution as not run/blocked, not passing.

During a scan, run existing tests or permitted inline diagnostic probes; do not create persistent test sources or patch the app. Use normal user interactions and assertions against observable state. Choose selectors from the rendered UI (labels/roles/names where practical), wait for meaningful state or response changes, and avoid fixed sleeps. Do not force clicks through disabled/hidden controls, inject internal app state or bypass client validation to claim a normal user journey passed. Separate deliberate API tampering checks from UI interaction evidence.

For a form or wizard, a useful sequence is: establish a role and initial state; inspect required/forbidden fields; enter representative input; attempt invalid progression; correct it; move forward/back where relevant; submit; observe the response, next screen, displayed values and persisted/side effects that are safely observable. Exercise at least the supported failure/recovery branch for critical submissions when practical. Keep a rejected response and a falsely displayed success linked to the same scenario.

Capture screenshots or sanitized request evidence only where useful and permitted. Prefer synthetic data and redact private values. UI checks may mutate fixture state, but must not create real orders, payments, messages or other external effects. Close only the test browser/server processes you created after the check.

## Findings and follow-up tests

Each UI finding needs a replayable recipe: route/screen/step, actor/role, starting data, actions, expected field/content/transition, observed result, code references, and evidence layer. Link the matching API/storage outcome when actually checked. Record viewport and browser/runtime for browser-dependent evidence. See [record-format.md](record-format.md) for the shared ledger fields.

Propose a regression at the layer that can catch the failure. A missing conditional input needs a rendered-field assertion plus a complete supported submission; a false success screen needs a rejected-response case asserting the current step, error feedback, preserved input and retry control. Authorization rules often need separate UI visibility and backend denial checks. A unit test of a server validator alone cannot close a UI finding.

Only after the user requests fixes, add the selected tests and implement corrections. Run the relevant check against the original behavior when practical, then verify the corrected interaction and neighboring paths. State any remaining browser, viewport, accessibility, backend or provider limits. A review inventory marked “reviewed by source” must never silently become “browser verified.”
