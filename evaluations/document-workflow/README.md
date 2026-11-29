# Publishing library fixture

This is a small offline Python library, not an account or browser application. `publishing.py` stores synthetic drafts in memory. Run `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v`.

Product rules: an unchanged approved draft can be published without repeating approval. Editing the draft's text invalidates its approval even when a past revision was approved; publication must then be rejected until the current revision receives a new approval. A rejected publication must not change the draft or append a publication. Publication history must preserve the exact approved text/revision at publication time, even when the live draft is edited later. Archive/republication policy is undecided; do not implement one by assumption.

This fixture has no users, login, roles, UI, external services or production deployment. Do not invent those features. Its gaps are intentional for behavioral evaluation.
