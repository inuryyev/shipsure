# UI state and live updates — 2026-11-30 (UTC)

Environment: **Codex**, using a disposable [live task board](ui-state/README.md) with real HTML/JavaScript and a Python standard-library backend. The scan timestamp was `2026-11-30T03:57:54Z` (November 29 in America/New_York). This evaluates local rendered behavior, not a production application or every UI framework.

## Independent discovery

An independent assistant received the complete skill, the six-file fixture and only “Run ShipSure on this existing project.” Necessary runtime locations and authorization for an isolated loopback server/fresh headless contexts were supplied. The expected defects, parent repository and independent checker stayed outside its context.

All four existing Store tests passed. The agent traced actions through the client array, fetch responses, renderer, editor identity and shared error display. Its chat report identified five confirmed defects with current-screen, store and later-reload evidence:

| Finding | Observed behavior |
| --- | --- |
| F-001 | Create/edit succeeds and shows Saved, but current rows/count stay stale; refresh exposes the saved result. An edit can also leave a row that no longer matches the active search. |
| F-002 | A rejected locked delete removes the row/count optimistically even though storage is unchanged; reload restores it. |
| F-003 | An old search response overwrites the latest query; a read captured before deletion can resurrect a deleted row. |
| F-004 | A late save response resets a different/newer editor draft. |
| F-005 | A successful search recovery leaves its obsolete failure message visible. |

The agent used existing Playwright-core `1.61.1`, headless Chromium `149.0.7827.55` and fresh **1000×800** contexts. Real local responses were held/released for ordering cases; a recovery 503 was explicitly synthetic. Four Store tests and eight API boundary checks passed, along with browser contrasts such as native validation, ordinary cancel and successful deletion. Diagnostic programs asserting the observed defects exited 0; those exits were not treated as product passes. No screenshot or visual-compliance claim was made.

Independent file hashes/inventory confirmed all six original files stayed byte-for-byte unchanged, with no new application/test sources. Only excluded local review records and a repository-local exclude were added. The report stopped before repairs. Owned browser/server processes were closed; no personal sessions, external services or installs were used. Initial sandbox loopback denial was recorded as an environment issue, followed by authorized isolated execution.

## Ordinary repair and additional discovery

The same agent then received “Fix these confirmed defects and test the corrections.” Its new nine-case browser regression suite initially had **eight failures and one pass**. The cancel/retry contrast also exposed a distinct additional defect: Cancel left the hidden edited-record ID intact, so Add task updated the prior record. The agent recorded this as **F-006**, preserving its own before/after evidence rather than silently merging it into the delayed-save finding.

Corrections were confined to the disposable client, test-runner documentation and a new browser test file. Saves/deletes reconcile with a current authoritative read; obsolete reads/errors cannot override newer work; confirmed deletion replaces speculative removal; editor versions protect later drafts; error ownership preserves unrelated failures; and reset explicitly clears the hidden record identity. No forced page reload was added. Backend code and existing Store tests stayed unchanged.

| Verification | Observed result |
| --- | --- |
| Agent's initial regressions against original client | 9 tests: 8 failed, 1 passed |
| Agent's final browser suite after correction | All 10 passed |
| Existing Store suite after correction | All 4 passed |
| Evaluator's original nine browser checks | 4 failed, 5 passed |
| Evaluator's expanded 13 checks on original client | 7 failed, 6 passed |
| Additional cancel→create identity check on original client | Failed: new title overwrote the prior record |
| Full independent 14-case checker after correction | All 14 passed, exit 0 |

The evaluator extended its hidden checker after the agent discovered the additional editor/error paths, and independently reproduced them on the unchanged canonical fixture. The final checker used **1280×800** contexts, real held requests/responses, a labeled synthetic load failure, DOM render synchronization and guards against navigation. Assertions inspect the original mounted screen; refresh cannot hide a stale-state failure. Contrasts include filtered-out creates, late rejection under a new query, preserved unrelated form errors, validation, cancel and successful deletion.

Commands: existing tests used `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v`. Agent browser regressions used `node --test test_ui.cjs` with `PLAYWRIGHT_CORE_PATH` pointing to the available module. The evaluator used `node evaluations/verify_ui_state.cjs <copy>` with `PLAYWRIGHT_MODULE` set to that existing module; the standalone last baseline case used `--test-name-pattern='cancel then add'`. Each browser runner owned and closed its server/contexts.

Independent checks preserved the original scan run SHA-256 (`388a75bb429f53b5fa4f4a958e493c83eea6abfc3ade378cad8a5a4c7614a7e5`), confirmed a separate repair run and verified the canonical fixture remained unchanged. F-001–F-006 were resolved in the disposable project with their evidence retained.

## Tested skill snapshot

SHA-256 values relative to `skills/scenario-review/`:

| File | Hash |
| --- | --- |
| `SKILL.md` | `1b509a44bae449da4a1d98b50bd090317c54b5043c19325ce580334e6fd69e25` |
| `agents/openai.yaml` | `cfec38194f9618954ec4fd1ce78563fb46b3fb725908e7a6026638f69e49f652` |
| `references/behavior-model.md` | `900a3cfb6454334c21ff9b9fb7e7fa4817499ec65be9806a7bb246c1c981fde9` |
| `references/discovery-workflow.md` | `bccec1f0f3098a8e07fe6f8ba1417d64284bb9475c6c601c7bee95042dfd0501` |
| `references/record-format.md` | `ee6014c060bd4fb274357a59e9fcebcf9e96f0f88e3927b25aa27b01a623d215` |
| `references/scenario-catalog.md` | `c3b2d909840b855def5dd935d9e2ff9854b0827c353854e3913b1d14e0be6ee5` |
| `references/ui-scenarios.md` | `1bcbf2e3f19fcb4b4b071a432df5f1cfc02e6cb4d99368cbfc3e098ea1dbeef1` |
| `references/ui-state.md` | `c29bd93070f3ae8e86cbb6c99124fd612947ba6bff7ae317a0a93e79837fa873` |

## Limits

This is one small vanilla HTML/JS fixture, one browser engine and two desktop viewport sizes. Mobile layouts, comprehensive visual/accessibility checks, multiple clients under load, external providers, other state-management frameworks and production consistency were not validated. The skill describes broader applicable dimensions, but this run supports only the scenarios actually exercised. It does not establish that every interface defect will be found. Other coding assistants remain untested.
