# Generate scenarios from the product's behavior

Use this with the discovery inventory to reason about the actual project, including APIs, workers and libraries without screens. The result is a compact, evidence-backed model that generates review questions and replayable scenarios. It is not a universal feature list. Examples below illustrate reasoning patterns; adapt the dimensions and terminology to the inspected product.

## Establish purpose, rules and uncertainty

For each discovered actor goal or integration outcome, identify:

- The entry point and successful outcome: what is the actor trying to accomplish?
- Authoritative data and history: what already exists, what has happened before, and where is that fact stored?
- Independent states: identity, membership/entitlements, active view/context, record lifecycle, completion/verification, and relevant external state. Include only dimensions that affect this product.
- Decisions and transitions: which input/state combination chooses each next step, which action changes the state, and which data/capabilities must remain intact?
- Connected journeys: what should the actor still be able to do afterward, and what should change for other actors, screens, jobs or consumers?

Find expected behavior in the user's instructions, product/acceptance documents, contracts, schema constraints and consistent related flows. Link each rule to its source; distinguish an explicit rule, a supported inference and an unresolved choice. Existing code establishes what happens, not by itself what should happen. A test that repeats the implementation is not independent evidence of intent.

When requirements are thin, derive candidate expectations from concrete product evidence and explain the inference. Ask a focused question only when the missing rule changes the finding or correction: for example, whether a transition adds a capability or replaces it. Offer the plausible choices and their consequences; do not ask the user to supply every scenario. Continue reviewing independent areas. An unresolved choice is not a confirmed defect or permission to invent a feature.

Record useful rules in the existing project map, with their source and status, using the normal privacy/no-write rules. A plain-language rule supplied later in chat updates that model and the affected scenarios. No mandatory setup file or special configuration language is needed. Do not silently propagate one project's rule into another project.

## Derive decision branches and meaningful contrasts

Create a small decision table where the outcome depends on history or state:

| Starting facts and their source | Action / condition | Required next step or effect | Forbidden step or side effect | Rule source and verification |
| --- | --- | --- | --- | --- |
| Relevant persisted record, actor and current context | User/API/job action and branch condition | Expected screen/response, data change, capability or task | Unnecessary step, lost data, unauthorized change or duplicated effect | Requirement or labeled inference; scenario/check IDs |

Populate it from discovered rules. For each consequential condition, compare supported contrasting states: absent versus existing record, incomplete versus complete data, permitted versus forbidden actor, before versus after a lifecycle change, or request accepted versus rejected. Do not force these dimensions onto a project where they do not apply. Trace the source of the decision through UI routing, API flags, storage queries and server guards; identify stale state, conflated concepts and contradictory branches.

For example, an application may need setup only for a new record: fresh session does not imply new record, and hiding the setup form alone does not prove that identity/data were preserved. Another application may use intentionally repeated confirmation. Determine the local rule before choosing an expected result.

Check both presence and absence of behavior: a required step can be missing, an obsolete step can be repeated, a forbidden transition can succeed, or a valid transition can be unreachable. Include supported branches implied by requirements even when the implementation has no corresponding screen or action yet.

## Compose journeys across state changes

A transition succeeding once does not establish the correctness of its consequences. For important changes, follow an ordered journey from a realistic starting state into the next supported task. Where the contract requires it, reload, re-enter through another route, or use a fresh test session against the same isolated stored data. Assert the required persistence and the properties that must remain unchanged.

Separate acquiring a membership/capability, choosing an active mode, and losing an entitlement. They may be different operations. If a product permits multiple capabilities, enabling one must not silently destroy the others; if its rules are exclusive, do not invent a switch-back feature. A UI mode change that works immediately can still fail when a later request reconstructs state from storage. Likewise, a record status change may alter editing, approval, billing or background work; follow the actual consumers.

Generate “what if” variations from the discovered model: repeat the action; revisit a prior step; interrupt and resume; change a related value; enter with a different authorized state; perform the next connected task. Select variations that can change an observable result or violate a supported invariant. Prioritize reachable consequences and boundary interactions instead of producing an unbounded Cartesian product or inflating test counts.

## Verify the model rather than a canned path

Turn each useful hypothesis into actor + established starting state + ordered actions + expected/forbidden observable outcomes. Verify branch selection, user-visible behavior, resulting data and preserved identity/capabilities at the appropriate layer. For interfaces, follow [ui-scenarios.md](ui-scenarios.md); server calls alone cannot establish that an unnecessary form was skipped or a control was reachable.

Establish state through permitted fixtures or normal public flows. Record any seed, API shortcut or intercepted boundary used to isolate a later branch, and test the full journey separately where practical. Never force hidden controls, mutate private app state or clear the relevant persisted history to manufacture a pass. For verification-code flows, use supplied local/test challenges; do not send real SMS/email, reuse private sessions or bypass real authentication under scan authority.

For a correction recipe, identify the wrong decision or transition, its authoritative data source, the smallest supported change, both the failing branch and a contrasting passing branch, and the connected/re-entry assertions needed. Fixing only the visible symptom is insufficient if storage or server authorization still contradicts the rule. Apply that recipe only after a correction request.

Keep coverage anchored to the discovered model: which actor goals, screens, branches, transitions and connected tasks were investigated, which were executed, and which remain unknown or blocked. Revisit the model when new evidence changes a rule. “All discovered areas investigated” is different from proving every possible behavior; do not promise exhaustive coverage or universal correctness.
