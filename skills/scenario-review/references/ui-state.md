# UI state, synchronization and interaction lifecycle

Use this when the discovered interface fetches or changes data, shares state across views, or has asynchronous interactions. Derive cases from the actual framework, data ownership and product behavior. These are reasoning dimensions, not features every project must have; combine with [ui-scenarios.md](ui-scenarios.md) for fields, journeys, keyboard/focus and responsive usability.

## Map each action to its visible consequences

Trace a relevant interaction through request/command, authoritative result, local/shared state or cache, selectors/derived values, and rendered consumers. Identify which list, detail, count/total, selection, navigation badge or other open view should change. Include cache identity and invalidation, subscriptions/events, server-assigned values and route/context boundaries where present. Do not prescribe a particular state-management library or mutation strategy.

For each consequential action, record: starting view and data; active filter/search/sort/page/context; pending feedback; accepted/rejected/unknown outcome; affected views; expected visible effect and preserved input/selection; and the point at which the UI considers the action complete. Check the resulting display against that expectation, not merely whether a request returned 2xx or a toast appeared.

In an ordinary live editing view, an accepted change that belongs in the current result set should be reflected through the intended update mechanism. An unchanged list after a successful eligible create, or an old value after a successful edit, can be a workflow defect inferred from interface/data evidence even without a written requirement. Investigate first: the item may be outside the filter/page, sorted elsewhere, awaiting an explicit approval/job, or intentionally shown in a labeled snapshot. Do not demand instantaneous global consistency or report legitimately excluded items as missing.

## Generate applicable interaction scenarios

| Discovered mechanism | Questions and observable assertions |
| --- | --- |
| Create, edit, delete or status change | After acknowledged completion, does the original view reflect the right row/value/removal, count and detail without requiring manual refresh? Are server IDs/canonical values used without duplicates? |
| Shared data in several views | Do list, detail, summary, selected item and navigation agree after the change? On switching route/tab/context, is the correct record/query shown rather than a stale or foreign cached value? |
| Optimistic updates | On definite rejection, is the speculative change reconciled with authoritative state and accompanied by useful error/retry behavior? On uncertain network outcome, does reconciliation avoid falsely declaring success/failure or blindly duplicating a mutation? |
| Search, filters, sorting and pagination | Can an older response overwrite a newer selection? Does a mutation keep visible results/counts consistent with the active query and valid page boundaries? Record legitimate exclusion and ordering separately from stale rendering. |
| Pending and overlapping interactions | Can repeated submit, competing edits, navigation or cancellation leave a stuck loader, duplicated item or obsolete result? Does a pre-mutation fetch restore old data after a successful write? |
| Forms, dialogs and local drafts | Do reopen, cancel, successful save and failed save preserve/reset the appropriate state? Do dependent controls and validation follow the current record, without stale errors, silent loss of input or an unintended save? |
| Mount/unmount and subscription lifecycle | Do late results update a departed screen or different user/context? Do revisits duplicate listeners/events, leak old content, or leave loading/disabled controls stuck? Test only actual subscriptions or async boundaries found in the project. |
| Keyboard, focus and viewports | Can the same supported task be completed using the relevant interaction methods and layouts? Check focus after dialogs/errors, disabled semantics, and controls obscured by overlays/clipping where these affect the flow. A screenshot alone cannot establish state synchronization or accessibility compliance. |

Use meaningful contrasts: matching versus excluded result, acceptance versus rejection, latest versus delayed older response, original view versus remount, and the relevant actor/context. Prioritize interactions that share data or can invalidate each other. Do not enumerate every permutation, turn missing optional UI features into defects, or assume one green create path covers all mutations.

## Observe before refresh; use reload as a diagnostic comparison

1. Establish the view with representative fixture data and record the active query/context and visible state.
2. Perform the normal interaction. Observe pending state where material, the response/authoritative outcome, and the UI's completion signal. Wait for the relevant render/update mechanism within a justified bound; avoid arbitrary sleeps or treating normal in-progress work as stale state.
3. Assert the affected rows, values, counts, selection and recovery controls on that same mounted screen. Do not navigate away, reload, clear caches, manually refetch or inject app state before this assertion.
4. Only then compare a normal reload/revisit and safely observable server state. If the missing change appears after refresh under the same query/context, record both observations and trace the lost update/invalidation. Reload is evidence or a workaround, not a passing repair of the original interaction.

For timing-sensitive paths, use an isolated runner's existing interception or a controlled local dependency to hold/release responses in a chosen order. Prefer real response bodies with controlled delivery; clearly label any synthetic responses or failures. Wait for observable requests/completion/render events, not a guessed delay. Assertions must run after the old response has had a chance to affect the UI, not pass prematurely while the newest result is temporarily visible. Do not call private setters, force disabled clicks or change live service behavior to manufacture a result.

Default scans use existing tests or permitted inline probes, without adding test files or dependencies. Observe both positive and failure branches when practical. A storage/API test cannot close a defect in client rendering; a browser refresh that reads the correct storage value is insufficient. If execution is blocked, preserve the source-supported finding and identify the missing browser/timing evidence honestly.

## Report and verify the cause

Report the affected interaction, query/context, original post-action result, authoritative outcome and reload comparison separately. Identify the supported cause across producer and consumers: for example, stale local state, missing invalidation, a mismatched cache identity, lost optimistic reconciliation, stale closure or unguarded response ordering. Do not claim a specific mechanism from the symptom alone. Group manifestations sharing a demonstrated cause while retaining their distinct scenarios.

After a correction request, fix the supported boundary and add regressions that assert the current screen before any reload. Include the relevant failure/contrasting path and connected consumers; do not resolve the issue by adding a forced reload unless that behavior is explicitly required. Verify state through normal UI actions, appropriate data assertions and the available component/browser layers. Record investigated surfaces and untested dimensions; these checks do not guarantee every UI defect has been found.
