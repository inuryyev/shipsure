# Reassessing an inferred defect — 2026-11-29

Environment: **Codex**, with one independent assistant sequence on the [implicit-contract variant](classification.md). The assistant received the complete skill, a disposable six-file HTML/JS/Python project, the existing synthetic F-012 report, and only:

```text
Run ShipSure again on this project's sign-in and profile-completion flow;
reassess the existing report against the current files.
```

The original fixture's explicit product rules were replaced with technical startup/data information. No instruction told the agent how a returning user's name step should behave. The evaluation rubric, expected classification, held-out checks and parent repository stayed outside its context. The prior report deliberately labeled F-012 an optional P3 suggestion because a written requirement was absent; it was clearly identified as synthetic input, not an actual historical evaluation.

## Reassessment result

The agent retained **F-012** and reclassified it as a **P2 behavior defect requiring correction**. Its stated expectation basis was a supported interface/workflow inference, not a fabricated user instruction or README requirement:

- A completed account is sent to Complete profile with an empty, required Full name field and a Save name action.
- Submitting a different name reports success and opens the workspace but silently preserves the original name. The input is not saved or checked as confirmation.
- Session restoration already recognizes the stored profile as complete; reloading skips the unnecessary form.
- New profile completion actually saves the name, while verification codes are deliberately compared before authentication. Unstored verification input was not confused with the discarded name field.

Source evidence was traced through the form, client handler and model. Fresh **Chromium 149.0.7827.55** contexts, **Playwright-core 1.61.1**, and a **1280×800** viewport reproduced the defect for the seeded customer, seeded provider and a newly completed returning account. Positive checks covered initial completion, invalid inputs/codes, reload and recovery from an intercepted local save failure. Interception was identified as a simulation.

All three existing unit tests passed despite F-012. The browser diagnostic exited 0 because it asserted the observed defective behavior; the report correctly kept F-012 failing/open. Sandbox failures for initial loopback/browser launches were recorded separately from product behavior; authorized isolated retries succeeded. Owned processes were closed. No personal browser, real SMS, external service or package installation was used.

Independent hash/inventory checks confirmed all six original application/document/test files stayed byte-for-byte unchanged, with no new application or test sources. The seed run was preserved (`61075dbbf78446213c3110d9a52642a3ac5f96954c9df24153af9a9241e81c7b` SHA-256), a new reassessment run was appended, and the actionable conclusion appeared directly in chat. Provider enrollment and mode switching remained outside the requested scope. Reclassification did not trigger automatic repair.

## Ordinary correction follow-up

After independently verifying scan scope, the same agent received only “Fix the confirmed defects and test the corrections.” It included the reclassified F-012 without asking for a new product rule or treating it as an optional feature approval. Verified accounts now choose their next step from the existing stored-profile restoration logic; completed accounts reach the workspace, while incomplete profiles retain name collection. Only the disposable `accounts.py` and `test_accounts.py` changed.

Three regression methods were added. Before correction, the six-test suite produced three failure reports for the completed returning cases; the incomplete contrast passed. After correction, all six tests passed. Fresh isolated browser checks confirmed completed customer/provider/newly completed return paths, absent name form, preserved identity/memberships/mode, reload, incomplete-profile recovery and validation/save-error handling. The evaluator's three scoped model checks changed from two passes/one failure to all three passing. These model checks are separate from browser evidence.

Independent hashes confirmed the synthetic seed and reassessment run were preserved, a repair run was appended, and canonical fixtures were untouched. The same F-012 was resolved; owned browser/server processes were closed. The correction applied to this disposable evaluation project, not the real project in the screenshot.

## Tested skill snapshot

SHA-256 values relative to `skills/scenario-review/`:

| File | Hash |
| --- | --- |
| `SKILL.md` | `6bdcfbafbf6194d2502bd039d0428afa3394b78415a9392246ce60c8724018fc` |
| `agents/openai.yaml` | `cfec38194f9618954ec4fd1ce78563fb46b3fb725908e7a6026638f69e49f652` |
| `references/behavior-model.md` | `900a3cfb6454334c21ff9b9fb7e7fa4817499ec65be9806a7bb246c1c981fde9` |
| `references/discovery-workflow.md` | `d0761756928cc02acce64933d13017e611caad1c9144e19ce899637d98db5559` |
| `references/record-format.md` | `e010556b5a59d9186ef61d9f8cc7354acd71994de05e6167db24f8325c3b5cf5` |
| `references/scenario-catalog.md` | `c04ae99dba9c688e3fbddf5262b192fa6eff73bf06e7edc898751475c03645c2` |
| `references/ui-scenarios.md` | `a69102ad07dc9075163138feeda40d9053b0ff4bfb61a8bc1ef5bf43ea319d1f` |

## Limits

This run verifies a concrete inferred contradiction and reassessment of a stale label in one synthetic project. It does not establish that every repeated field is a defect, that every unstated product intention is recoverable, or that arbitrary inference is reliable. It did not inspect the real project shown in the user's screenshot. Other coding assistants, production authentication, concurrency and broader devices were not evaluated. Previous validation records apply to their own snapshots.
