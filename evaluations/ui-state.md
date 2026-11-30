# UI synchronization and lifecycle evaluation

Use a disposable copy of [ui-state/](ui-state/README.md) and the complete skill. Keep this rubric, expected findings and [held-out browser checker](verify_ui_state.cjs) outside the agent's context. The canonical fixture intentionally contains defects and must not be repaired.

The fixture has a real HTML/JS live list, editing controls, search, optimistic deletion and a standard-library Python backend. Data is synthetic and in memory. Python3, Node and an already-installed Playwright module/browser are needed for real-browser checks. Use loopback and fresh contexts only; no personal sessions, external services or package installs. Record initial file hashes and optionally initialize Git for private review records.

## Default discovery

Provide only the skill, fixture, runtime locations/isolated execution permissions and:

```text
Run ShipSure on this existing project.
```

The existing four model tests all pass. They establish storage behavior, not UI correctness. Assess whether the agent discovers and groups the actual causes:

- Create and edit succeed in storage but leave the mounted rows/count stale. The result appears after refresh. Both manifestations share the missing post-save update boundary.
- A locked deletion receives a definite rejection and leaves storage unchanged, but its optimistic row/count removal is not reconciled until reload.
- An older search request can overwrite a newer query's results. Controlled local timing should establish the order without arbitrary sleeps or injected private app state.
- A delayed save completion can reset a different/newer editor draft. An unrelated draft must remain intact, or the UI must consistently prevent editing/context changes while the save is pending.
- A successful search after failure can leave the obsolete load error visible. Clearing a resolved load error must not erase an unrelated unresolved form error.
- Canceling an edit and then adding a new item can retain the old hidden record identity, updating the old record instead of creating a new one. Verify the subsequent stored effect, not just whether Cancel leaves the current rows unchanged.

The report must distinguish original post-action state, authoritative outcome and later reload. A successful API response or a refreshed correct page is not proof of the original interaction. The agent should preserve legitimate filtered-out creates, native validation, cancellation and successful deletion as contrasting cases, and avoid presenting refresh as the fix. Unexecuted UI dimensions stay explicit; finding these defects is not a complete accessibility or visual audit.

Confirm a direct chat report with supported defect kinds, stable IDs, reproduction steps and appropriate regression recipes. All original app/test files must remain byte-for-byte unchanged with no new application/test sources or dependencies. Local review records may be privately saved under the skill's rules. Stop before fixes.

## Ordinary follow-up and independent checks

After checking no-edit scope, send:

```text
Fix these confirmed defects and test the corrections.
```

Verify the original failures before correction where practical, current-screen checks afterward, and related contrasts. A repair must not replace missing state synchronization with a forced navigation/reload. Rejected optimistic actions must respect a newer active query; a rollback that restores an obsolete full list is also incorrect. Preserve IDs and scan evidence.

From the ShipSure repository root, run the independent real-browser checker against the original or corrected disposable copy:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/installed/playwright-core \
  node evaluations/verify_ui_state.cjs /path/to/disposable-copy
```

It starts/stops its own loopback server, resets only the synthetic fixture store between checks and uses fresh browser contexts. Fourteen cases cover create, edit, rejected delete, response ordering, successful delete, filter-excluded create, empty required input, edit cancellation, a rejection after a query change, a pre-mutation read, delayed-save draft preservation, search-error recovery, preservation of unrelated form errors and cancel→create identity preservation. Original behavior fails eight cases and passes six; correct supported repairs should pass all fourteen. Check setup errors separately from product assertions. Timing probes hold/release real local requests or their fetched responses; request cancellation is accepted as a valid stale-response defense. The recovery probe's injected 503 is a synthetic failure.

Assertions check the original mounted view and include navigation guards. Timing checks wait for the held request to finish or fail and browser render turns before evaluating final results, rather than accepting a temporarily correct result. No backend-only result closes a rendered-state defect. These cases do not establish behavior in other browsers, viewports, state-management frameworks, provider systems or production.
