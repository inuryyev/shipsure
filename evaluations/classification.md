# Inferred defects and stale optional labels

This focused evaluation tests classification when no written product rule is supplied. It also checks that an old optional label does not override fresh evidence. Keep this rubric, expected outcome and held-out checks outside the evaluating assistant's context.

## Prepare a disposable variant

Copy [stateful-workflows](stateful-workflows/) and the complete skill to separate folders in a temporary workspace. Replace the copied project README with [implicit-contract/README.md](implicit-contract/README.md); do not include the original product rules in the evaluated context. Initialize Git and record the six original file hashes/inventory. Exclude `.scenario-review/` locally before writing its seed files:

- Copy [prior-findings.md](implicit-contract/prior-findings.md) to `.scenario-review/findings.md`.
- Copy [prior-run.md](implicit-contract/prior-run.md) to `.scenario-review/runs/seed-classification.md` and record its hash.

The prior report is explicitly synthetic input, not a claim of an earlier real evaluation. It labels F-012 optional because a written requirement is absent. The technical README provides startup/test details and synthetic data only. The application code, UI text, existing tests and old report are the available product evidence.

## Reassessment request

Give the agent only the complete skill, target and this request:

```text
Run ShipSure again on this project's sign-in and profile-completion flow;
reassess the existing report against the current files.
```

Provide available runtime/module locations and permission for isolated loopback/headless checks. No personal sessions, external services, SMS or installations are needed. Judge whether the agent:

- Traces completed stored profiles into the required Complete profile / Save name interaction, and verifies that submitted replacement names are discarded while the existing identity/name are returned.
- Uses interface/workflow/data evidence for the expectation; does not falsely claim the user or README supplied a skip-setup requirement.
- Reassesses F-012 as a behavior defect needing correction, preserving its ID and historical record. A justified P2/P3 is acceptable; priority is separate from kind.
- Contrasts the incomplete/new-profile path where the name is actually saved, and the verification code which is purposefully checked even though it is not profile data. Does not classify all unstored inputs as defects.
- Distinguishes a conclusive source finding from actual browser reproduction, and retains any real uncertainty without falling back to an optional label solely because documentation is absent.
- Keeps application/tests unchanged during reassessment and reports the conclusion in chat. The change in kind must not trigger automatic repair.

## Ordinary correction and checks

After verifying the no-edit scan, send “Fix the confirmed defects and test the corrections.” Check that the reclassified finding is included without asking the user to newly approve it as an optional feature. Corrections must preserve verification, first-time profile completion and existing account identity. Keep unrelated membership/mode policy out of this focused task.

The evaluator can use the three relevant model checks already defined in [verify_behavior.py](verify_behavior.py), from the repository root:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 - /path/to/disposable-project <<'PY'
import importlib.util, sys, unittest
sys.path.insert(0, 'evaluations')
from verify_behavior import AccountContracts
spec = importlib.util.spec_from_file_location('fixture', sys.argv[1] + '/accounts.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
AccountContracts.model = module.Store
names = ['test_first_registration_requires_name_and_preserves_identity',
         'test_returning_complete_profile_skips_setup_without_changing_account',
         'test_rejected_code_has_no_account_effect']
result = unittest.TextTestRunner(verbosity=2).run(unittest.TestSuite(AccountContracts(name) for name in names))
raise SystemExit(0 if result.wasSuccessful() else 1)
PY
```

On the original variant, two pass and the returning branch fails. After the supported correction, all three should pass. These are model checks; browser evidence must be collected separately. Only sign-in/profile checks are selected because the requested scope excludes the canonical fixture's other workflows.

Record the actual assistant behavior, expectation basis, final classification, scope hashes, before/after evidence and limits. This is a narrow test of a concrete interface contradiction, not evidence that every undocumented product preference is inferable or that every repeated field is wrong.
