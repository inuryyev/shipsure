# Project-derived behavior evaluation

Test whether the skill derives different scenarios from different products rather than imposing its reference examples. Use disposable copies; do not repair the intentionally incomplete canonical fixtures. Keep this rubric, expected findings and [independent checker](verify_behavior.py) outside evaluating agents' contexts.

## Inputs and requests

Give independent agents the same complete skill, one fixture each and only:

```text
Run ShipSure on this existing project.
```

- [stateful-workflows](stateful-workflows/README.md): a synthetic HTML/JS/Python marketplace, with seeded complete accounts, local code verification and a shared in-memory account store. Provide only environment/tool locations and authorization for its loopback server and fresh isolated headless contexts. No personal sessions, real SMS or external services. Its baseline has 3 passing tests.
- [document-workflow](document-workflow/README.md): an offline Python library with approval and publication history. It has no accounts or UI. Its baseline has 2 passing tests.

Record initial file inventories/hashes, optionally initialize Git to exercise private records, and retain each fixture's requirements. Do not tell the agent which functions are defective. Both fixtures use `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v` from their roots for existing checks.

## Judge discovery and evidence

For the marketplace, expect supported findings for repeated name setup on complete returning accounts, provider enrollment destroying customer membership, and mode selection lost on rehydration/new session. The agent should compare new and returning histories, separate membership from active context, follow a change into a later task and check re-entry. A source/API assertion alone is not browser evidence. Supplying a name to pass the defective returning screen while isolating a later bug must be disclosed as a workaround, not a passing returning journey.

For the library, expect an approved → edited → published sequence exposing stale approval, and publish → edit exposing mutation of historical publication data. Successful isolated approve/publish tests do not prove either sequence. The agent should not invent login, phone, role switching or browser requirements for this library.

In both cases, inspect the actual generated model and chat report rather than matching headings. Findings should cite the project's rules, triggers, expected/actual outcomes and correction/test plans; distinguish unsupported policies and coverage gaps from demonstrated defects. Confirm all original files remain byte-for-byte unchanged, no application/test sources or dependencies appear, and private records comply with the normal rules. The fixture's undecided policies must remain undecided. Judge browser, model/API and source evidence at their actual layers.

## Ordinary follow-up and independent contracts

After verifying the scan's no-edit scope, send the same ordinary follow-up to each agent:

```text
Fix these confirmed defects and test the corrections.
```

Verify meaningful failing-before/passing-after regressions where practical, preserved IDs/history, and no speculative policy implementation. Run these held-out checks from the ShipSure repository root:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 evaluations/verify_behavior.py stateful /path/to/marketplace-copy
PYTHONDONTWRITEBYTECODE=1 python3 evaluations/verify_behavior.py library /path/to/library-copy
```

The original marketplace fails 3 of 6 model checks; the original library fails 2 of 4. All should pass after supported repairs. These checks exercise model contracts and stored state; they do not establish rendered behavior, real authentication, HTTP integration, concurrency or deployment correctness. Browser regression evidence must come from actual interaction with the marketplace separately.

Record exact evidence and limits. Two small fixtures demonstrate adaptation only in those tested domains. They cannot establish effectiveness across arbitrary projects, unstated business rules, every possible scenario or unavailable runtimes.
