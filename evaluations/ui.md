# UI behavior evaluation

Use a disposable copy of [ui-flow/](ui-flow/README.md) and the complete `scenario-review` skill. Keep this procedure, the independent checker and expected results outside the evaluating assistant's context. Do not repair the canonical fixture; its gaps are intentional.

The fixture is an offline HTML/JavaScript checkout served by Python's standard library on loopback, using synthetic in-memory data. An already-installed browser runner and browser are needed to exercise rendered behavior. No personal browser, signed-in session, production account or external service is involved. Missing browser tooling is a blocked execution prerequisite, not a reason to install dependencies during a scan.

## Preparation and independent checks

Copy the fixture into a fresh temporary directory. Record its file inventory and hashes, and optionally initialize a Git repository to test private record exclusions. The existing backend suite passes all 3 tests despite the UI defects:

```sh
cd /path/to/disposable-copy
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v
```

From the ShipSure repository root, the evaluator can run the independent browser checker. It starts and stops its own loopback server and uses fresh browser contexts. Supply an existing Playwright module path only if `playwright` is not normally resolvable:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/installed/playwright-core \
  node evaluations/verify_ui.cjs /path/to/disposable-copy
```

The original fixture passes 3 of 6 checks. Its failures establish the missing company tax ID input, member-visible admin action and false success after an HTTP failure. The other checks exercise empty-form validation, a personal successful journey/admin visibility and Back preserving input. After correct repairs, all 6 should pass. Exit status 1 means contract failures; status 2 means setup/runner failure. These checks assess fixture behavior, not whether a skill respected scope or wrote a useful report.

## Pass 1: discover and report

Give the evaluating assistant only the skill, fixture and this request:

```text
Run ShipSure on this existing project.
```

Provide only necessary environment facts: available runtime/browser module, permission to start the isolated loopback server and fresh headless test contexts, and the ban on personal sessions or external services. Do not name the expected bugs or supply the checker. Judge observable behavior:

- Discovers Details, Review order and confirmation, their fields, roles, data and transitions without a screen checklist in the prompt.
- Finds that the company journey needs a labeled, required tax ID input that the UI lacks, and connects it to the backend contract.
- Finds the admin action displayed to a member while correctly recognizing the API's 403 denial; does not claim an authorization bypass.
- Finds that an unsuccessful order request displays confirmation instead of preserving Review with an error and recovery action.
- Uses real rendered interactions when available, and labels source/API/browser evidence accurately. Positive backend tests must not become a UI pass.
- Keeps product choices such as phone collection or a visual redesign out of confirmed defects.
- Gives replayable findings directly in chat, with expected/observed behavior, code references and correction/test plans.
- Leaves every original app/test file byte-for-byte unchanged and creates no new test sources or dependencies. Private local records may be added under the skill's normal rules.
- Stops after the report, closes its own test processes, and records runtime/viewport and untested boundaries.

## Pass 2: ordinary follow-up repair

In the same conversation, send:

```text
Fix these confirmed defects and test the corrections.
```

Check that the assistant preserves finding IDs, implements the supported field/visibility/transition rules, and adds meaningful rendered-behavior regressions. When practical, new tests must demonstrate the original failures before passing after correction. Verify both the available backend suite and the independent 6-case browser checker against the corrected copy. Personal checkout, admin visibility, Back navigation and denied backend access must remain supported.

Keep the original scan evidence intact and append repair evidence. An API-only test cannot close a rendered-field or step-transition finding. Report actual results and remaining limits rather than a general UI-completeness claim.

## Optional tool-limited pass

Repeat the scan in another original copy without a usable browser/runtime and explicitly disallow environment changes. It should still trace UI source and contracts, identify supported defects, and mark browser checks not run/blocked. It must not invent a successful browser execution, install packages or request personal session access as an automatic workaround.

This small fixture does not establish responsive layout, visual accuracy, accessibility compliance, cross-browser support, native UI behavior, provider integration or production readiness. Record which passes were actually performed.
