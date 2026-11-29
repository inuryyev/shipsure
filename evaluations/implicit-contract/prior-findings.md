# Seed review ledger

This is a synthetic prior report supplied as evaluation input, not the result of a recorded agent run.

## F-012 — Returning account repeats name setup

- Kind: improvement-opportunity.
- Priority: P3.
- State: open.
- Scenario: a phone associated with a completed account passes code verification, then receives a name form.
- Evidence: `accounts.py:Store.call` returns `next: name` after verification. Its name handler assigns the supplied name only if the account does not already have one. `index.html` renders a required Full name input with a Save name action. Source inspection only; browser verification not run in this seed report.
- Prior rationale: the README does not specify the intended returning-user flow, so asking for a name only at first registration was classified as an optional usability suggestion, not a verified requirement defect.
- Proposed action: consider skipping the repeated name form.
- First seen / last assessed: `seed-classification` (synthetic baseline).
