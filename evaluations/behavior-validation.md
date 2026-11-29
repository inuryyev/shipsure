# Project-derived behavior — 2026-11-29

Environment: **Codex**, with two independent assistant runs on different small synthetic projects. Each received the same complete skill, one disposable fixture and only “Run ShipSure on this existing project.” Necessary runtime locations and isolated local execution permissions were supplied; suspected defects, the other fixture, evaluation rubric and held-out checker were withheld.

The fixtures contain explicit product rules. This evaluates deriving contrasting and connected scenarios from available evidence. It does not establish that an assistant can reliably recover unstated business intentions or find every possible defect in arbitrary projects.

## Baselines and independent contracts

| Fixture | Existing suite | Held-out model checks on original code |
| --- | --- | --- |
| [Stateful marketplace](stateful-workflows/README.md) | 3 passed | 3 passed, 3 failed: returning branch, membership preservation and preference rehydration |
| [Publishing library](document-workflow/README.md) | 2 passed | 2 passed, 2 failed: stale approval and mutated publication history |

Existing suites used `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v` from each fixture root. The evaluator used `evaluations/verify_behavior.py stateful <copy>` and `evaluations/verify_behavior.py library <copy>`, also with bytecode writes disabled. Held-out checks inspect model outputs/state; they are not browser or HTTP evidence. Canonical fixture gaps are intentional.

## Independent scans

The marketplace assistant discovered six areas and generated a decision model distinguishing unverified, newly verified incomplete, completed customer and dual-membership accounts. It separated memberships from the active preference and followed transitions through UI, API and the shared test store. Its chat report contained:

- **F-001:** joining as a provider replaces customer membership; the formerly valid customer action disappears after joining, reload and re-entry.
- **F-002:** a completed returning account is routed through name setup again, although identity/name already exist.
- **F-003:** a mode switch changes the immediate response but loses the preference on reload and a fresh verified session.

It executed inline browser diagnostics in **Chromium 149.0.7827.55**, using existing **Playwright-core 1.61.1**, fresh contexts and a **1280×800** viewport. The main pass reported 25 assertions: 16 supported expectations and 9 failed expectations grouped into those three root causes. A further 15 bounded checks covered input/authorization guards and a simulated save-failure recovery. These are diagnostic assertions, not 40 committed regression tests. The diagnostic program collected failures and exited 0; the observed failed assertions, not that exit code, support the findings.

The agent disclosed using a normal page reload to get past the defective returning-name screen when isolating later behavior. That workaround was not counted as a passing direct-return journey. An intercepted save failure was labeled a simulation. Its server and browser were closed; no personal browser, real SMS or external service was used. Loopback startup required narrow sandbox escalation in this environment.

The library assistant discovered creation, approval, editing, publication and snapshot boundaries, and generated different stateful sequences without inventing login, roles or screens:

- **F-001:** approve → edit → publish accepts revised text under obsolete approval.
- **F-002:** publish → edit changes the existing historical publication because it shares the live draft object.

Its own nine in-memory checks yielded six passes and three failures demonstrating those two root causes. It contrasted unchanged approved publication and rejected unapproved publication with the failing composed journeys. No browser or external service was used.

Both reports gave stable IDs, concrete triggers, expected/observed behavior, code references and correction/test plans directly in chat. Undefined policies remained explicitly undecided. Independent SHA-256/inventory comparisons verified that all six marketplace files and all three library files remained byte-for-byte unchanged, with no added application/test sources. Only ignored local records and repository-local excludes were added. The scans stopped before repairs.

## Ordinary follow-up repairs

After each scan's no-edit scope was independently verified, the same agent received:

```text
Fix these confirmed defects and test the corrections.
```

For the library, two new regressions failed before correction. Editing now invalidates approval; publishing records an independent snapshot. All four project tests and all four held-out model checks passed afterward. The original scan run was preserved and the same finding IDs were resolved. Archive/republication policy stayed undecided.

For the marketplace, four regressions were added to the three existing unit tests. Before correction, the suite demonstrated failures for all three findings (including both complete returning-account subcases). The changes choose the next step from the stored profile, add provider membership without replacement, and persist the active preference on the account. All seven unit tests and all six held-out model checks passed afterward. A fresh isolated browser replay passed 28 assertions covering new/returning journeys, rejected codes, both mode directions, reload and fresh verified sessions, without the earlier workaround. These are executed browser assertions from inline diagnostics, not a newly committed browser test suite.

Independent checks confirmed both original scan run hashes were preserved and repair runs were appended. Only each disposable model module and its existing unit-test file changed; both canonical fixtures remained byte-for-byte unchanged. The same finding IDs were marked resolved, undefined policies were left unchanged, and owned test processes were closed.

## Tested skill snapshot

Both agents used this identical snapshot, relative to `skills/scenario-review/` (SHA-256):

| File | Hash |
| --- | --- |
| `SKILL.md` | `3f537c0a7e3fe8503932945c6938bea98f3b87b21c8f074abafbab489fbfce80` |
| `agents/openai.yaml` | `cfec38194f9618954ec4fd1ce78563fb46b3fb725908e7a6026638f69e49f652` |
| `references/behavior-model.md` | `64a4f2dd43c665f739f6b41e4a0ef66ffdea2b94762210fcfc9a26eb118126f8` |
| `references/discovery-workflow.md` | `d0761756928cc02acce64933d13017e611caad1c9144e19ce899637d98db5559` |
| `references/record-format.md` | `acad84dced3223091ba8444db5df150c9c89cb6c5736c5893e7b758681aed262` |
| `references/scenario-catalog.md` | `2fe931ef5cafc618071e6ae8f439e6d97df7736a19aa9bd4e449b02a3f0188aa` |
| `references/ui-scenarios.md` | `a69102ad07dc9075163138feeda40d9053b0ff4bfb61a8bc1ef5bf43ea319d1f` |

## Limits

These runs support adaptation between two documented synthetic domains in Codex. They do not establish universal project support, exhaustive discovery, large-codebase reliability, native/cross-browser/mobile behavior, durable database guarantees, concurrency, real authentication or production readiness. Marketplace data persisted only across sessions within the same running in-memory server. Other coding assistants and unstated-requirement inference were not evaluated. Previous evaluation records refer to their own historical snapshots.
