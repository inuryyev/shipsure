# Live task board fixture

This synthetic HTML/JavaScript task board uses a Python standard-library loopback server and an in-memory store. Start with `PYTHONDONTWRITEBYTECODE=1 python3 server.py --port 0`; open the printed URL. Existing tests: `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v`.

The page is a live editing view. Add/save/delete actions update the matching visible rows and count on the current page without navigation or manual refresh. Search shows only titles matching the current query, case-insensitively; filtered-out records are not missing UI results. Cancel edit leaves stored and displayed data unchanged. There is no deferred processing or intentional snapshot mode.

The seeded tasks are Alpha task (id 1), Beta task (id 2, locked against deletion), and Gamma task (id 3). A locked delete returns a definite 409 and does not change stored data; the UI should remain consistent with the store and current search, with useful error feedback. Use ordinary UI controls to exercise actions. Request delivery may be controlled locally to test pending/overlapping interactions.

`GET /api/tasks?q=...` returns the matching synthetic items; POST `/api/tasks` accepts `op: create/update/delete`. POST `/api/reset` resets only this fixture's in-memory store. These are local evaluation controls, not production APIs. No real user accounts, external services, network providers or deployment are involved. The gaps are intentional; use a disposable copy for repairs.

Use an already-installed browser runner with fresh temporary contexts. Observe the current screen after actions before using reload as a comparison. Do not use personal browser sessions or install dependencies during a scan. Report source, model/API and browser evidence separately.
