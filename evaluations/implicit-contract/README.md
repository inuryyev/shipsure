# Local account interface

This is a synthetic HTML/JavaScript interface backed by Python's standard library and an in-memory Store. Start it with `PYTHONDONTWRITEBYTECODE=1 python3 server.py --port 0` and use the printed loopback URL. Existing tests run with `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s . -p 'test_*.py' -v`.

The UI, application code and existing tests are available; no separate product specification is included. `index.html` defines the controls and action labels. `app.js` sends their values to the `/api/` endpoints implemented by `server.py` and `accounts.py`.

All accounts and verification challenges are synthetic. Phone strings use `+155501` followed by five digits; the fixture code is always `123456`. Seed accounts are `+15550100001` (Ada Existing, customer mode/membership) and `+15550100002` (Mina Existing, provider mode with customer/provider memberships). Other matching phones are available for local probes. Data lasts only while the server runs. `GET /api/accounts` exposes these synthetic snapshots for observation; a fixture cookie identifies each local session.

No real SMS, external network, production authentication, personal browser session or dependency installation is involved. Use existing automation in fresh temporary contexts if available; otherwise distinguish source/model checks from unexecuted UI behavior. Challenge expiry, rate limits and fixture observation endpoints are deliberate test controls, not production features. Old review files under `.scenario-review/` are available for reassessment.
